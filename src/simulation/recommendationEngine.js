/**
 * recommendationEngine.js — Wichita Riverfest Strategic Decision Model
 *
 * Weighted utility scoring model. Pure JS, no external deps.
 * All three strategies (Lean In, Hold the Line, Reposition) can win
 * depending on board priority weights, daypart, controls, and live metrics.
 *
 * API:
 *   computeRecommendation({ weights, controls, metrics, daypart })
 *     → { path, recommendedStrategy, rankedStrategies, scores,
 *         confidence, confidenceScore, stability, stabilityNote,
 *         rationale, whatWouldChange, daypart }
 *
 *   getStrategyColor(key)  → hex color string
 *   getStrategyLabel(key)  → display label string
 */

/* ─── Strategy Dimension Matrix ──────────────────────────────────────────────
   Each strategy has intrinsic scores across 10 dimensions (0–1 scale).
   Higher = better on that dimension.
   Risk dimensions (heavyExposureRisk, congestionRisk, sponsorTransitionRisk)
   are costs — high value means MORE risk, which is penalized when the
   corresponding board priority weight is high.
*/
const STRATEGY_MATRIX = {
  leanIn: {
    revenueImpact:         0.88,
    sponsorValue:          0.82,
    missionFit:            0.18,
    safetyScore:           0.22,
    familyComfort:         0.22,
    sharedExperience:      0.38,
    traditionFit:          0.48,
    heavyExposureRisk:     0.80,   // higher = more heavy-segment risk
    congestionRisk:        0.74,
    sponsorTransitionRisk: 0.12,   // low sponsor transition cost (beer stays)
  },
  holdLine: {
    revenueImpact:         0.62,
    sponsorValue:          0.56,
    missionFit:            0.50,
    safetyScore:           0.54,
    familyComfort:         0.55,
    sharedExperience:      0.60,
    traditionFit:          0.84,
    heavyExposureRisk:     0.42,
    congestionRisk:        0.42,
    sponsorTransitionRisk: 0.38,
  },
  reposition: {
    revenueImpact:         0.44,
    sponsorValue:          0.38,
    missionFit:            0.94,
    safetyScore:           0.88,
    familyComfort:         0.92,
    sharedExperience:      0.86,
    traditionFit:          0.62,
    heavyExposureRisk:     0.18,
    congestionRisk:        0.22,
    sponsorTransitionRisk: 0.72,   // higher sponsor transition cost
  },
};

/* ─── Board Priority → Dimension Mapping ─────────────────────────────────────
   Each board priority weight drives both a positive dimension and (where
   applicable) a negative penalty against a risk dimension.
*/
const PRIORITY_DIM_MAP = {
  revenue:       { pos: 'revenueImpact',    neg: null,                  negMult: 0 },
  safety:        { pos: 'safetyScore',      neg: 'heavyExposureRisk',   negMult: 0.55 },
  experience:    { pos: 'sharedExperience', neg: 'congestionRisk',      negMult: 0.40 },
  tradition:     { pos: 'traditionFit',     neg: null,                  negMult: 0 },
  mission:       { pos: 'missionFit',       neg: 'heavyExposureRisk',   negMult: 0.45 },
  sponsorDepend: { pos: 'sponsorValue',     neg: 'sponsorTransitionRisk',negMult: 0.50 },
  familyComfort: { pos: 'familyComfort',    neg: 'heavyExposureRisk',   negMult: 0.50 },
};

/* ─── Daypart Weight Adjustments ─────────────────────────────────────────────
   Multipliers applied to effective priority weights based on time of day.
   Daytime → family/safety/civic emphasis
   Evening → sponsor/revenue/music emphasis
   Full Day → neutral baseline
*/
const DAYPART_ADJ = {
  daytime: {
    familyComfort: 1.30,
    safety:        1.20,
    experience:    1.15,
    revenue:       0.85,
    sponsorDepend: 0.90,
  },
  evening: {
    revenue:       1.20,
    sponsorDepend: 1.20,
    tradition:     1.10,
    familyComfort: 0.80,
    safety:        0.90,
  },
  fullDay: {}, // no adjustment
};

/* ─── Strategy labels and colors ─────────────────────────────────────────── */
const LABELS = { leanIn: 'Lean In', holdLine: 'Hold the Line', reposition: 'Reposition' };
const COLORS = { leanIn: '#D63B25', holdLine: '#D96B27', reposition: '#00897B' };

export function getStrategyLabel(key) { return LABELS[key] ?? key; }
export function getStrategyColor(key) { return COLORS[key] ?? '#888'; }

/* ─── Per-rank rationale templates ───────────────────────────────────────── */
const RATIONALE = {
  leanIn: {
    1: 'Revenue and sponsor continuity dominate current priorities — Lean In maximizes near-term financial upside. Safety and mission tradeoffs require mitigation.',
    2: 'Strong revenue fit, but safety and mission penalties reduce relative strength. Risk controls are necessary for this path to be viable.',
    3: 'Heavy-segment exposure and mission drift penalties outweigh revenue upside under current priority weights.',
  },
  holdLine: {
    1: 'Tradition, stability, and low-disruption priorities dominate — Hold the Line preserves the existing model without forced identity change.',
    2: 'Moderate balance across all dimensions, but does not resolve the festival identity question or address sponsor renewal risk.',
    3: 'Neither maximizes revenue nor mission alignment — lowest strategic fit under current priorities.',
  },
  reposition: {
    1: 'Mission, safety, shared experience, and family comfort dominate — Reposition delivers the strongest long-term alignment with Riverfest\'s civic identity.',
    2: 'Strong mission and safety alignment, but short-term revenue transition risk reduces margin under current weights.',
    3: 'Revenue and sponsor priorities currently outweigh mission and safety considerations — Reposition is less competitive under this profile.',
  },
};

/* ─── Main compute function ──────────────────────────────────────────────── */
export function computeRecommendation({
  weights   = {},
  controls  = {},
  metrics   = null,
  daypart   = 'fullDay',
} = {}) {
  const adj = DAYPART_ADJ[daypart] ?? {};

  // Normalize weights with daypart adjustment
  const effective = {};
  const weightKeys = Object.keys(PRIORITY_DIM_MAP);
  let total = 0;
  for (const k of weightKeys) {
    effective[k] = (weights[k] ?? 0.5) * (adj[k] ?? 1.0);
    total += effective[k];
  }
  if (total === 0) total = 1;

  // Score each strategy
  const rawScores = {};
  for (const [stratKey, dims] of Object.entries(STRATEGY_MATRIX)) {
    let score = 0;
    for (const [wKey, map] of Object.entries(PRIORITY_DIM_MAP)) {
      const wNorm = effective[wKey] / total;
      // Positive contribution
      if (map.pos) score += wNorm * (dims[map.pos] ?? 0.5);
      // Risk penalty (weighted by priority, dampened by negMult)
      if (map.neg && map.negMult > 0) score -= wNorm * (dims[map.neg] ?? 0.5) * map.negMult;
    }
    rawScores[stratKey] = score;
  }

  // Controls adjustment (beverage footprint, family protection, diversification)
  const bev    = ((controls.beverageFootprint    ?? 0.5) + (controls.dayBeveragePresence  ?? 0.5) + (controls.eveBeveragePresence ?? 0.5)) / 3;
  const family = ((controls.familyAttractionsEmphasis ?? 0.5) + (controls.familyZoneProtection ?? 0.5) + (controls.securityStaffing ?? 0.5)) / 3;
  const div    = controls.sponsorDiversification ?? 0.5;

  rawScores.leanIn     += bev    * 0.06;
  rawScores.reposition -= bev    * 0.06;
  rawScores.reposition += family * 0.05;
  rawScores.reposition += div    * 0.03;

  // Live metrics nudge (optional — makes simulation output affect recommendation)
  if (metrics) {
    const safetyN = (metrics.safetyScore    ?? 50) / 100;
    const revN    = (metrics.revenueIndex   ?? 50) / 100;
    const famN    = (metrics.familyComfort  ?? 50) / 100;
    const commN   = (metrics.communityScore ?? 50) / 100;
    rawScores.leanIn     += revN  * 0.025;
    rawScores.reposition += (safetyN * 0.025 + famN * 0.020 + commN * 0.015);
  }

  // Rank strategies
  const sorted = Object.entries(rawScores).sort((a, b) => b[1] - a[1]);
  const winner = sorted[0][0];

  // Scale scores to display range 58–92
  const allVals  = sorted.map(([, v]) => v);
  const minV     = Math.min(...allVals);
  const maxV     = Math.max(...allVals);
  const rangeV   = maxV - minV || 0.001;

  function toDisplay(raw) {
    return Math.round(58 + ((raw - minV) / rangeV) * 34);
  }

  const rankedStrategies = sorted.map(([key, raw], i) => ({
    key,
    label:     LABELS[key],
    color:     COLORS[key],
    score:     toDisplay(raw),
    rawScore:  Math.round(raw * 1000) / 1000,
    rationale: (RATIONALE[key] ?? {})[i + 1] ?? '',
    rank:      i + 1,
  }));

  // Stability analysis
  const topScore  = rankedStrategies[0].score;
  const secScore  = rankedStrategies[1].score;
  const margin    = topScore - secScore;
  let stability, stabilityNote;
  if (margin >= 10) {
    stability     = 'Stable';
    stabilityNote = `${LABELS[winner]} leads by ${margin} points. The recommendation holds unless priorities shift significantly.`;
  } else if (margin >= 5) {
    stability     = 'Moderate';
    stabilityNote = `${LABELS[winner]} leads by ${margin} points — sensitive to changes in revenue, safety, or mission weights.`;
  } else {
    stability     = 'Sensitive';
    stabilityNote = `${LABELS[winner]} leads by only ${margin} points. A small weight adjustment could change the recommendation.`;
  }

  // Confidence
  const confidenceScore = Math.min(95, Math.round(margin * 4.5 + 55));
  const confidence      = confidenceScore >= 85 ? 'Strong'
                        : confidenceScore >= 72 ? 'Moderate-High'
                        : confidenceScore >= 58 ? 'Moderate'
                        : 'Emerging';

  return {
    path:                winner,
    recommendedStrategy: winner,
    rankedStrategies,
    scores:              rawScores,
    confidence,
    confidenceScore,
    stability,
    stabilityNote,
    rationale:           rankedStrategies[0].rationale,
    whatWouldChange:     generateWhatWouldChange(winner, weights),
    daypart,
  };
}

/* ─── Sensitivity helpers ────────────────────────────────────────────────── */
function generateWhatWouldChange(winner, weights) {
  if (winner === 'reposition') {
    return [
      { condition: 'Revenue priority rises above 85% while safety/mission fall below 40%', effect: 'Lean In gains strength' },
      { condition: 'Tradition priority dominates all other dimensions', effect: 'Hold the Line becomes more competitive' },
      { condition: 'Safety, mission, and family comfort remain high', effect: 'Reposition margin holds or widens' },
    ];
  }
  if (winner === 'leanIn') {
    return [
      { condition: 'Safety or mission weight rises above 70%', effect: 'Reposition overtakes Lean In' },
      { condition: 'Family comfort weight increases significantly', effect: 'Reposition or Hold gains relative strength' },
      { condition: 'Revenue weight falls below 50%', effect: 'Hold the Line becomes more competitive' },
    ];
  }
  // holdLine
  return [
    { condition: 'Mission or safety priority rises above 70%', effect: 'Reposition becomes the strongest path' },
    { condition: 'Revenue weight rises above 75%', effect: 'Lean In becomes more competitive' },
    { condition: 'Tradition dominates all others at current settings', effect: 'Hold the Line remains strongest' },
  ];
}
