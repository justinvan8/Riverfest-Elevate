import { memo } from 'react';
import { zoneList } from '@model/data/zones.js';
import { scenarios } from '@model/data/scenarios.js';

/* ── Visual configuration ─────────────────────────────────────────────────── */

// Agent dot colors — bright on dark background
const AGENT_COLORS = {
  abstainer: '#a78bfa',  // lavender
  lite:      '#34d399',  // emerald
  heavy:     '#fb923c',  // orange
};

// Zone base styles keyed by zone type
const ZONE_STYLE = {
  concert:    { fill: 'rgba(139,92,246,0.16)',  stroke: '#7c3aed', text: '#c4b5fd' },
  beverage:   { fill: 'rgba(239,68,68,0.16)',   stroke: '#dc2626', text: '#fca5a5' },
  family:     { fill: 'rgba(59,130,246,0.16)',  stroke: '#3b82f6', text: '#93c5fd' },
  food:       { fill: 'rgba(245,158,11,0.16)',  stroke: '#d97706', text: '#fcd34d' },
  vendor:     { fill: 'rgba(16,185,129,0.16)',  stroke: '#059669', text: '#6ee7b7' },
  sponsor:    { fill: 'rgba(168,85,247,0.16)',  stroke: '#9333ea', text: '#d8b4fe' },
  gate:       { fill: 'rgba(148,163,184,0.10)', stroke: '#475569', text: '#94a3b8' },
  operations: { fill: 'rgba(239,68,68,0.12)',   stroke: '#991b1b', text: '#fca5a5' },
  transit:    { fill: 'rgba(14,165,233,0.08)',  stroke: '#0369a1', text: '#7dd3fc' },
};

// Extra overlay color when zone congestion is elevated
function congestionOverlay(occ) {
  if (!occ) return null;
  if (occ.isCritical)  return { color: '#ef4444', opacity: 0.38 };
  if (occ.isHigh)      return { color: '#f97316', opacity: 0.22 };
  if (occ.isModerate)  return { color: '#fbbf24', opacity: 0.10 };
  return null;
}

/* ── Zone rendering ──────────────────────────────────────────────────────── */
const ZoneLayer = memo(function ZoneLayer({ occupancy }) {
  return (
    <g>
      {zoneList.map((zone) => {
        const style  = ZONE_STYLE[zone.type] ?? ZONE_STYLE.gate;
        const occ    = occupancy?.[zone.id];
        const cov    = congestionOverlay(occ);
        const cx     = zone.x + zone.width  / 2;
        const cy     = zone.y + zone.height / 2;
        const pct    = occ ? Math.round(occ.occupancyPercent) : null;

        return (
          <g key={zone.id}>
            {/* Base fill */}
            <rect
              x={zone.x} y={zone.y}
              width={zone.width} height={zone.height}
              fill={style.fill}
              stroke={style.stroke}
              strokeWidth={1.5}
              rx={5}
            />
            {/* Congestion heat overlay */}
            {cov && (
              <rect
                x={zone.x} y={zone.y}
                width={zone.width} height={zone.height}
                fill={cov.color}
                opacity={cov.opacity}
                rx={5}
              />
            )}
            {/* Zone label */}
            <text
              x={cx} y={cy - (pct !== null ? 7 : 0)}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={zone.width < 100 ? 7.5 : 9}
              fontWeight="600"
              fontFamily="Inter, system-ui, sans-serif"
              fill={style.text}
            >
              {zone.label}
            </text>
            {/* Occupancy % */}
            {pct !== null && (
              <text
                x={cx} y={cy + 7}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={7}
                fontFamily="Inter, system-ui, sans-serif"
                fill={occ.isCritical ? '#ef4444' : occ.isHigh ? '#f97316' : style.text}
                opacity={0.8}
              >
                {pct}%
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
});

/* ── Agent dot layer ─────────────────────────────────────────────────────── */
// Rendered as a single <g> — React reconciles position changes efficiently
const AgentLayer = memo(function AgentLayer({ agents }) {
  return (
    <g>
      {agents.map((a) => (
        <circle
          key={a.id}
          cx={a.x}
          cy={a.y}
          r={2.8}
          fill={AGENT_COLORS[a.segment] ?? '#888'}
          opacity={0.82}
        />
      ))}
    </g>
  );
});

/* ── Map legend ──────────────────────────────────────────────────────────── */
function MapLegend() {
  return (
    <g transform="translate(12, 520)">
      <rect x={0} y={0} width={180} height={64} rx={6}
            fill="rgba(10,22,40,0.82)" stroke="rgba(30,51,86,0.9)" strokeWidth={1} />
      {/* Agents */}
      {[
        { key: 'abstainer', label: 'Abstainer', color: AGENT_COLORS.abstainer },
        { key: 'lite',      label: 'Lite',      color: AGENT_COLORS.lite      },
        { key: 'heavy',     label: 'Heavy',     color: AGENT_COLORS.heavy     },
      ].map(({ key, label, color }, i) => (
        <g key={key} transform={`translate(10, ${10 + i * 17})`}>
          <circle cx={5} cy={5} r={4} fill={color} opacity={0.9} />
          <text x={15} y={9} fontSize={9} fill="#9ab4cc" fontFamily="Inter, system-ui, sans-serif">
            {label}
          </text>
        </g>
      ))}
    </g>
  );
}

/* ── Scenario badge ──────────────────────────────────────────────────────── */
const SCENARIO_BADGE = {
  leanIn:     { label: 'Lean In',        color: '#e85d04' },
  holdLine:   { label: 'Hold the Line',  color: '#f4a261' },
  reposition: { label: 'Reposition',     color: '#2a9d8f' },
};

/* ── Main component ──────────────────────────────────────────────────────── */
export default function SimulationMap({ agents, metrics, scenarioKey }) {
  const scenario = scenarios[scenarioKey];
  const occupancy = metrics?.occupancy ?? {};
  const badge = SCENARIO_BADGE[scenarioKey] ?? SCENARIO_BADGE.holdLine;

  return (
    <div className="map-card">
      {/* Map top bar */}
      <div className="map-header">
        <div className="map-header-left">
          <span
            className="map-badge"
            style={{ background: badge.color + '22', color: badge.color, border: `1px solid ${badge.color}55` }}
          >
            {badge.label}
          </span>
          <span className="map-agent-count">
            {agents.length} agents · Arkansas Riverfront
          </span>
        </div>
        <span style={{ fontSize: 9, color: 'var(--text-faint)' }}>
          {scenario?.description?.slice(0, 70)}…
        </span>
      </div>

      {/* SVG map — fills remaining height */}
      <div className="map-svg-wrapper">
        <svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* ── Festival grounds background ─────────────────────────── */}
          <rect x={0} y={0} width={1000} height={600} fill="#060e1c" />

          {/* ── Arkansas River ─────────────────────────────────────── */}
          {/* Deep water */}
          <path
            d="M 0 0 L 1000 0 L 1000 155 Q 820 138, 640 148 Q 460 158, 280 145 Q 140 135, 0 150 Z"
            fill="#060f22"
          />
          {/* Mid river */}
          <path
            d="M 0 0 L 1000 0 L 1000 130 Q 780 115, 580 128 Q 380 142, 180 128 Q 90 121, 0 126 Z"
            fill="#082035"
          />
          {/* River surface sheen */}
          <path
            d="M 0 20 Q 250 5, 500 22 Q 750 38, 1000 18"
            fill="none" stroke="#1a6fa8" strokeWidth={28} opacity={0.18}
          />
          <path
            d="M 0 55 Q 300 38, 600 56 Q 800 68, 1000 50"
            fill="none" stroke="#1a5c8a" strokeWidth={16} opacity={0.15}
          />
          {/* River sparkle lines */}
          <path d="M 80 35 Q 200 25, 320 38" stroke="#5baadd" strokeWidth={1} opacity={0.18} fill="none" />
          <path d="M 450 45 Q 600 30, 750 48" stroke="#5baadd" strokeWidth={1} opacity={0.15} fill="none" />
          <path d="M 820 28 Q 900 18, 980 32" stroke="#5baadd" strokeWidth={1} opacity={0.12} fill="none" />

          {/* ── Festival grounds (grass/paved area) ─────────────────── */}
          <rect x={0} y={148} width={1000} height={452} fill="#071522" opacity={0.95} />
          {/* Subtle ground texture grid */}
          <line x1={0} y1={148} x2={1000} y2={148} stroke="#0f2540" strokeWidth={1} opacity={0.6} />

          {/* ── Walkway paths ────────────────────────────────────────── */}
          {/* Main circular path loop */}
          <path
            d="M 200 390 Q 310 360, 400 340 Q 520 310, 640 330 Q 720 345, 730 400 Q 740 460, 650 490 Q 520 520, 380 510 Q 270 500, 210 460 Z"
            fill="none" stroke="#0f2540" strokeWidth={10} opacity={0.7}
          />
          {/* North-south spines */}
          <line x1={485} y1={105} x2={485} y2={510} stroke="#0d2038" strokeWidth={8} opacity={0.5} />
          <line x1={300} y1={175} x2={300} y2={490} stroke="#0d2038" strokeWidth={6} opacity={0.35} />
          <line x1={665} y1={195} x2={665} y2={410} stroke="#0d2038" strokeWidth={6} opacity={0.35} />

          {/* ── Zone outlines + occupancy ─────────────────────────────── */}
          <ZoneLayer occupancy={occupancy} />

          {/* ── Agent dots ───────────────────────────────────────────── */}
          <AgentLayer agents={agents} />

          {/* ── "River" label ────────────────────────────────────────── */}
          <text
            x={60} y={80}
            fontSize={10}
            fontWeight="500"
            fontFamily="Inter, system-ui, sans-serif"
            fill="#3b82f6"
            opacity={0.45}
            letterSpacing={2}
          >
            ARKANSAS RIVER
          </text>

          {/* ── Map legend ───────────────────────────────────────────── */}
          <MapLegend />

          {/* ── North/South compass hint ─────────────────────────────── */}
          <text x={960} y={165} fontSize={8} fill="#1e3a5f" fontFamily="Inter, system-ui, sans-serif" textAnchor="middle">N↑</text>
          <text x={960} y={590} fontSize={8} fill="#1e3a5f" fontFamily="Inter, system-ui, sans-serif" textAnchor="middle">S↓</text>
        </svg>
      </div>
    </div>
  );
}
