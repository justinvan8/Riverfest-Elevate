import { useState } from 'react';
import RiverfestLogo from '../components/RiverfestLogo.jsx';
import StrategyAssistant from '../components/StrategyAssistant.jsx';
import { segmentRankings } from '@model/data/segmentChatbotKnowledge.js';

/* ─── Confidence label ───────────────────────────────────────────────────── */
function confidenceLabel(score) {
  if (score >= 88) return 'Strong';
  if (score >= 72) return 'Moderate-High';
  if (score >= 58) return 'Moderate';
  return 'Emerging';
}

/* ─── Decision content by recommendation ─────────────────────────────────── */
const DECISION_CONTENT = {
  leanIn: {
    label:        'Lean In',
    sublabel:     null,
    color:        '#D63B25',
    bg:           'rgba(214,59,37,0.08)',
    border:       '#D63B25',
    subtitle:     'Best fit when revenue and sponsor continuity dominate board priorities.',
    identityCurrent:     'Beverage-leaning / mixed',
    identityRecommended: 'Music-and-beverage driven',
    identityPosition:    0.82,
    identitySentence:    'Riverfest would anchor its identity around beverage and music activation, accepting tradeoffs in community breadth and safety margin.',
    decision:     'Lean In',
    why:          'Revenue + sponsor continuity dominate',
    tradeoff:     'Safety strain rises; family comfort declines',
    next90:       'Extend beer garden; add evening security; lock sponsor',
    watchoutMitigations: [
      { watchout: 'Safety incidents rise with Heavy expansion',   mitigation: 'Increase EMS staffing + security perimeter' },
      { watchout: 'Families self-select out over 2–3 seasons',    mitigation: 'Designate enforced family-free-from-heavy zones' },
      { watchout: 'Community trust and civic partnerships at risk',mitigation: 'Communicate mission language; avoid nightlife framing' },
      { watchout: 'Sponsor concentration risk increases',         mitigation: 'Pursue secondary sponsors in parallel' },
    ],
    whatWouldChange: [
      { condition: 'Higher safety or mission priority', effect: 'Reposition becomes strongest' },
      { condition: 'Higher family comfort priority',    effect: 'Reposition or Hold gains strength' },
      { condition: 'Sponsor walkaway risk rises',       effect: 'Hold the Line becomes more viable' },
    ],
  },

  holdLine: {
    label:        'Hold the Line',
    sublabel:     null,
    color:        '#D96B27',
    bg:           'rgba(217,107,39,0.08)',
    border:       '#D96B27',
    subtitle:     'Best fit when tradition and low disruption outweigh urgency to resolve identity.',
    identityCurrent:     'Beverage-leaning / mixed',
    identityRecommended: 'Mixed — intentional status quo',
    identityPosition:    0.50,
    identitySentence:    'Riverfest would maintain its current mix while deferring the identity question — the decision returns next planning cycle.',
    decision:     'Hold the Line',
    why:          'Tradition + low disruption dominate',
    tradeoff:     'Identity drift continues; sponsor pressure persists',
    next90:       'Improve operations; collect data; start 2-year identity roadmap',
    watchoutMitigations: [
      { watchout: 'Strategic identity question returns next cycle',  mitigation: 'Commission festival identity study this year' },
      { watchout: 'Sponsor renewal pressure continues 2026–2028',   mitigation: 'Open informal renewal dialogue now' },
      { watchout: 'Moderate identity drift continues unchecked',     mitigation: 'Define identity boundaries before 2026 festival' },
      { watchout: 'Volunteer expectations remain unmanaged',         mitigation: 'Brief Wagonmasters on identity roadmap process' },
    ],
    whatWouldChange: [
      { condition: 'Higher mission or safety priority', effect: 'Reposition becomes strongest'         },
      { condition: 'Higher revenue priority',           effect: 'Lean In becomes viable'               },
      { condition: 'Tradition dominates all others',    effect: 'Hold the Line remains strongest'      },
    ],
  },

  reposition: {
    label:        'Reposition',
    sublabel:     'through Lite-Segment Optimization',
    color:        '#00897B',
    bg:           'rgba(0,137,123,0.08)',
    border:       '#00897B',
    subtitle:     'Best fit when mission, safety, shared experience, and family priorities dominate.',
    identityCurrent:     'Beverage-leaning / mixed',
    identityRecommended: 'Community-first, beverage-supported',
    identityPosition:    0.14,
    identitySentence:    'Riverfest should remain a community celebration with beverage as a supporting feature — not the defining pillar. Optimize for Lite-segment value while reducing Heavy-segment concentration near family zones.',
    decision:     'Reposition',
    why:          'Lite value + mission fit',
    tradeoff:     'Revenue transition risk',
    next90:       'Redesign beer adjacency; brief sponsors',
    watchoutMitigations: [
      { watchout: '~12% short-term beverage revenue gap',  mitigation: 'Phase sponsor diversification over 2 cycles' },
      { watchout: 'Brewery sponsor renewal at risk',       mitigation: 'Offer revised activation package with new terms' },
      { watchout: 'Volunteer / Wagonmaster pushback',      mitigation: 'Frame as tradition protection, not beer removal' },
      { watchout: 'Heavy segment may self-select out',     mitigation: 'Preserve evening music value; keep Lite offering' },
    ],
    whatWouldChange: [
      { condition: 'Higher revenue priority',              effect: 'Lean In gains strength' },
      { condition: 'Higher tradition priority',            effect: 'Hold the Line gains strength' },
      { condition: 'Strong sponsor dependency weight',     effect: 'Reposition requires slower phase-in' },
      { condition: 'Higher safety + mission maintained',   effect: 'Reposition remains strongest' },
    ],
  },
};

/* ─── What Remains True (scenario-robust facts) ──────────────────────────── */
const WHAT_REMAINS_TRUE = [
  { fact: 'Lite segment drives food, vendor, and social-connection value',  conf: 'High'        },
  { fact: 'Heavy segment concentration increases operational strain',        conf: 'High'        },
  { fact: 'Beer expansion raises beverage revenue',                          conf: 'High'        },
  { fact: 'Protected family zones improve mission fit and comfort',          conf: 'High'        },
  { fact: 'Safety improves when Heavy density near family zones is managed', conf: 'High'        },
  { fact: 'Sponsor transition must be managed — not eliminated',             conf: 'Moderate'    },
  { fact: 'Identity clarity strengthens volunteer and civic support',        conf: 'Directional' },
];

const CONF_COLOR = { High:'#059669', Moderate:'#d97706', Directional:'#64748b' };

/* ─── Implementation timeline ────────────────────────────────────────────── */
const TIMELINE = [
  { date: 'Aug 2025',     event: 'Board decision',                    active: true  },
  { date: 'Sep 2025',     event: 'Stakeholder briefings',             active: false },
  { date: 'Oct 2025',     event: 'Sponsor renewal talks',             active: false },
  { date: 'Winter 2025',  event: 'Layout + security redesign',        active: false },
  { date: '2026 Fest.',   event: 'Pilot revised footprint',           active: false },
  { date: '2027–2028',    event: 'Diversified sponsor model',         active: false },
  { date: '2030',         event: 'Community-first identity stabilized',active: false },
];

/* ─── Evidence data (same as SimulationScreen) ───────────────────────────── */
const EVIDENCE_DATA = {
  reposition: {
    trace: [
      'Lite segment sustains food, vendor, and social-connection revenue across all zones',
      'Heavy concentration in Kennedy Plaza and RedGuard Stage increases safety strain',
      'Protected Cox Kids Corner improves mission alignment and family comfort scores',
      'Sponsor diversification reduces single-source concentration risk over 2–3 cycles',
      'Current beer-garden footprint leaves the festival identity question unresolved',
    ],
    rejections: [
      { path: 'Lean In',       reason: 'Higher beverage revenue, but Heavy strain and identity drift increase' },
      { path: 'Hold the Line', reason: 'Stable short-term, but core identity tension remains unresolved' },
    ],
    ledger: [
      { claim: 'Brewery sponsor expected expanded footprint',        type: 'Case Evidence',        conf: 'High'        },
      { claim: 'Family attendance softened near main-stage zone',    type: 'Case Evidence',        conf: 'High'        },
      { claim: 'EMS incidents rose modestly in recent years',        type: 'Case Evidence',        conf: 'High'        },
      { claim: 'Lite segment drives food/social value',              type: 'Survey-Based',         conf: 'High'        },
      { claim: 'Heavy segment increases operational footprint',      type: 'Survey-Based',         conf: 'High'        },
      { claim: 'Beer adjacency lowers family comfort near zones',    type: 'Model Assumption',     conf: 'Moderate'    },
      { claim: 'Revenue gap ~12% during sponsor transition',         type: 'Directional Estimate', conf: 'Moderate'    },
      { claim: 'Lite drinkers support vendor + shared experience',   type: 'Survey-Based',         conf: 'High'        },
    ],
    sensitivity: [
      { condition: 'Higher revenue priority',           effect: 'Lean In gains strength'               },
      { condition: 'Higher tradition priority',         effect: 'Hold the Line gains strength'         },
      { condition: 'Higher safety + mission priority',  effect: 'Reposition remains strongest'         },
      { condition: 'Strong sponsor dependency weight',  effect: 'Reposition requires slower phase-in'  },
    ],
  },
  leanIn: {
    trace: [
      'Revenue and sponsor continuity weighted highest in board priority profile',
      'Heavy segment drives peak-hour beverage revenue at Kennedy Plaza and RedGuard Stage',
      'Beer garden expansion increases sponsor ROI and evening activation value',
      'Brewery renewal likely under expanded footprint commitment',
      'Safety and mission tradeoffs acknowledged but outweighed by financial priorities',
    ],
    rejections: [
      { path: 'Reposition',    reason: 'Reduces near-term revenue; sponsor relationship at risk' },
      { path: 'Hold the Line', reason: 'Does not capture full revenue or sponsor expansion opportunity' },
    ],
    ledger: [
      { claim: 'Beverage revenue scales with footprint expansion',      type: 'Case Evidence',        conf: 'High'        },
      { claim: 'Brewery expects co-branded merchandise and late hours', type: 'Case Evidence',        conf: 'High'        },
      { claim: 'Heavy segment increases EMS and operational load',      type: 'Case Evidence',        conf: 'High'        },
      { claim: 'Family attendance declines near high-intensity areas',  type: 'Survey-Based',         conf: 'High'        },
      { claim: 'Safety cost increase with expanded Heavy draw',         type: 'Model Assumption',     conf: 'Moderate'    },
      { claim: 'Community trust erosion over 2–3 seasons',             type: 'Directional Estimate', conf: 'Moderate'    },
    ],
    sensitivity: [
      { condition: 'Higher safety or mission priority', effect: 'Reposition becomes stronger'       },
      { condition: 'Higher family comfort priority',    effect: 'Reposition or Hold gains strength' },
      { condition: 'Revenue dominates all factors',     effect: 'Lean In remains strongest'         },
    ],
  },
  holdLine: {
    trace: [
      'Tradition continuity and low-disruption weighting dominate board priority profile',
      'Maintaining current footprint preserves existing sponsor relationship without escalation',
      'Operational improvements address surface-level friction without identity commitment',
      'Family and Heavy segment co-exist at current footprint without forced resolution',
      'Strategic identity question deferred to next planning cycle',
    ],
    rejections: [
      { path: 'Lean In',    reason: 'Increases Heavy strain and identity drift; higher disruption' },
      { path: 'Reposition', reason: 'Requires sponsor transition risk and operational changes now' },
    ],
    ledger: [
      { claim: 'Current operational model produces stable attendance',  type: 'Case Evidence',        conf: 'High'     },
      { claim: 'Sponsor renewal possible at flat terms',                type: 'Case Evidence',        conf: 'Moderate' },
      { claim: 'Identity tension remains unresolved at status quo',     type: 'Survey-Based',         conf: 'High'     },
      { claim: 'Volunteer/Wagonmaster support for minimal disruption',  type: 'Case Evidence',        conf: 'High'     },
      { claim: 'Family comfort at risk if Heavy density stays high',    type: 'Model Assumption',     conf: 'Moderate' },
      { claim: 'Sponsor may walk without expanded activation',          type: 'Directional Estimate', conf: 'Moderate' },
    ],
    sensitivity: [
      { condition: 'Higher mission or safety priority', effect: 'Reposition becomes stronger'    },
      { condition: 'Higher revenue priority',           effect: 'Lean In becomes viable'         },
      { condition: 'Tradition dominates all others',    effect: 'Hold the Line remains strongest' },
    ],
  },
};

const CONF_TAG_COLOR = {
  'Case Evidence':        { bg: 'rgba(0,137,123,0.12)',  color: '#00897B'  },
  'Survey-Based':         { bg: 'rgba(58,143,192,0.12)', color: '#3A8FC0'  },
  'Model Assumption':     { bg: 'rgba(217,107,39,0.12)', color: '#D96B27'  },
  'Directional Estimate': { bg: 'rgba(90,120,144,0.12)', color: '#5A7890'  },
};

/* ─── Identity spectrum ──────────────────────────────────────────────────── */
function IdentitySpectrum({ position, color }) {
  const pct = Math.round(position * 100);
  return (
    <div className="results-identity-spectrum">
      <div className="results-id-track">
        <div className="results-id-fill" style={{ width:`${pct}%`, background:`linear-gradient(to right, #00897B, ${color})` }} />
        <div className="results-id-marker" style={{ left:`${pct}%`, background:color }} />
      </div>
      <div className="results-id-labels">
        <span>Family-Forward / Community-First</span>
        <span>Beverage-Driven / Nightlife-Leaning</span>
      </div>
    </div>
  );
}

/* ─── Evidence Panel modal ───────────────────────────────────────────────── */
function EvidencePanel({ rec, color, onClose }) {
  const c    = DECISION_CONTENT[rec] ?? DECISION_CONTENT.reposition;
  const data = EVIDENCE_DATA[rec]    ?? EVIDENCE_DATA.reposition;
  return (
    <div className="evidence-overlay" onClick={onClose}>
      <div className="evidence-modal" onClick={e => e.stopPropagation()}>
        <div className="evidence-modal-header" style={{ borderBottomColor: color }}>
          <div>
            <div className="evidence-modal-label">Evidence &amp; Confidence Panel</div>
            <div className="evidence-modal-title" style={{ color }}>
              {c.label}{c.sublabel ? ` ${c.sublabel}` : ''}
            </div>
            <div className="evidence-modal-conf">
              Confidence: <strong style={{ color }}>Moderate-High</strong>
              <span className="evidence-modal-conf-note"> · Reflects evidence strength, scenario stability, and traceability — not forecast accuracy</span>
            </div>
          </div>
          <button className="evidence-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="evidence-modal-body">
          {/* A: Trace */}
          <div className="evidence-section">
            <div className="evidence-section-title">A — Recommendation Trace</div>
            <div className="evidence-section-desc">Why the model selected this path</div>
            <div className="evidence-trace-list">
              {data.trace.map((t, i) => (
                <div key={i} className="evidence-trace-item">
                  <div className="evidence-trace-dot" style={{ background: color }} />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* B: Rejection logic */}
          <div className="evidence-section">
            <div className="evidence-section-title">B — Why Other Paths Were Not Selected</div>
            <div className="evidence-rejection-table">
              <div className="evidence-rejection-header">
                <span>Path</span><span>Reason not selected</span>
              </div>
              {data.rejections.map(r => (
                <div key={r.path} className="evidence-rejection-row">
                  <span className="evidence-rejection-path">{r.path}</span>
                  <span>{r.reason}</span>
                </div>
              ))}
            </div>
          </div>

          {/* C: Evidence ledger */}
          <div className="evidence-section">
            <div className="evidence-section-title">C — Evidence Ledger</div>
            <div className="evidence-ledger">
              <div className="evidence-ledger-header">
                <span>Claim</span><span>Type</span><span>Confidence</span>
              </div>
              {data.ledger.map((item, i) => {
                const tc = CONF_TAG_COLOR[item.type] ?? CONF_TAG_COLOR['Model Assumption'];
                return (
                  <div key={i} className="evidence-ledger-row">
                    <span>{item.claim}</span>
                    <span>
                      <span className="evidence-type-tag"
                            style={{ background: tc.bg, color: tc.color }}>{item.type}</span>
                    </span>
                    <span className="evidence-conf-label"
                          style={{ color: item.conf === 'High' ? '#059669' : item.conf === 'Moderate' ? '#d97706' : '#64748b' }}>
                      {item.conf}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* D: Sensitivity */}
          <div className="evidence-section">
            <div className="evidence-section-title">D — What Would Change This?</div>
            <div className="evidence-section-desc">Conditions under which the recommendation shifts</div>
            <div className="evidence-sensitivity-list">
              {data.sensitivity.map((s, i) => (
                <div key={i} className="evidence-sensitivity-row">
                  <span className="evidence-sens-condition">If {s.condition}</span>
                  <span className="evidence-sens-arrow">→</span>
                  <span className="evidence-sens-effect">{s.effect}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Exhibit 3 Dimension Validation Card ────────────────────────────────── */
const RANK_COLOR = {
  Highest: '#1a7a4a', High: '#2e86c1', Moderate: '#d68910',
  Low: '#c0392b', Lowest: '#922b21',
};
function RankPill({ val }) {
  const color = RANK_COLOR[val] ?? '#666';
  return (
    <span className="results-rank-pill" style={{ background: color }}>{val ?? '—'}</span>
  );
}
function DimensionValidationCard() {
  return (
    <div className="results-exhibit3-card">
      <div className="results-section-title">Exhibit 3 — Segment Rankings</div>
      <div className="results-exhibit3-note">Relative only · Survey-Based · No exact counts</div>
      <div className="results-exhibit3-table">
        <div className="results-exhibit3-header">
          <span>Dimension</span>
          <span>Abstainers</span>
          <span>Lite (1–2)</span>
          <span>Heavy (8–10)</span>
        </div>
        {segmentRankings.map(row => (
          <div key={row.dimension} className="results-exhibit3-row">
            <span className="results-exhibit3-dim">{row.dimension}</span>
            <RankPill val={typeof row.abstainers === 'string' && row.abstainers.length < 12 ? row.abstainers : 'Mixed'} />
            <RankPill val={typeof row.lite === 'string' && row.lite.length < 12 ? row.lite : 'Varied'} />
            <RankPill val={typeof row.heavy === 'string' && row.heavy.length < 12 ? row.heavy : 'Varied'} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Ranked Scorecard ───────────────────────────────────────────────────── */
function RankedScorecard({ recObj }) {
  if (!recObj?.rankedStrategies?.length) return null;
  return (
    <div className="results-ranked-card">
      <div className="results-section-title">Strategy Scorecard</div>
      {recObj.rankedStrategies.map((s, i) => (
        <div key={s.key} className="results-ranked-row">
          <span className="results-ranked-num"
                style={{ color: i === 0 ? s.color : '#9ab3ca' }}>
            {i + 1}
          </span>
          <div className="results-ranked-info">
            <div className="results-ranked-label" style={{ color: i === 0 ? s.color : '#4a6a84' }}>
              {s.label}
            </div>
            <div className="results-ranked-bar-wrap">
              <div className="results-ranked-bar"
                   style={{ width: `${s.score}%`, background: i === 0 ? s.color : '#c8d8e5' }} />
            </div>
            {i === 0 && s.rationale && (
              <div className="results-ranked-rationale">{s.rationale}</div>
            )}
          </div>
          <span className="results-ranked-score" style={{ color: i === 0 ? s.color : '#9ab3ca' }}>
            {s.score}
          </span>
        </div>
      ))}
      {recObj.stabilityNote && (
        <div className="results-stability-note">{recObj.stabilityNote}</div>
      )}
    </div>
  );
}

/* ─── Main ResultsScreen ─────────────────────────────────────────────────── */
export default function ResultsScreen({ recommendation, weights, strategyKey, controls, onBackToSim, onAdjustWeights, onRestart }) {
  const [showEvidence,  setShowEvidence]  = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const rec  = recommendation?.path ?? 'reposition';
  const c    = DECISION_CONTENT[rec] ?? DECISION_CONTENT.reposition;
  const conf = recommendation?.confidenceScore ?? recommendation?.confidence ?? 72;
  const confLabel = confidenceLabel(conf);

  const assistantCtx = {
    rec: recommendation,
    metrics: null,
    daypart: recommendation?.daypart ?? 'fullDay',
    scenario: strategyKey,
    weights,
  };

  return (
    <div className="results-screen">
      {showEvidence && (
        <EvidencePanel rec={rec} color={c.color} onClose={() => setShowEvidence(false)} />
      )}
      <StrategyAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        liveContext={assistantCtx}
      />

      {/* Header */}
      <div className="results-header">
        <RiverfestLogo size={32} variant="wordmark" />
        <div className="results-header-center">
          <span className="results-header-label">Recommended Strategic Path</span>
        </div>
        <div className="results-header-actions">
          <button className="btn-sm-outline" onClick={() => setAssistantOpen(o => !o)}>Ask Assistant</button>
          <button className="btn-sm-outline" onClick={onAdjustWeights}>Adjust Priorities</button>
          <button className="btn-sm-outline" onClick={onBackToSim}>← Simulation</button>
          <button className="btn-sm-outline" onClick={onRestart}>Restart</button>
        </div>
      </div>

      <div className="results-body">

        {/* ── Col 1: Recommendation + Identity + Decision Strip ── */}
        <div className="results-col results-col--main">

          {/* Recommendation card */}
          <div className="results-rec-card" style={{ borderColor: c.color, background: c.bg }}>
            <div className="results-rec-badge">★ Recommended Path</div>
            <div className="results-rec-label" style={{ color: c.color }}>{c.label}</div>
            {c.sublabel && (
              <div className="results-rec-sublabel" style={{ color: c.color }}>{c.sublabel}</div>
            )}
            <div className="results-rec-subtitle">{c.subtitle}</div>
            <div className="results-rec-confidence-row">
              <div className="results-rec-conf-block">
                <span className="results-rec-conf-key">Confidence</span>
                <span className="results-rec-conf-val" style={{ color: c.color }}>{confLabel}</span>
              </div>
              <div className="results-rec-conf-block">
                <span className="results-rec-conf-key">Stability</span>
                <span className="results-rec-conf-val" style={{ color: c.color }}>
                  {recommendation?.stability ?? 'Stable'}
                </span>
              </div>
              <button className="results-evidence-btn" style={{ borderColor: c.color, color: c.color }}
                      onClick={() => setShowEvidence(true)}>
                View Evidence
              </button>
            </div>
            <div className="results-rec-conf-note">
              Confidence reflects evidence strength, scenario stability, and traceability — not forecast accuracy.
            </div>
          </div>

          {/* Identity answer */}
          <div className="results-identity-card">
            <div className="results-section-title">Does This Match Riverfest's Mission?</div>
            <div className="results-identity-rows">
              <div className="results-identity-row">
                <span className="results-identity-tag results-identity-tag--current">Current</span>
                <span className="results-identity-val">{c.identityCurrent}</span>
              </div>
              <div className="results-identity-row">
                <span className="results-identity-tag results-identity-tag--rec"
                      style={{ borderColor: c.color, color: c.color }}>Recommended</span>
                <span className="results-identity-val">{c.identityRecommended}</span>
              </div>
            </div>
            <IdentitySpectrum position={c.identityPosition} color={c.color} />
            <p className="results-identity-sentence">{c.identitySentence}</p>
          </div>

          {/* Decision strip — ultra-concise, one phrase per field */}
          <div className="results-decision-strip">
            <div className="results-section-title">Decision Strip</div>
            <div className="results-strip-grid">
              {[
                { field: 'Decision',     val: c.decision },
                { field: 'Why',          val: c.why      },
                { field: 'Tradeoff',     val: c.tradeoff },
                { field: 'Next 90 Days', val: c.next90   },
              ].map(({ field, val }) => (
                <div key={field} className="results-strip-cell">
                  <div className="results-strip-field">{field}</div>
                  <div className="results-strip-val">{val}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Watchouts + Mitigations — 2-column */}
          <div className="results-watchout-mitigation-card">
            <div className="results-section-title">Watchouts + Mitigations</div>
            <div className="watchout-header-row">
              <span>Watchout</span><span>Mitigation</span>
            </div>
            {c.watchoutMitigations.map((row, i) => (
              <div key={i} className="watchout-row">
                <div className="watchout-item">
                  <span className="watchout-icon">⚠</span>
                  <span>{row.watchout}</span>
                </div>
                <div className="mitigation-item">
                  <span className="mitigation-icon">→</span>
                  <span>{row.mitigation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Col 2: Proof + Timeline ── */}
        <div className="results-col results-col--right">

          {/* Ranked Scorecard */}
          <RankedScorecard recObj={recommendation} />

          {/* What Remains True */}
          <div className="results-truth-card">
            <div className="results-section-title">What Remains True</div>
            <div className="results-truth-list">
              {WHAT_REMAINS_TRUE.map((item, i) => (
                <div key={i} className="results-truth-row">
                  <div className="results-truth-dot" style={{ background: CONF_COLOR[item.conf] }} />
                  <span className="results-truth-text">{item.fact}</span>
                  <span className="results-truth-conf" style={{ color: CONF_COLOR[item.conf] }}>
                    {item.conf}
                  </span>
                </div>
              ))}
            </div>
            <div className="results-truth-legend">
              {Object.entries(CONF_COLOR).map(([k, clr]) => (
                <span key={k} style={{ color: clr }}>● {k}</span>
              ))}
            </div>
          </div>

          {/* What would change this */}
          <div className="results-sensitivity-card">
            <div className="results-section-title">What Would Change This?</div>
            <div className="results-sensitivity-list">
              {c.whatWouldChange.map((s, i) => (
                <div key={i} className="results-sensitivity-row">
                  <span className="results-sens-condition">If {s.condition}</span>
                  <span className="results-sens-arrow">→</span>
                  <span className="results-sens-effect">{s.effect}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Exhibit 3 Dimension Validation */}
          <DimensionValidationCard />

          {/* Implementation timeline */}
          <div className="results-timeline-card">
            <div className="results-section-title">Implementation Timeline</div>
            <div className="results-timeline">
              {TIMELINE.map((t, i) => (
                <div key={i} className="results-timeline-item">
                  <div className={`results-tl-dot${t.active ? ' results-tl-dot--active' : ''}`}
                       style={t.active ? { background: c.color, boxShadow: `0 0 8px ${c.color}66` } : {}} />
                  {i < TIMELINE.length - 1 && <div className="results-tl-line" />}
                  <div className="results-tl-date" style={t.active ? { color: c.color } : {}}>{t.date}</div>
                  <div className="results-tl-event">{t.event}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
