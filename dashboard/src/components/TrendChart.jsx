import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { segments, segmentOrder } from '@model/data/segments.js';
import { scenarios, scenarioOrder } from '@model/data/scenarios.js';

/* ── Metric line config ──────────────────────────────────────────────────── */
const LINES = [
  { key: 'revenueIndex',   label: 'Revenue',   color: 'var(--kpi-revenue)'   },
  { key: 'communityScore', label: 'Community', color: 'var(--kpi-community)' },
  { key: 'safetyScore',    label: 'Safety',    color: 'var(--kpi-safety)'    },
  { key: 'congestionIndex',label: 'Congestion',color: 'var(--kpi-congestion)'},
];

const SEG_COLORS = {
  abstainer: 'var(--seg-abstainer)',
  lite:      'var(--seg-lite)',
  heavy:     'var(--seg-heavy)',
};

// Recommended actions change based on which metrics are stressed
function deriveActions(metrics, scenarioKey) {
  if (!metrics) return [];
  const sc = scenarios[scenarioKey];
  const actions = [];

  if (metrics.safetyScore < 50) {
    actions.push({ text: 'Increase EMS coverage near beer garden corridors.', color: 'var(--alert-critical)' });
  }
  if (metrics.congestionIndex > 55) {
    actions.push({ text: 'Open secondary entry gates to relieve north corridor pressure.', color: 'var(--alert-warning)' });
  }
  if (metrics.familyComfort < 45) {
    actions.push({ text: 'Expand family zone buffer; reduce beverage-adjacent foot traffic.', color: 'var(--alert-warning)' });
  }
  if (metrics.revenueIndex < 55 && scenarioKey === 'reposition') {
    actions.push({ text: 'Offset beverage revenue loss with expanded vendor licensing and ticketed events.', color: 'var(--alert-info)' });
  }
  if (metrics.sponsorHealth > 70) {
    actions.push({ text: 'Leverage strong sponsor zone traffic for activation upsells.', color: 'var(--alert-info)' });
  }
  if (metrics.communityScore > 70) {
    actions.push({ text: 'Lite segment driving strong community experience — protect this corridor.', color: 'var(--kpi-community)' });
  }
  if (actions.length === 0) {
    actions.push({ text: 'All metrics within normal range. Continue monitoring beer garden occupancy.', color: 'var(--alert-info)' });
  }
  return actions.slice(0, 4);
}

/* ── Custom tooltip ──────────────────────────────────────────────────────── */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-elevated)', border: '1px solid var(--border-light)',
      borderRadius: 6, padding: '7px 10px', fontSize: 10,
    }}>
      <div style={{ color: 'var(--text-muted)', marginBottom: 4 }}>Tick {label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color, display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span>{p.name}</span><span style={{ fontWeight: 600 }}>{Math.round(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function TrendChart({ history, metrics, scenarioKey }) {
  const chartData = (history ?? []).slice(-72); // last 72 ticks ≈ 6 simulated hrs
  const mix       = metrics?.segmentMix ?? { abstainer: 0.24, lite: 0.58, heavy: 0.18 };
  const actions   = deriveActions(metrics, scenarioKey);

  return (
    <div className="bottom-row">

      {/* ── Trend lines ─────────────────────────────────────── */}
      <div className="trend-card">
        <div className="trend-header">
          <span className="card-title">Metrics Trend</span>
          <div className="trend-legend">
            {LINES.map(l => (
              <div className="trend-legend-item" key={l.key}>
                <div className="trend-legend-dot" style={{ background: l.color }} />
                {l.label}
              </div>
            ))}
          </div>
        </div>
        <div className="trend-chart-area">
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 4, right: 12, left: 0, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="tick" hide />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#5a7a96', fontSize: 8 }}
                  width={24}
                  tickLine={false}
                  axisLine={false}
                />
                {LINES.map(l => (
                  <Line
                    key={l.key}
                    type="monotone"
                    dataKey={l.key}
                    stroke={l.color}
                    strokeWidth={1.5}
                    dot={false}
                    isAnimationActive={false}
                    name={l.label}
                  />
                ))}
                <Tooltip content={<ChartTooltip />} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-faint)', fontSize: 11 }}>
              Press Play to begin recording trend data
            </div>
          )}
        </div>
      </div>

      {/* ── Segment mix ─────────────────────────────────────── */}
      <div className="mix-card">
        <div className="mix-title">Segment Mix</div>
        {/* Stacked bar */}
        <div className="mix-bar-wrapper">
          {segmentOrder.map(key => (
            <div
              key={key}
              style={{
                width: `${Math.round((mix[key] ?? 0) * 100)}%`,
                background: SEG_COLORS[key],
                transition: 'width 0.5s',
              }}
            />
          ))}
        </div>
        {/* Breakdown rows */}
        <div className="mix-bars">
          {segmentOrder.map(key => {
            const seg = segments[key];
            const pct = Math.round((mix[key] ?? 0) * 100);
            return (
              <div className="mix-row" key={key}>
                <div className="mix-dot" style={{ background: SEG_COLORS[key] }} />
                <span className="mix-name">{seg.label}</span>
                <div className="mix-bar-row">
                  <div className="mix-bar-fill" style={{ width: `${pct}%`, background: SEG_COLORS[key] }} />
                </div>
                <span className="mix-pct" style={{ color: SEG_COLORS[key] }}>{pct}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Recommended actions ──────────────────────────────── */}
      <div className="actions-card">
        <div className="actions-title">Recommended Actions</div>
        {actions.map((a, i) => (
          <div className="action-item" key={i}>
            <div className="action-dot" style={{ background: a.color }} />
            <span>{a.text}</span>
          </div>
        ))}
      </div>

    </div>
  );
}
