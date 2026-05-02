import { memo, useState } from 'react';
import { zoneList } from '@model/data/zones.js';

/* ─── Agent colors (vivid on dark backgrounds) ─────────────────────────── */
const AGENT_COLOR = {
  abstainer: '#8B5CF6',   // purple
  lite:      '#00BFA5',   // bright teal-green
  heavy:     '#FF6D00',   // deep orange
};

/* ─── Zone visual config by type ────────────────────────────────────────── */
const ZONE_VIS = {
  concert:    { fill: 'rgba(229,57,53,0.14)',   stroke: '#E53935', text: '#FFCDD2', emoji: '🎵' },
  beverage:   { fill: 'rgba(251,140,0,0.14)',   stroke: '#FB8C00', text: '#FFE0B2', emoji: '🍺' },
  family:     { fill: 'rgba(66,165,245,0.14)',  stroke: '#42A5F5', text: '#BBDEFB', emoji: '🎠' },
  food:       { fill: 'rgba(255,179,0,0.14)',   stroke: '#FFB300', text: '#FFF9C4', emoji: '🍽' },
  vendor:     { fill: 'rgba(102,187,106,0.14)', stroke: '#66BB6A', text: '#C8E6C9', emoji: '🛍' },
  sponsor:    { fill: 'rgba(171,71,188,0.14)',  stroke: '#AB47BC', text: '#E1BEE7', emoji: '⭐' },
  gate:       { fill: 'rgba(100,120,140,0.10)', stroke: '#546E7A', text: '#B0BEC5', emoji: '🚪' },
  operations: { fill: 'rgba(239,83,80,0.12)',   stroke: '#EF5350', text: '#FFCDD2', emoji: '🚑' },
  transit:    { fill: 'rgba(41,182,246,0.08)',  stroke: '#29B6F6', text: '#B3E5FC', emoji: '' },
};

/* ─── Congestion overlay tint ────────────────────────────────────────────── */
function occOverlay(occ) {
  if (!occ) return null;
  if (occ.isCritical)  return { fill: '#E53935', opacity: 0.40 };
  if (occ.isHigh)      return { fill: '#FB8C00', opacity: 0.24 };
  if (occ.isModerate)  return { fill: '#FFB300', opacity: 0.12 };
  return null;
}

/* ─── Overlay modes ─────────────────────────────────────────────────────── */
const OVERLAY_CHIPS = [
  { key: 'crowd',    label: 'Crowd Flow'    },
  { key: 'heatmap',  label: 'Heatmap'       },
  { key: 'revenue',  label: 'Revenue Zones' },
  { key: 'safety',   label: 'Safety Risk'   },
  { key: 'family',   label: 'Family Comfort'},
];

/* ─── Zone color for alternate overlays ──────────────────────────────────── */
function zoneOverlayColor(zone, occ, mode) {
  if (mode === 'crowd' || mode === 'heatmap') return null; // handled by congestionOverlay
  if (mode === 'revenue') {
    const v = (zone.sponsorVisibility + (occ ? (occ.occupancyPercent / 100) : 0)) / 2;
    return `rgba(255,179,0,${Math.min(0.55, v * 0.4)})`;
  }
  if (mode === 'safety') {
    const v = zone.riskSensitivity * (occ ? Math.min(1.5, occ.occupancyPercent / 80) : 0.3);
    return `rgba(229,57,53,${Math.min(0.55, v * 0.5)})`;
  }
  if (mode === 'family') {
    return `rgba(66,165,245,${zone.familyComfort * 0.35})`;
  }
  return null;
}

/* ─── Zone Layer ─────────────────────────────────────────────────────────── */
const ZoneLayer = memo(function ZoneLayer({ occupancy, overlayMode }) {
  return (
    <g>
      {zoneList.map(z => {
        const vis = ZONE_VIS[z.type] ?? ZONE_VIS.gate;
        const occ = occupancy?.[z.id];
        const cov = occOverlay(occ);
        const altColor = zoneOverlayColor(z, occ, overlayMode);
        const cx  = z.x + z.width  / 2;
        const cy  = z.y + z.height / 2;
        const pct = occ ? Math.round(occ.occupancyPercent) : null;
        const smallZone = z.width < 110;

        return (
          <g key={z.id}>
            {/* Base fill */}
            <rect x={z.x} y={z.y} width={z.width} height={z.height}
                  fill={vis.fill} stroke={vis.stroke} strokeWidth={1.5} rx={6} />

            {/* Alternate overlay (revenue/safety/family) */}
            {altColor && (
              <rect x={z.x} y={z.y} width={z.width} height={z.height}
                    fill={altColor} rx={6} />
            )}

            {/* Congestion heat overlay (crowd/heatmap modes) */}
            {cov && (overlayMode === 'crowd' || overlayMode === 'heatmap') && (
              <rect x={z.x} y={z.y} width={z.width} height={z.height}
                    fill={cov.fill} opacity={cov.opacity} rx={6} />
            )}

            {/* Emoji icon */}
            {vis.emoji && !smallZone && (
              <text x={z.x + 10} y={z.y + 14} fontSize={11} opacity={0.7}>{vis.emoji}</text>
            )}

            {/* Zone label */}
            <text
              x={cx} y={cy - (pct !== null ? 8 : 0)}
              textAnchor="middle" dominantBaseline="middle"
              fontSize={smallZone ? 8 : 10} fontWeight="700"
              fontFamily="Inter, system-ui, sans-serif"
              fill={vis.text}
            >
              {z.label}
            </text>

            {/* Occupancy % */}
            {pct !== null && (
              <text
                x={cx} y={cy + 9}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={8} fontFamily="Inter, system-ui, sans-serif"
                fill={occ.isCritical ? '#EF5350' : occ.isHigh ? '#FB8C00' : vis.text}
                opacity={0.85}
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

/* ─── Agent Dot Layer ────────────────────────────────────────────────────── */
// Glow circles behind each agent for density "heat" effect
const AgentLayer = memo(function AgentLayer({ agents, overlayMode }) {
  if (overlayMode === 'heatmap') {
    // Heatmap mode: just glow halos, no dots
    return (
      <g>
        {agents.map(a => (
          <circle key={a.id} cx={a.x} cy={a.y} r={12}
                  fill={AGENT_COLOR[a.segment]} opacity={0.06} />
        ))}
      </g>
    );
  }
  return (
    <g>
      {/* Soft glow behind each dot */}
      {agents.filter(a => a.currentZoneId).map(a => (
        <circle key={`g${a.id}`} cx={a.x} cy={a.y} r={8}
                fill={AGENT_COLOR[a.segment]} opacity={0.07} />
      ))}
      {/* Dot */}
      {agents.map(a => (
        <circle key={a.id} cx={a.x} cy={a.y} r={3.5}
                fill={AGENT_COLOR[a.segment]} opacity={0.90} />
      ))}
    </g>
  );
});

/* ─── Terrain: decorative park paths ─────────────────────────────────────── */
function Terrain() {
  return (
    <g>
      {/* Festival grounds base */}
      <rect x={0} y={148} width={1000} height={452} fill="#071a0d" opacity={0.60} />

      {/* Park/grass areas */}
      <ellipse cx={150} cy={380} rx={110} ry={70} fill="#0a2a10" opacity={0.50} />
      <ellipse cx={820} cy={470} rx={90}  ry={60} fill="#0a2a10" opacity={0.40} />
      <ellipse cx={500} cy={500} rx={130} ry={55} fill="#0a2a10" opacity={0.35} />

      {/* Main north-south spine path */}
      <rect x={478} y={100} width={24} height={460} fill="#FFF8E7" opacity={0.06} rx={2} />

      {/* East-west cross path (mid-festival) */}
      <rect x={100} y={292} width={800} height={16} fill="#FFF8E7" opacity={0.05} rx={2} />

      {/* Riverfront walkway visual reinforcement */}
      <rect x={118} y={172} width={726} height={10} fill="#FFF8E7" opacity={0.08} rx={2} />

      {/* Curved southern loop path */}
      <path
        d="M 200 490 Q 340 520, 500 515 Q 660 510, 800 490"
        fill="none" stroke="#FFF8E7" strokeWidth={10} opacity={0.05}
      />

      {/* Parade route — dotted gold line */}
      <path
        d="M 485 560 Q 370 510, 295 455 Q 230 400, 230 330 Q 228 250, 295 205 Q 370 178, 485 175"
        fill="none" stroke="#FFB300" strokeWidth={2.5}
        strokeDasharray="10,7" opacity={0.28}
      />
      {/* Parade route label */}
      <text x={200} y={330} fontSize={8} fill="#FFB300" opacity={0.40}
            fontFamily="Inter, system-ui, sans-serif" fontWeight="500"
            transform="rotate(-75, 200, 330)">
        PARADE ROUTE
      </text>

      {/* Carnival / Rides sub-zone (adjacent to family zone) */}
      <rect x={42} y={418} width={136} height={90} rx={8}
            fill="rgba(66,165,245,0.08)" stroke="#42A5F5"
            strokeWidth={1} strokeDasharray="5,4" opacity={0.5} />
      <text x={110} y={455} textAnchor="middle"
            fontSize={8.5} fill="#90CAF9" opacity={0.80}
            fontFamily="Inter, system-ui, sans-serif" fontWeight="600">
        Carnival &amp; Rides
      </text>
      <text x={110} y={467} textAnchor="middle"
            fontSize={7} fill="#90CAF9" opacity={0.55}
            fontFamily="Inter, system-ui, sans-serif">
        🎡
      </text>
    </g>
  );
}

/* ─── River ─────────────────────────────────────────────────────────────── */
function River() {
  return (
    <g>
      {/* Deep river body */}
      <path
        d="M 0 0 L 1000 0 L 1000 158 Q 820 140, 640 150 Q 460 162, 280 148 Q 140 138, 0 152 Z"
        fill="#071e40"
      />
      {/* Mid river color */}
      <path
        d="M 0 0 L 1000 0 L 1000 132 Q 780 116, 580 130 Q 380 144, 180 130 Q 90 122, 0 128 Z"
        fill="#0a3060"
      />
      {/* River surface sheen / light */}
      <path
        d="M 0 25 Q 250 8, 500 28 Q 750 44, 1000 22"
        fill="none" stroke="#1565C0" strokeWidth={22} opacity={0.22}
      />
      <path
        d="M 0 60 Q 300 42, 600 60 Q 800 74, 1000 54"
        fill="none" stroke="#1976D2" strokeWidth={14} opacity={0.15}
      />
      {/* River sparkle reflections */}
      {[80,200,340,480,620,760,880].map((x, i) => (
        <path key={x}
          d={`M ${x} ${30 + i * 4} Q ${x + 60} ${22 + i * 4}, ${x + 120} ${32 + i * 4}`}
          fill="none" stroke="#64B5F6" strokeWidth={1.5} opacity={0.12 + i * 0.015}
        />
      ))}
      {/* "ARKANSAS RIVER" label */}
      <text x={500} y={78} textAnchor="middle"
            fontSize={11} fontWeight="700" letterSpacing={4}
            fontFamily="'Archivo Black', Inter, system-ui, sans-serif"
            fill="#42A5F5" opacity={0.38}>
        ARKANSAS RIVER
      </text>
    </g>
  );
}

/* ─── Map Legend ─────────────────────────────────────────────────────────── */
function MapLegend() {
  return (
    <g transform="translate(820, 520)">
      <rect x={0} y={0} width={170} height={68} rx={7}
            fill="rgba(10,20,40,0.88)" stroke="rgba(30,60,100,0.8)" strokeWidth={1} />
      <text x={8} y={14} fontSize={8} fontWeight="700" fill="#9AB8D5"
            fontFamily="Inter, system-ui, sans-serif" textTransform="uppercase"
            letterSpacing={1}>
        SEGMENT
      </text>
      {[
        { key: 'abstainer', label: 'Abstainer',    color: AGENT_COLOR.abstainer },
        { key: 'lite',      label: 'Lite Segment', color: AGENT_COLOR.lite      },
        { key: 'heavy',     label: 'Heavy Segment',color: AGENT_COLOR.heavy     },
      ].map(({ key, label, color }, i) => (
        <g key={key} transform={`translate(8, ${22 + i * 16})`}>
          <circle cx={5} cy={5} r={5} fill={color} opacity={0.9} />
          <text x={16} y={9} fontSize={9.5} fill="#9AB8D5"
                fontFamily="Inter, system-ui, sans-serif">
            {label}
          </text>
        </g>
      ))}
    </g>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function RiverfestSimulationMap({ agents, metrics, scenarioKey, daypart }) {
  const [overlayMode, setOverlayMode] = useState('crowd');
  const occupancy = metrics?.occupancy ?? {};

  // Scenario badge style
  const BADGE = {
    leanIn:     { label: 'Lean In',       color: '#E53935' },
    holdLine:   { label: 'Hold the Line', color: '#FB8C00' },
    reposition: { label: 'Reposition',    color: '#00897B' },
  };
  const badge = BADGE[scenarioKey] ?? BADGE.holdLine;

  const DAYPART_LABEL = { daytime: '☀ Daytime', evening: '🌙 Evening', fullday: '◐ Full Day' };

  return (
    <div className="map-hero">
      {/* ── Toolbar ───────────────────────────────────────── */}
      <div className="map-toolbar">
        <span className="map-toolbar-title">Live Simulation</span>

        {/* Scenario badge */}
        <span style={{
          padding: '2px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700,
          background: badge.color + '18', color: badge.color,
          border: `1px solid ${badge.color}55`,
        }}>
          {badge.label}
        </span>

        {/* Daypart badge */}
        <span style={{ fontSize: 10, color: 'var(--rf-gold)', fontWeight: 600, opacity: 0.85 }}>
          {DAYPART_LABEL[daypart] ?? '◐ Full Day'}
        </span>

        {/* Overlay chips */}
        <div className="overlay-chips">
          {OVERLAY_CHIPS.map(chip => (
            <button
              key={chip.key}
              className={`chip${overlayMode === chip.key ? ' chip--active' : ''}`}
              onClick={() => setOverlayMode(chip.key)}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Right side legend + count */}
        <div className="map-toolbar-right">
          <div className="map-legend">
            {Object.entries(AGENT_COLOR).map(([seg, col]) => (
              <div className="legend-item" key={seg}>
                <div className="legend-dot" style={{ background: col }} />
                {seg.charAt(0).toUpperCase() + seg.slice(1)}
              </div>
            ))}
          </div>
          <span className="map-agent-count">{agents.length} agents</span>
        </div>
      </div>

      {/* ── SVG map ──────────────────────────────────────── */}
      <div className="map-svg-area">
        <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet">
          {/* Background */}
          <rect x={0} y={0} width={1000} height={600} fill="#081421" />

          {/* River */}
          <River />

          {/* Ground terrain + paths + parade route */}
          <Terrain />

          {/* Zones */}
          <ZoneLayer occupancy={occupancy} overlayMode={overlayMode} />

          {/* Agents */}
          <AgentLayer agents={agents} overlayMode={overlayMode} />

          {/* Map legend */}
          <MapLegend />

          {/* Compass */}
          <text x={970} y={170} fontSize={9} fill="#1e3a5f" textAnchor="middle"
                fontFamily="Inter, system-ui, sans-serif">N↑</text>
          <text x={970} y={585} fontSize={9} fill="#1e3a5f" textAnchor="middle"
                fontFamily="Inter, system-ui, sans-serif">S↓</text>
        </svg>
      </div>
    </div>
  );
}
