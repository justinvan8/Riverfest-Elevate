/**
 * DecisionSummaryBar — 4-column bottom bar for board/stakeholder presentation
 * What the Model Shows | Recommended Path | Primary Tradeoff | What Remains True
 */

const SCENARIO_CONTENT = {
  leanIn: {
    modelSays:    'Heavy Segment exposure and operational strain increase with every expanded beverage zone. Revenue upside is real — but family comfort and community trust decline as beer-adjacent density rises.',
    tradeoff:     'Revenue vs. Safety & Community Risk',
    tradeoffColor: 'var(--rf-red)',
    tradeoffBg:    'rgba(229,57,53,0.12)',
  },
  holdLine: {
    modelSays:    'The current model preserves the Lite Segment experience and avoids near-term disruption, but the long-term identity question remains unanswered. Riverfest risks gradual drift without deliberate strategic direction.',
    tradeoff:     'Operational Stability vs. Unresolved Identity',
    tradeoffColor: 'var(--rf-orange)',
    tradeoffBg:    'rgba(251,140,0,0.12)',
  },
  reposition: {
    modelSays:    'Community score and family comfort improve significantly. Safety risk drops. Lite Segment sustains the highest experience balance. Short-term beverage revenue dips, requiring a deliberate sponsor and revenue diversification plan.',
    tradeoff:     'Mission Alignment vs. Short-Term Revenue Transition',
    tradeoffColor: 'var(--rf-teal)',
    tradeoffBg:    'rgba(0,137,123,0.12)',
  },
};

const REMAINS_TRUE = [
  'Revenue rises as beverage footprint expands',
  'Family comfort declines near beer-adjacent density',
  'Lite Segment attendance holds across all scenarios',
];

export default function DecisionSummaryBar({ scenarioKey }) {
  const content = SCENARIO_CONTENT[scenarioKey] ?? SCENARIO_CONTENT.holdLine;

  return (
    <div className="summary-bar">

      {/* Col 1: What the model shows */}
      <div className="summary-cell">
        <div className="summary-label">What the Model Shows</div>
        <div className="summary-text">{content.modelSays}</div>
      </div>

      {/* Col 2: Recommended action */}
      <div className="summary-cell">
        <div className="summary-label">Recommended Path</div>
        <div className="summary-highlight">Reposition with Lite-Segment Optimization</div>
        <div className="summary-text" style={{ marginTop: 2 }}>
          Preserve moderate social beverage value · reduce Heavy Segment exposure ·
          protect daytime family experience · diversify sponsorship.
        </div>
      </div>

      {/* Col 3: Tradeoff + credibility note */}
      <div className="summary-cell">
        <div className="summary-label">Primary Tradeoff</div>
        <span
          className="summary-tradeoff"
          style={{
            color: content.tradeoffColor,
            background: content.tradeoffBg,
            border: `1px solid ${content.tradeoffColor}44`,
          }}
        >
          {content.tradeoff}
        </span>
        <div className="model-cred">
          Directional model. Outputs are scenario comparisons based on case evidence
          and transparent assumptions, not exact forecasts.
        </div>
      </div>

      {/* Col 4: What remains true */}
      <div className="summary-cell">
        <div className="summary-label">What Remains True</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {REMAINS_TRUE.map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 5, alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--rf-teal)', fontWeight: 700, flexShrink: 0, marginTop: 1 }}>●</span>
              <span className="summary-text" style={{ marginTop: 0 }}>{t}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
