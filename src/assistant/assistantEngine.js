/**
 * assistantEngine.js — Strategy Assistant query engine (no LLM required)
 * Intent detection → knowledge lookup → context injection → structured response
 *
 * API: queryAssistant(userText, liveContext) → ResponseObject
 *
 * liveContext = {
 *   rec:      recommendation object (from computeRecommendation)
 *   metrics:  live simulation metrics
 *   daypart:  'daytime' | 'evening' | 'fullDay'
 *   scenario: active scenario key
 *   weights:  board priority weights
 * }
 *
 * ResponseObject = {
 *   answer:       string (markdown-lite)
 *   evidence:     string[]
 *   confidence:   string
 *   followUps:    string[]
 *   intent:       string (for debugging)
 * }
 */

import { INTENT_ANSWERS, SEGMENT_RANKINGS, SEGMENT_PROFILES, SCENARIO_KNOWLEDGE } from './assistantKnowledgeBase.js';
import { segmentRankings, synonyms as segmentSynonyms } from '../data/segmentChatbotKnowledge.js';

/* ─── Text normalization ─────────────────────────────────────────────────── */
function norm(text) {
  return text.toLowerCase().replace(/['']/g, "'").replace(/[–—]/g, '-').trim();
}

function has(text, ...patterns) {
  const t = norm(text);
  return patterns.some(p => t.includes(norm(p)));
}

function hasWord(text, ...words) {
  const t = norm(text);
  return words.some(w => new RegExp(`\\b${norm(w)}\\b`).test(t));
}

/* ─── Intent detection ───────────────────────────────────────────────────── */
export function detectIntent(text) {
  const t = norm(text);

  // Simulation interpretation
  if (hasWord(t, 'simulation', 'metric', 'score', 'kpi', 'live', 'reading', 'current metrics', 'what do the numbers'))
    return 'simulation_interpretation';

  // Why recommendation
  if (has(t, 'why reposition', 'why recommend', 'why did', 'why the recommendation', 'what won', 'which won', 'why is reposition', 'why is lean', 'why is hold'))
    return 'why_recommendation';

  // What changes recommendation
  if (has(t, 'what would change', 'what changes', 'sensitivity', 'what if', 'how sensitive', 'when would it change', 'flip the rec', 'override'))
    return 'what_changes_recommendation';

  // Why NOT Lean In
  if (has(t, 'why not lean', 'lean in risk', 'problem with lean', 'downside of lean', 'lean in weakness', 'lean in tradeoff'))
    return 'why_not_leanIn';

  // When Lean In wins
  if (has(t, 'when lean in', 'when would lean', 'lean in win', 'lean in right', 'lean in correct', 'lean in best'))
    return 'when_leanIn_wins';

  // Why NOT Hold
  if (has(t, 'why not hold', 'hold the line risk', 'problem with hold', 'hold the line weakness', 'hold tradeoff', 'why is hold the line bad', 'hold line downside'))
    return 'why_not_holdLine';

  // When Hold wins
  if (has(t, 'when hold the line', 'when would hold', 'hold the line win', 'hold the line right', 'hold right', 'hold best'))
    return 'when_holdLine_wins';

  // Lite Segment
  if (has(t, 'lite segment', 'lite drinker', '1-2 drinks', '1–2 drinks', 'light drinkers', 'casual drinkers', 'social drinker', 'what does lite', 'lite best', 'lite strongest', 'lite prove', 'lite anchor'))
    return 'lite_segment';

  // Heavy Segment
  if (has(t, 'heavy segment', 'heavy drinker', '8-10 drinks', '8–10 drinks', 'high consumption', 'nightlife', 'what does heavy', 'heavy best', 'heavy risk', 'heavy prove'))
    return 'heavy_segment';

  // Abstainer Segment
  if (has(t, 'abstainer', 'non-drinker', 'sober', 'zero drinks', 'no alcohol', 'family segment', 'older repeat'))
    return 'abstainer_segment';

  // Model accuracy / confidence
  if (has(t, 'how accurate', 'how reliable', 'can we trust', 'model accuracy', 'is this real', 'prediction', 'confidence level', 'how confident', 'how solid'))
    return 'model_accuracy';

  // Daypart
  if (has(t, 'daypart', 'daytime', 'evening', 'morning', 'full day', 'time of day', 'when during', 'day strategy', 'night strategy'))
    return 'daypart_strategy';

  // Data confidence / validation
  if (has(t, 'data validation', 'evidence quality', 'confidence tag', 'how do you know', 'what evidence', 'data sources', 'what data', 'assumptions'))
    return 'data_confidence';

  // Sponsor strategy
  if (has(t, 'sponsor', 'brewery', 'sponsorship', 'diversif', 'beverage sponsor', 'anheuser', 'coors', 'beer partner'))
    return 'sponsor_strategy';

  // Family strategy
  if (has(t, 'family', 'kids', 'children', 'parents', 'family comfort', 'kids zone', 'family zone', 'family experience', 'abstainer'))
    return 'family_strategy';

  // Safety
  if (has(t, 'safety', 'ems', 'incident', 'security', 'risk', 'operational strain', 'injury', 'crowd crush'))
    return 'safety_strategy';

  // Revenue / money
  if (has(t, 'revenue', 'money', 'profit', 'income', 'sales', 'financial', 'beer sales', 'ticket revenue', 'vendor revenue', 'food revenue'))
    return 'revenue_strategy';

  // Long-term identity
  if (has(t, 'identity', 'brand', 'mission', 'civic', 'community', 'long term', 'long-term', 'what is riverfest', 'who is riverfest', 'direction', 'future'))
    return 'long_term_identity';

  // Scenario comparison
  if (has(t, 'compare', 'versus', 'vs', 'difference between', 'lean vs', 'reposition vs', 'hold vs', 'all three', 'three strategies', 'three paths'))
    return 'scenario_compare';

  // Segment questions via synonym matching
  const segDim = detectSegmentDimension(text);
  if (segDim) return `segment_dim_${segDim.replace(/[\s:]/g, '_')}`;

  return 'fallback_general';
}

/* ─── Segment dimension detection (from knowledge base) ──────────────────── */
function detectSegmentDimension(text) {
  const t = norm(text);
  for (const [dim, aliases] of Object.entries(segmentSynonyms.dimensions)) {
    if (t.includes(norm(dim))) return dim;
    for (const alias of aliases) {
      if (t.includes(alias)) return dim;
    }
  }
  return null;
}

function detectSegmentKey(text) {
  const t = norm(text);
  for (const [key, aliases] of Object.entries(segmentSynonyms.segments)) {
    if (t.includes(key)) return key;
    for (const alias of aliases) {
      if (t.includes(alias)) return key;
    }
  }
  return null;
}

/* ─── Scenario comparison response ───────────────────────────────────────── */
function buildScenarioCompare(ctx) {
  const rows = Object.entries(SCENARIO_KNOWLEDGE).map(([key, s]) => `**${s.label}:** ${s.tradeoffSummary}`);
  return {
    answer: `**Scenario Comparison**\n\n${rows.join('\n\n')}\n\nThe recommended path under current priorities is **${(ctx.rec?.rankedStrategies?.[0]?.label) ?? 'Reposition'}**.`,
    evidence: ['Revenue multipliers: Lean In +28%, Hold baseline, Reposition -16% beverage (offset by food/vendor).', 'Safety: Lean In −35%, Hold baseline, Reposition +55%.', 'Mission alignment: Lean In lowest, Reposition highest.'],
    confidence: 'High',
    followUps: ['Which scenario fits current priorities best?', 'What does Lean In do to safety?', 'What does Reposition do to revenue?'],
    intent: 'scenario_compare',
  };
}

/* ─── Segment dimension response ─────────────────────────────────────────── */
function buildSegmentDimResponse(dim, segKey, userText) {
  const row = segmentRankings.find(r => r.dimension === dim);
  if (!row) return null;

  if (segKey) {
    const val = row[segKey];
    const segLabel = SEGMENT_PROFILES[segKey]?.label ?? segKey;
    return {
      answer: `For **${dim}**, the **${segLabel}** is rated: **${val}**.\n\n${row.interpretation}`,
      evidence: [`Source: Exhibit 3 (Survey-Based)`, `All three segments: Abstainers = ${row.abstainers}, Lite = ${row.lite}, Heavy = ${row.heavy}`],
      confidence: 'High',
      followUps: [`Who ranks highest for ${dim}?`, `Who ranks lowest for ${dim}?`, `What does ${dim} mean strategically?`],
      intent: `segment_dim`,
    };
  }

  // Full dimension summary
  const intent = has(userText, 'highest', 'strongest', 'best', 'most', 'top') ? 'highest'
               : has(userText, 'lowest', 'weakest', 'least', 'bottom') ? 'lowest'
               : 'summary';

  if (intent === 'highest') {
    return {
      answer: `For **${dim}**, the highest/strongest segment is **${row.highest}**.\n\n${row.interpretation}`,
      evidence: [`All three: Abstainers = ${row.abstainers}, Lite = ${row.lite}, Heavy = ${row.heavy}`, 'Source: Exhibit 3 (Survey-Based)'],
      confidence: 'High',
      followUps: [`Who is lowest for ${dim}?`, `What does this mean for the strategy?`],
      intent: 'segment_dim',
    };
  }
  if (intent === 'lowest') {
    return {
      answer: `For **${dim}**, the lowest/weakest segment is **${row.lowest}**.\n\n${row.interpretation}`,
      evidence: [`All three: Abstainers = ${row.abstainers}, Lite = ${row.lite}, Heavy = ${row.heavy}`, 'Source: Exhibit 3 (Survey-Based)'],
      confidence: 'High',
      followUps: [`Who is highest for ${dim}?`, `What does this mean strategically?`],
      intent: 'segment_dim',
    };
  }

  return {
    answer: `**${dim}** — Exhibit 3 rankings:\n\n• Abstainers: **${row.abstainers}**\n• Lite (1–2): **${row.lite}**\n• Heavy (8–10): **${row.heavy}**\n\n${row.interpretation}`,
    evidence: ['Source: Exhibit 3 (Survey-Based)', 'Relative rankings — not exact counts or dollars.'],
    confidence: 'High',
    followUps: [`Who is highest for ${dim}?`, `What does this mean for the Lean In scenario?`],
    intent: 'segment_dim',
  };
}

/* ─── Main query function ────────────────────────────────────────────────── */
export function queryAssistant(userText, liveContext = {}) {
  if (!userText || userText.trim().length < 2) {
    return buildFallback();
  }

  const intent = detectIntent(userText);

  // Handle segment dimension intents
  if (intent.startsWith('segment_dim_')) {
    const rawDim = intent.replace('segment_dim_', '').replace(/_/g, ' ').replace('ESS  ', 'ESS: ');
    const dim = segmentRankings.find(r => norm(r.dimension) === norm(rawDim))?.dimension ?? rawDim;
    const segKey = detectSegmentKey(userText);
    const res = buildSegmentDimResponse(dim, segKey, userText);
    if (res) return res;
  }

  // Handle scenario compare
  if (intent === 'scenario_compare') return buildScenarioCompare(liveContext);

  // Standard intent lookup
  const intentDef = INTENT_ANSWERS[intent];
  if (!intentDef) return buildFallback();

  const ctx = liveContext;
  return {
    answer:     intentDef.template(ctx),
    evidence:   intentDef.evidence(ctx),
    confidence: typeof intentDef.confidence === 'function' ? intentDef.confidence(ctx) : intentDef.confidence,
    followUps:  intentDef.followUps(ctx),
    intent,
  };
}

function buildFallback() {
  const fb = INTENT_ANSWERS.fallback_general;
  return {
    answer:     fb.template({}),
    evidence:   fb.evidence({}),
    confidence: 'High',
    followUps:  fb.followUps({}),
    intent:     'fallback_general',
  };
}

/* ─── Quick-start questions ──────────────────────────────────────────────── */
export const QUICK_QUESTIONS = [
  'Why did Reposition win?',
  'What does Lite Segment prove?',
  'When would Lean In be right?',
  'Why is Hold the Line not enough?',
  'What would change this recommendation?',
  'How accurate is this model?',
  'How does evening strategy differ from daytime?',
  'What does the simulation tell us?',
];
