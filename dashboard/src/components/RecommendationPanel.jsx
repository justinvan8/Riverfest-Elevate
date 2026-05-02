/**
 * RecommendationPanel — right column of the 3-column layout
 * Light civic surface: Festival Identity Alignment · Action Summary · What Remains True
 */

/* ─── Festival identity spectrum position (0=family-forward, 1=beverage-driven) ── */
const IDENTITY_POSITION = {
  leanIn:     0.84,
  holdLine:   0.50,
  reposition: 0.14,
};

const ARCHETYPES = [
  {
    key: 'reposition',
    label: 'Family-Forward',
    desc:  'Community-first · civic daytime · low beer density',
    scenario: 'reposition',
    color: '#059669',
  },
  {
    key: 'holdLine',
    label: 'Balanced',
    desc:  'Mixed programming · current operating model',
    scenario: 'holdLine',
    color: '#d97706',
  },
  {
    key: 'leanIn',
    label: 'Beverage-Driven',
    desc:  'Nightlife / sponsor activation · music-forward',
    scenario: 'leanIn',
    color: '#dc2626',
  },
];

const SCENARIO_ACTIONS = {
  leanIn: {
    path:      'Expand Beverage-Driven Programming',
    isRec:     false,
    immediate: 'Extend beer garden footprint and service hours',
    protect:   'Evening concert revenue and sponsor visibility',
    reduce:    'Daytime family and civic programming investment',
    expand:    'Alcohol activations, sponsor signage, music stages',
    watchouts: [
      'Safety incident risk rises with heavy segment growth',
      'Family attendance likely declines over time',
      'Community trust and civic partnerships at risk',
    ],
  },
  holdLine: {
    path:      'Maintain Current Mix — Clarify Identity',
    isRec:     false,
    immediate: 'No major operational overhaul required',
    protect:   'Existing beverage revenue and family programming balance',
    reduce:    'Identity ambiguity — define a clearer strategic narrative',
    expand:    'Real data collection to reduce model uncertainty',
    watchouts: [
      'Strategic drift continues without deliberate direction',
      'Sponsorship ROI remains uncertain',
      'Identity question returns next planning cycle',
    ],
  },
  reposition: {
    path:      'Reposition with Lite-Segment Optimization',
    isRec:     true,
    immediate: 'Define beverage-free zones for daytime family hours',
    protect:   'Civic programming, parade, and daytime experience',
    reduce:    'Beer garden footprint to 30–35% of festival grounds',
    expand:    'Family attractions, food vendors, arts, community sponsors',
    watchouts: [
      '~12% short-term revenue gap — requires sponsor transition plan',
      'Heavy segment may self-select out over 2–3 seasons',
      'Clear stakeholder communication needed early',
    ],
  },
};

const WHAT_REMAINS_TRUE = [
  { fact: 'Revenue rises as beverage footprint expands',           conf: 'High'        },
  { fact: 'Family comfort declines near beer-adjacent density',    conf: 'High'        },
  { fact: 'Lite Segment attendance holds across all scenarios',    conf: 'High'        },
  { fact: 'Safety incidents correlate with heavy-segment density', conf: 'Moderate'    },
  { fact: 'Community trust requires deliberate stewardship',       conf: 'Directional' },
];

const CONF_COLOR = {
  High:        '#059669',
  Moderate:    '#d97706',
  Directional: '#64748b',
};

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function IdentitySpectrum({ position, scenarioKey }) {
  const pct = Math.round(position * 100);
  const MARKER_COLOR = { leanIn: '#dc2626', holdLine: '#d97706', reposition: '#059669' };
  const col = MARKER_COLOR[scenarioKey] ?? '#64748b';
  return (
    <div className="identity-spectrum">
      <div className="identity-track">
        <div
          className="identity-fill"
          style={{ width: `${pct}%`, background: `linear-gradient(to right, #059669, ${col})` }}
        />
        <div className="identity-marker" style={{ left: `${pct}%`, background: col }} />
      </div>
      <div className="identity-track-labels">
        <span>Family-Forward</span>
        <span>Beverage-Driven</span>
      </div>
    </div>
  );
}

function IdentityArchetypes({ scenarioKey }) {
  return (
    <div className="identity-archetypes">
      {ARCHETYPES.map(a => (
        <div
          key={a.key}
          className={`identity-archetype${scenarioKey === a.scenario ? ' identity-archetype--active' : ''}`}
          style={scenarioKey === a.scenario ? { borderColor: a.color, background: a.color + '14' } : {}}
        >
          <div
            className="identity-archetype-label"
            style={{ color: scenarioKey === a.scenario ? a.color : undefined }}
          >
            {a.label}
          </div>
          <div className="identity-archetype-desc">{a.desc}</div>
        </div>
      ))}
    </div>
  );
}

function ActionRow({ icon, label, text, color }) {
  return (
    <div className="rec-action-row">
      <span className="rec-action-icon" style={{ color }}>{icon}</span>
      <div>
        <span className="rec-action-label" style={{ color }}>{label}: </span>
        <span className="rec-action-text">{text}</span>
      </div>
    </div>
  );
}

/* ─── Main export ────────────────────────────────────────────────────────── */
export default function RecommendationPanel({ scenarioKey }) {
  const pos     = IDENTITY_POSITION[scenarioKey] ?? 0.5;
  const actions = SCENARIO_ACTIONS[scenarioKey]  ?? SCENARIO_ACTIONS.holdLine;

  return (
    <div className="rec-panel">

      {/* ── Festival Identity Alignment ── */}
      <div className="rec-section">
        <div className="rec-section-title">Festival Identity Alignment</div>
        <IdentitySpectrum position={pos} scenarioKey={scenarioKey} />
        <IdentityArchetypes scenarioKey={scenarioKey} />
      </div>

      {/* ── Action Summary ── */}
      <div className="rec-section">
        <div className="rec-section-title">
          {actions.isRec ? '★ Recommended Path' : 'Scenario Path'}
        </div>
        <div className={`rec-path${actions.isRec ? ' rec-path--active' : ''}`}>
          {actions.path}
        </div>

        <div className="rec-action-list">
          <ActionRow icon="→" label="Immediate" text={actions.immediate} color="#0284c7" />
          <ActionRow icon="↺" label="Protect"   text={actions.protect}   color="#059669" />
          <ActionRow icon="↓" label="Reduce"    text={actions.reduce}    color="#d97706" />
          <ActionRow icon="↑" label="Expand"    text={actions.expand}    color="#7c3aed" />
        </div>

        <div className="rec-watchouts">
          <div className="rec-watchout-title">Watchouts</div>
          {actions.watchouts.map((w, i) => (
            <div key={i} className="rec-watchout-item">⚠ {w}</div>
          ))}
        </div>
      </div>

      {/* ── What Remains True ── */}
      <div className="rec-section rec-section--truths">
        <div className="rec-section-title">What Remains True</div>
        <div className="rec-truths">
          {WHAT_REMAINS_TRUE.map((item, i) => (
            <div key={i} className="rec-truth-row">
              <span className="rec-truth-dot" style={{ background: CONF_COLOR[item.conf] }} />
              <span className="rec-truth-text">{item.fact}</span>
              <span className="rec-truth-conf" style={{ color: CONF_COLOR[item.conf] }}>
                {item.conf}
              </span>
            </div>
          ))}
        </div>
        <div className="rec-conf-legend">
          {Object.entries(CONF_COLOR).map(([k, c]) => (
            <span key={k} style={{ color: c }}>● {k}</span>
          ))}
        </div>
      </div>

    </div>
  );
}
