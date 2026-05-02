import { segmentOrder, segments } from '@model/data/segments.js';

const SEG_COLORS = {
  abstainer: 'var(--seg-abstainer)',
  lite:      'var(--seg-lite)',
  heavy:     'var(--seg-heavy)',
};

const ZONE_TOGGLES = [
  { label: 'Stages',      color: '#9b59b6' },
  { label: 'Beer Gardens',color: '#e74c3c' },
  { label: 'Family Areas',color: '#3498db' },
  { label: 'Food & Vendor',color:'#f39c12' },
  { label: 'Entrances',   color: '#7f8c8d' },
  { label: 'EMS / Safety',color: '#e74c3c' },
];

export default function LeftPanel({ metrics, agents, scenarioKey, scenario }) {
  const mix = metrics?.segmentMix ?? { abstainer: 0.24, lite: 0.58, heavy: 0.18 };

  // Scenario-driven slider values (read-only display)
  const sliders = [
    {
      label: 'Revenue Sensitivity',
      value: scenario ? ((scenario.revenueMultiplier - 0.7) / 0.7) : 0.5,
      color: 'var(--kpi-revenue)',
    },
    {
      label: 'Sponsor Dependence',
      value: scenario?.sponsorDependence ?? 0.6,
      color: 'var(--kpi-sponsor)',
    },
    {
      label: 'Incident Risk',
      value: scenario ? (1 - scenario.safetyMultiplier + 0.45) / 1.5 : 0.35,
      color: 'var(--kpi-congestion)',
    },
    {
      label: 'Family Comfort',
      value: scenario ? Math.min(1, scenario.familyComfortMultiplier / 1.6) : 0.6,
      color: 'var(--kpi-family)',
    },
  ];

  return (
    <aside className="left-panel">

      {/* Segment Legend */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Attendee Segments</span>
        </div>
        <div className="card-body-sm">
          <div className="segment-legend">
            {segmentOrder.map((key) => {
              const seg   = segments[key];
              const share = mix[key] ?? seg.shareOfAttendance;
              return (
                <div className="segment-item" key={key}>
                  <div className="segment-dot" style={{ background: SEG_COLORS[key] }} />
                  <div className="segment-info">
                    <div className="segment-name">{seg.label}</div>
                    <div className="segment-share">${seg.avgDailySpend}/day avg</div>
                  </div>
                  <span className="segment-pct" style={{ color: SEG_COLORS[key] }}>
                    {Math.round(share * 100)}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Zone Toggles */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Zone Visibility</span>
        </div>
        <div className="card-body-sm">
          <div className="zone-toggle-grid">
            {ZONE_TOGGLES.map((z) => (
              <div className="zone-toggle" key={z.label}>
                <div className="zone-toggle-dot" style={{ background: z.color }} />
                <span style={{ fontSize: 9.5 }}>{z.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scenario Sliders (display-only) */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Scenario Parameters</span>
        </div>
        <div className="card-body-sm">
          <div className="slider-section">
            {sliders.map((s) => {
              const pct = Math.round(Math.min(1, Math.max(0, s.value)) * 100);
              return (
                <div className="slider-item" key={s.label}>
                  <div className="slider-label">
                    <span>{s.label}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="slider-track">
                    <div
                      className="slider-fill"
                      style={{ width: `${pct}%`, background: s.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Model Note */}
      <div className="model-note">
        Directional assumptions · not predictive outputs.
        Segment shares based on 2026 Riverfest Case Study narrative.
        Replace with real survey data when available.
      </div>

    </aside>
  );
}
