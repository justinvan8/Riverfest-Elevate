import {
  TrendingUp, Heart, ShieldCheck, Activity, Star, Users,
} from 'lucide-react';
import { scenarios, scenarioOrder } from '@model/data/scenarios.js';

/* ── KPI card config ─────────────────────────────────────────────────────── */
const KPI_CONFIG = [
  {
    key:      'revenueIndex',
    label:    'Revenue Index',
    Icon:     TrendingUp,
    color:    'var(--kpi-revenue)',
    help:     'vs. Hold the Line baseline',
    reversed: false,
  },
  {
    key:      'communityScore',
    label:    'Community Score',
    Icon:     Heart,
    color:    'var(--kpi-community)',
    help:     'Lite satisfaction + family comfort',
    reversed: false,
  },
  {
    key:      'safetyScore',
    label:    'Safety Score',
    Icon:     ShieldCheck,
    color:    'var(--kpi-safety)',
    help:     'Higher = safer. Falls with Heavy density.',
    reversed: false,
  },
  {
    key:      'congestionIndex',
    label:    'Congestion',
    Icon:     Activity,
    color:    'var(--kpi-congestion)',
    help:     'Lower is better. Zones >70% capacity.',
    reversed: true,
  },
  {
    key:      'sponsorHealth',
    label:    'Sponsor Health',
    Icon:     Star,
    color:    'var(--kpi-sponsor)',
    help:     'Visibility + activation strength',
    reversed: false,
  },
  {
    key:      'familyComfort',
    label:    'Family Comfort',
    Icon:     Users,
    color:    'var(--kpi-family)',
    help:     'Drops when Heavy spills near family zones',
    reversed: false,
  },
];

const ALERT_CLS = { critical: 'alert-critical', warning: 'alert-warning', info: 'alert-info' };
const ALERT_BADGE = { critical: '●', warning: '◆', info: '○' };

/* ── Scenario comparison mini row ────────────────────────────────────────── */
const COMPARE_COLORS = {
  leanIn:     '#e85d04',
  holdLine:   '#f4a261',
  reposition: '#2a9d8f',
};
const COMPARE_LABELS = {
  leanIn:     'Lean In',
  holdLine:   'Hold the Line',
  reposition: 'Reposition',
};

function ScenarioCompare({ scenarioKey }) {
  return (
    <div className="card">
      <div className="card-header">
        <span className="card-title">Strategic Fit Score</span>
      </div>
      <div className="card-body-sm">
        <div className="scenario-compare">
          {scenarioOrder.map((key) => {
            const s   = scenarios[key];
            const pct = Math.round(s.strategicFitScore * 100);
            const active = key === scenarioKey;
            return (
              <div
                className="compare-row"
                key={key}
                style={active ? { borderColor: COMPARE_COLORS[key], background: `${COMPARE_COLORS[key]}12` } : {}}
              >
                <div
                  style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: COMPARE_COLORS[key], flexShrink: 0,
                  }}
                />
                <span className="compare-label">{COMPARE_LABELS[key]}</span>
                <span className="compare-score" style={{ color: COMPARE_COLORS[key] }}>
                  {pct}
                </span>
                <div style={{ width: 60, height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: COMPARE_COLORS[key], borderRadius: 2 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ── Main KPI Panel ──────────────────────────────────────────────────────── */
export default function KpiPanel({ metrics, scenario, scenarioKey }) {
  if (!metrics) return null;
  const alerts = metrics.alerts ?? [];

  return (
    <aside className="kpi-panel">

      {/* ── Six KPI cards ─────────────────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Live Metrics</span>
        </div>
        <div className="card-body-sm">
          <div className="kpi-grid">
            {KPI_CONFIG.map(({ key, label, Icon, color, help, reversed }) => {
              const raw   = metrics[key] ?? 0;
              const value = Math.round(raw);
              const pct   = reversed ? 100 - value : value;
              const bar   = Math.round(raw);

              return (
                <div className="kpi-card" key={key}>
                  <div className="kpi-label" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Icon size={10} style={{ color }} />
                    {label}
                  </div>
                  <div className="kpi-value" style={{ color }}>
                    {value}
                    <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 2 }}>
                      /100
                    </span>
                  </div>
                  <div className="kpi-bar-track">
                    <div
                      className="kpi-bar-fill"
                      style={{
                        width: `${bar}%`,
                        background: reversed
                          ? `hsl(${Math.round((1 - raw/100) * 120)}, 70%, 50%)`
                          : color,
                      }}
                    />
                  </div>
                  <div style={{ fontSize: 8, color: 'var(--text-faint)', marginTop: 3 }}>{help}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Strategic fit comparison ───────────────────────────────── */}
      <ScenarioCompare scenarioKey={scenarioKey} />

      {/* ── Live interpretation ────────────────────────────────────── */}
      {metrics.interpretation && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Live Interpretation</span>
          </div>
          <div className="card-body-sm">
            <div className="interpretation-box">
              {metrics.interpretation}
            </div>
          </div>
        </div>
      )}

      {/* ── Alerts ────────────────────────────────────────────────── */}
      {alerts.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Alerts</span>
          </div>
          <div className="card-body-sm">
            <div className="alerts-list">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`alert-item ${ALERT_CLS[alert.severity] ?? 'alert-info'}`}
                >
                  <span className="alert-title">
                    <span style={{ marginRight: 5, fontSize: 8 }}>{ALERT_BADGE[alert.severity]}</span>
                    {alert.title}
                  </span>
                  <span className="alert-rec">{alert.recommendation}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </aside>
  );
}
