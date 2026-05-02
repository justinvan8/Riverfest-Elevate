import { memo, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import RiverfestLogo from '../components/RiverfestLogo.jsx';
import StrategyAssistant from '../components/StrategyAssistant.jsx';
import { runSimulationTick } from '@model/simulation/engine.js';
import { zoneList } from '@model/data/zones.js';
import { computeRecommendation, getStrategyColor, getStrategyLabel } from '@model/simulation/recommendationEngine.js';

const TICK_MS = 55;

/* ─── Confidence label (qualitative) ────────────────────────────────────── */
function confidenceLabel(score) {
  if (score >= 85) return 'Strong';
  if (score >= 72) return 'Moderate-High';
  if (score >= 58) return 'Moderate';
  return 'Emerging';
}

/* re-export for ResultsScreen compat */
export { computeRecommendation };

/* ─── Colors ─────────────────────────────────────────────────────────────── */
const AGENT_COLOR = { abstainer: '#9C6AC6', lite: '#1E9E8D', heavy: '#D96B27' };

const ZONE_VIS = {
  concert:    { fill: 'rgba(214,59,37,0.50)',   stroke: '#D63B25', label: '#FFD8D4', num: '#FFD8D4' },
  food:       { fill: 'rgba(232,184,64,0.52)',  stroke: '#E8B840', label: '#FFF4CC', num: '#FFF4CC' },
  vendor:     { fill: 'rgba(139,195,74,0.50)',  stroke: '#8BC34A', label: '#D8F0BB', num: '#D8F0BB' },
  family:     { fill: 'rgba(58,143,192,0.52)',  stroke: '#3A8FC0', label: '#CCE8FF', num: '#CCE8FF' },
  sponsor:    { fill: 'rgba(0,137,123,0.48)',   stroke: '#00897B', label: '#CCEFEC', num: '#CCEFEC' },
  gate:       { fill: 'rgba(160,185,200,0.45)', stroke: '#80A8C0', label: '#D8E5EE', num: '#D8E5EE' },
  operations: { fill: 'rgba(214,59,37,0.35)',   stroke: '#EF5350', label: '#FFD0CC', num: '#FFD0CC' },
  transit:    { fill: 'rgba(58,143,192,0.30)',  stroke: '#3A8FC0', label: '#CCE8FF', num: '#CCE8FF' },
};

/* ─── Overlay color by mode ──────────────────────────────────────────────── */
function zoneOverlayColor(zone, occ, mode) {
  if (mode === 'crowd') {
    if (!occ) return null;
    if (occ.isCritical)  return 'rgba(214,59,37,0.45)';
    if (occ.isHigh)      return 'rgba(217,107,39,0.32)';
    if (occ.isModerate)  return 'rgba(232,184,64,0.20)';
    return null;
  }
  if (mode === 'safety') {
    // Family+Safety combined view
    const familyTint = zone.familyComfort > 0.7
      ? `rgba(58,143,192,${zone.familyComfort * 0.40})`
      : null;
    const riskTint = zone.riskSensitivity > 0.6
      ? `rgba(214,59,37,${zone.riskSensitivity * 0.45})`
      : null;
    return riskTint || familyTint;
  }
  if (mode === 'revenue') {
    // Revenue+Vendor combined
    const isRevZone = zone.type === 'concert' || zone.type === 'food' || zone.type === 'vendor';
    return isRevZone ? `rgba(232,184,64,${Math.min(0.55, zone.sponsorVisibility * 0.48)})` : null;
  }
  if (mode === 'sponsor') {
    // Sponsor+Identity combined
    return `rgba(0,137,123,${zone.sponsorVisibility * 0.48})`;
  }
  return null;
}

/* ─── Safety strain label ────────────────────────────────────────────────── */
function safetyStrainLabel(safetyScore) {
  if (safetyScore >= 78) return { label: 'Low', color: '#00897B' };
  if (safetyScore >= 58) return { label: 'Moderate', color: '#D96B27' };
  if (safetyScore >= 38) return { label: 'Elevated', color: '#D63B25' };
  return { label: 'High', color: '#B71C1C' };
}

/* ─── Map terrain (SVG fallback when no image) ───────────────────────────── */
function Terrain({ visible }) {
  if (!visible) return null;
  return (
    <g>
      <rect x={0} y={0} width={1000} height={600} fill="#6B9E58" />
      {/* Arkansas River */}
      <rect x={0} y={0} width={85} height={600} fill="#4A9EC8" />
      {[25,60,100,145,190,235,280,330,385,440,490].map((y) => (
        <path key={y} d={`M 3 ${y} Q 42 ${y-7} 82 ${y}`}
              fill="none" stroke="#6BB8E0" strokeWidth={1.8} opacity={0.45} />
      ))}
      <text x={42} y={340} textAnchor="middle" fontSize={8} fontWeight="700"
            fill="#1A6A96" opacity={0.75} fontFamily="Inter, sans-serif"
            letterSpacing={2} transform="rotate(-90 42 340)">ARKANSAS RIVER</text>

      {/* Street grid */}
      <rect x={85} y={0}   width={915} height={7}  fill="#E8D890" opacity={0.65} />
      <rect x={85} y={250} width={915} height={6}  fill="#E8D890" opacity={0.55} />
      <rect x={85} y={355} width={915} height={6}  fill="#E8D890" opacity={0.50} />
      <rect x={85} y={543} width={915} height={7}  fill="#E8D890" opacity={0.60} />
      <rect x={258} y={0}  width={10}  height={600} fill="#E8D890" opacity={0.55} />
      <rect x={510} y={0}  width={10}  height={600} fill="#E8D890" opacity={0.50} />
      <rect x={785} y={0}  width={10}  height={600} fill="#E8D890" opacity={0.50} />

      {/* Street labels */}
      <text x={960} y={5}   fontSize={7} fill="#7A6820" fontFamily="Inter, sans-serif">Douglas Ave</text>
      <text x={960} y={248} fontSize={7} fill="#7A6820" fontFamily="Inter, sans-serif">Waterman</text>
      <text x={960} y={353} fontSize={7} fill="#7A6820" fontFamily="Inter, sans-serif">Lewis St</text>
      <text x={960} y={541} fontSize={7} fill="#7A6820" fontFamily="Inter, sans-serif">Maple Ave</text>

      {/* Century II landmark */}
      <ellipse cx={390} cy={295} rx={95} ry={65} fill="#5A8A50" opacity={0.5} />
      <text x={390} y={293} textAnchor="middle" fontSize={9} fontWeight="700"
            fill="#2A5A20" opacity={0.7} fontFamily="Inter, sans-serif">Century II</text>

      {/* Parade route */}
      <path d="M 460 0 L 510 0 L 650 0 L 650 60 L 780 60 L 780 230 L 510 230 L 510 62"
            fill="none" stroke="#E8B840" strokeWidth={3} strokeDasharray="10,6" opacity={0.65} />
      <text x={620} y={26} fontSize={8} fill="#A07820" fontFamily="Inter, sans-serif"
            fontWeight="600" opacity={0.85}>PARADE ROUTE</text>
    </g>
  );
}

/* ─── Zone tooltip (SVG overlay) ─────────────────────────────────────────── */
function ZoneTooltip({ zone, viewportW = 1000 }) {
  if (!zone || !zone.hoverData) return null;
  const { hoverData: h } = zone;
  const cx = zone.x + zone.width  / 2;
  const cy = zone.y + zone.height / 2;

  const rows = [
    h.traffic       && { label: 'Traffic',         val: h.traffic },
    h.segment       && { label: 'Dominant Segment', val: h.segment },
    h.vendorImpact  && { label: 'Vendor Impact',    val: h.vendorImpact },
    h.safetyStrain  && { label: 'Safety Strain',    val: h.safetyStrain },
    h.familyComfort && { label: 'Family Comfort',   val: h.familyComfort },
    h.identityEffect && { label: 'Identity Effect', val: h.identityEffect },
    h.evidence      && { label: 'Evidence',         val: h.evidence },
  ].filter(Boolean);

  const W = 195, rowH = 16, padTop = 34;
  const H = padTop + rows.length * rowH + 10;
  const onRight = cx < viewportW / 2;
  const tx = onRight ? Math.min(cx + zone.width / 2 + 6, viewportW - W - 4) : Math.max(cx - zone.width / 2 - W - 6, 4);
  const ty = Math.max(4, Math.min(cy - H / 2, 600 - H - 4));

  return (
    <g style={{ pointerEvents: 'none' }}>
      <rect x={tx} y={ty} width={W} height={H} rx={6}
            fill="rgba(10,24,42,0.94)" stroke="rgba(58,143,192,0.5)" strokeWidth={1} />
      {zone.zoneNumber && (
        <text x={tx + 10} y={ty + 14} fontSize={9} fontWeight="800"
              fill="#3A8FC0" fontFamily="Inter, sans-serif">
          Zone {zone.zoneNumber} — {zone.label}
        </text>
      )}
      {!zone.zoneNumber && (
        <text x={tx + 10} y={ty + 14} fontSize={9} fontWeight="700"
              fill="#9AB8D5" fontFamily="Inter, sans-serif">{zone.label}</text>
      )}
      <line x1={tx + 6} y1={ty + 20} x2={tx + W - 6} y2={ty + 20}
            stroke="rgba(58,143,192,0.3)" strokeWidth={1} />
      {rows.map(({ label, val }, i) => (
        <g key={label}>
          <text x={tx + 10} y={ty + padTop + i * rowH}
                fontSize={8} fill="#6B90B0" fontFamily="Inter, sans-serif">{label}</text>
          <text x={tx + W - 10} y={ty + padTop + i * rowH}
                fontSize={8} fill="#C8E0F4" fontFamily="Inter, sans-serif"
                textAnchor="end">{val}</text>
        </g>
      ))}
    </g>
  );
}

/* ─── Change-view callouts ───────────────────────────────────────────────── */
function ChangeCallouts({ strategyKey }) {
  const callouts = {
    leanIn: [
      { zoneId: 'kennedyPlaza',      label: 'Kennedy Plaza',       change: 'Heavy pressure ↑', color: '#D63B25', x: 268, y: 68  },
      { zoneId: 'redguardStage',     label: 'RedGuard Stage',      change: 'Safety strain ↑',  color: '#D63B25', x: 292, y: 362 },
      { zoneId: 'foodCourt',         label: 'Food Court',          change: 'Lite flow stable',  color: '#E8B840', x: 518, y: 108 },
      { zoneId: 'coxKidsCorner',     label: 'Cox Kids Corner',     change: 'Family comfort ↓', color: '#D96B27', x: 88,  y: 362 },
      { zoneId: 'blacktopNationals', label: 'BlackTop Nationals',  change: 'Sponsor conc. ↑',  color: '#D96B27', x: 538, y: 305 },
    ],
    holdLine: [
      { zoneId: 'kennedyPlaza',      label: 'Kennedy Plaza',       change: 'Tension persists',  color: '#D96B27', x: 268, y: 68  },
      { zoneId: 'foodCourt',         label: 'Food Court',          change: 'Lite flow stable',  color: '#00897B', x: 518, y: 108 },
      { zoneId: 'coxKidsCorner',     label: 'Cox Kids Corner',     change: 'Family moderate',   color: '#D96B27', x: 88,  y: 362 },
      { zoneId: 'blacktopNationals', label: 'BlackTop Nationals',  change: 'Sponsor uncertain', color: '#D96B27', x: 538, y: 305 },
    ],
    reposition: [
      { zoneId: 'kennedyPlaza',      label: 'Kennedy Plaza',       change: 'Heavy pressure ↓', color: '#00897B', x: 268, y: 68  },
      { zoneId: 'foodCourt',         label: 'Food Court',          change: 'Lite flow ↑',      color: '#00897B', x: 518, y: 108 },
      { zoneId: 'coxKidsCorner',     label: 'Cox Kids Corner',     change: 'Family comfort ↑', color: '#00897B', x: 88,  y: 362 },
      { zoneId: 'redguardStage',     label: 'RedGuard Stage',      change: 'Safety strain ↓',  color: '#00897B', x: 292, y: 362 },
      { zoneId: 'blacktopNationals', label: 'BlackTop Nationals',  change: 'Sponsor oppty ↑',  color: '#3A8FC0', x: 538, y: 305 },
      { zoneId: 'ackermansBackyard', label: "Ackerman's",          change: 'Lite social ↑',    color: '#00897B', x: 88,  y: 155 },
    ],
  };
  const items = callouts[strategyKey] ?? callouts.reposition;
  return (
    <g>
      {items.map((c, i) => {
        const zone = zoneList.find(z => z.id === c.zoneId);
        if (!zone) return null;
        const cx = zone.x + zone.width / 2;
        const cy = zone.y + zone.height / 2;
        const bw = 148, bh = 28;
        const bx = cx - bw / 2;
        const by = cy - bh / 2;
        return (
          <g key={c.zoneId}>
            <rect x={bx} y={by} width={bw} height={bh} rx={4}
                  fill={`${c.color}CC`} stroke={c.color} strokeWidth={1.5} />
            <text x={cx} y={cy - 4} textAnchor="middle" fontSize={8} fontWeight="700"
                  fill="#fff" fontFamily="Inter, sans-serif">{c.label}</text>
            <text x={cx} y={cy + 9} textAnchor="middle" fontSize={10} fontWeight="800"
                  fill="#fff" fontFamily="Inter, sans-serif">{c.change}</text>
          </g>
        );
      })}
    </g>
  );
}

/* ─── Zone Layer ─────────────────────────────────────────────────────────── */
const ZoneLayer = memo(function ZoneLayer({ occupancy, overlayMode, mapImageLoaded, hoveredZoneId, onHover }) {
  return (
    <g>
      {zoneList.map(z => {
        const vis  = ZONE_VIS[z.type] ?? ZONE_VIS.gate;
        const occ  = occupancy?.[z.id];
        const alt  = zoneOverlayColor(z, occ, overlayMode);
        const cx   = z.x + z.width  / 2;
        const cy   = z.y + z.height / 2;
        const pct  = occ ? Math.round(occ.occupancyPercent) : null;
        const isHovered = hoveredZoneId === z.id;

        return (
          <g key={z.id}
             onMouseEnter={() => onHover(z.id)}
             onMouseLeave={() => onHover(null)}
             style={{ cursor: 'pointer' }}>
            {/* Base fill — slightly more opaque over the real map image */}
            <rect x={z.x} y={z.y} width={z.width} height={z.height}
                  fill={mapImageLoaded ? vis.fill.replace(/[\d.]+\)$/, '0.62)') : vis.fill}
                  stroke={isHovered ? '#FFFFFF' : vis.stroke}
                  strokeWidth={isHovered ? 2.5 : 1.5} rx={5} />

            {/* Overlay color (mode-dependent) */}
            {alt && <rect x={z.x} y={z.y} width={z.width} height={z.height} fill={alt} rx={5} />}

            {/* Hover highlight ring */}
            {isHovered && (
              <rect x={z.x-2} y={z.y-2} width={z.width+4} height={z.height+4}
                    fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={2} rx={6} />
            )}

            {/* Zone number badge */}
            {z.zoneNumber && z.width > 80 && (
              <g>
                <circle cx={z.x + 16} cy={z.y + 16} r={10}
                        fill="rgba(10,24,42,0.75)" stroke="rgba(255,255,255,0.4)" strokeWidth={1} />
                <text x={z.x + 16} y={z.y + 20} textAnchor="middle"
                      fontSize={9} fontWeight="800" fill="#fff"
                      fontFamily="'Archivo Black', Inter, sans-serif">
                  {z.zoneNumber}
                </text>
              </g>
            )}

            {/* Zone label */}
            <text x={cx} y={cy - (pct !== null ? 9 : 0)}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={z.width < 130 ? 8.5 : 10} fontWeight="700"
                  fontFamily="Inter, system-ui, sans-serif"
                  fill={vis.label}>
              {z.label}
            </text>

            {/* Occupancy % — shown as qualitative label, not raw 0% */}
            {pct !== null && pct > 0 && (
              <text x={cx} y={cy + 10}
                    textAnchor="middle" dominantBaseline="middle"
                    fontSize={8} fontFamily="Inter, system-ui, sans-serif"
                    fill={occ?.isCritical ? '#FF6B6B' : occ?.isHigh ? '#FFAA44' : vis.label}
                    opacity={0.9}>
                {occ?.isCritical ? 'At capacity' : occ?.isHigh ? 'High' : occ?.isModerate ? 'Moderate' : ''}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
});

/* ─── Agent Layer ────────────────────────────────────────────────────────── */
const AgentLayer = memo(function AgentLayer({ agents }) {
  return (
    <g>
      {/* Soft glow for agents near zones */}
      {agents.filter(a => a.currentZoneId).map(a => (
        <circle key={`g${a.id}`} cx={a.x} cy={a.y} r={8}
                fill={AGENT_COLOR[a.segment]} opacity={0.07} />
      ))}
      {agents.map(a => (
        <circle key={a.id} cx={a.x} cy={a.y} r={3.2}
                fill={AGENT_COLOR[a.segment]} opacity={0.88} />
      ))}
    </g>
  );
});

/* ─── Map legend ─────────────────────────────────────────────────────────── */
function MapLegend() {
  return (
    <g transform="translate(838, 530)">
      <rect x={0} y={0} width={150} height={62} rx={5}
            fill="rgba(8,20,33,0.85)" stroke="rgba(58,143,192,0.35)" strokeWidth={1} />
      <text x={8} y={13} fontSize={7.5} fontWeight="800" fill="#6B90B0"
            fontFamily="Inter, sans-serif" letterSpacing={1}>ATTENDEE SEGMENTS</text>
      {[
        { key: 'abstainer', label: 'Abstainer',          color: AGENT_COLOR.abstainer },
        { key: 'lite',      label: 'Lite (1–2 drinks)',  color: AGENT_COLOR.lite      },
        { key: 'heavy',     label: 'Heavy (8–10 drinks)',color: AGENT_COLOR.heavy     },
      ].map(({ key, label, color }, i) => (
        <g key={key} transform={`translate(8, ${20 + i * 15})`}>
          <circle cx={4} cy={4} r={4} fill={color} opacity={0.9} />
          <text x={14} y={8} fontSize={8} fill="#9AB8D5" fontFamily="Inter, sans-serif">{label}</text>
        </g>
      ))}
    </g>
  );
}

/* ─── Evidence Panel (shared modal) ─────────────────────────────────────── */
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
      { claim: 'Brewery sponsor expected expanded footprint',        type: 'Case Evidence',       conf: 'High'        },
      { claim: 'Family attendance softened near main-stage zone',    type: 'Case Evidence',       conf: 'High'        },
      { claim: 'EMS incidents rose modestly in recent years',        type: 'Case Evidence',       conf: 'High'        },
      { claim: 'Lite segment drives food/social value',              type: 'Survey-Based',        conf: 'High'        },
      { claim: 'Heavy segment increases operational footprint',      type: 'Survey-Based',        conf: 'High'        },
      { claim: 'Beer adjacency lowers family comfort',               type: 'Model Assumption',    conf: 'Moderate'    },
      { claim: 'Revenue gap ~12% during sponsor transition',         type: 'Directional Estimate',conf: 'Moderate'    },
      { claim: 'Lite drinkers support vendor + shared experience',   type: 'Survey-Based',        conf: 'High'        },
    ],
    sensitivity: [
      { condition: 'Higher revenue priority',           effect: 'Lean In gains strength'               },
      { condition: 'Higher tradition priority',         effect: 'Hold the Line gains strength'         },
      { condition: 'Higher safety + mission priority',  effect: 'Reposition remains strongest'         },
      { condition: 'Strong sponsor dependency',         effect: 'Reposition requires slower phase-in'  },
    ],
  },
  leanIn: {
    trace: [
      'Revenue and sponsor continuity weighted highest in board priority profile',
      'Heavy segment drives peak-hour beverage revenue at Kennedy Plaza and RedGuard Stage',
      'Beer garden expansion increases sponsor ROI and evening activation value',
      'Brewery renewal likely under expanded footprint commitment',
      'Safety and mission tradeoffs are acknowledged but outweighed by financial priorities',
    ],
    rejections: [
      { path: 'Reposition',    reason: 'Reduces revenue near-term; sponsor relationship at risk' },
      { path: 'Hold the Line', reason: 'Does not capture full revenue or sponsor expansion opportunity' },
    ],
    ledger: [
      { claim: 'Beverage revenue scales with footprint expansion',    type: 'Case Evidence',       conf: 'High'        },
      { claim: 'Brewery expects co-branded merchandise and hours',    type: 'Case Evidence',       conf: 'High'        },
      { claim: 'Heavy segment increases EMS and operational load',    type: 'Case Evidence',       conf: 'High'        },
      { claim: 'Family attendance declines near high-intensity areas',type: 'Survey-Based',        conf: 'High'        },
      { claim: 'Safety cost increase with expanded Heavy draw',       type: 'Model Assumption',    conf: 'Moderate'    },
      { claim: 'Community trust erosion over 2–3 seasons',           type: 'Directional Estimate',conf: 'Moderate'    },
    ],
    sensitivity: [
      { condition: 'Higher safety or mission priority',  effect: 'Reposition becomes stronger'       },
      { condition: 'Higher family comfort priority',     effect: 'Reposition or Hold gains strength'  },
      { condition: 'Revenue dominates all other factors',effect: 'Lean In remains strongest'          },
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
      { claim: 'Current operational model produces stable attendance',  type: 'Case Evidence',       conf: 'High'     },
      { claim: 'Sponsor renewal possible at flat terms',                type: 'Case Evidence',       conf: 'Moderate' },
      { claim: 'Identity tension remains unresolved at status quo',     type: 'Survey-Based',        conf: 'High'     },
      { claim: 'Volunteer/Wagonmaster support for minimal disruption',  type: 'Case Evidence',       conf: 'High'     },
      { claim: 'Family comfort at risk if Heavy density stays high',    type: 'Model Assumption',    conf: 'Moderate' },
      { claim: 'Sponsor may walk without expanded activation',          type: 'Directional Estimate',conf: 'Moderate' },
    ],
    sensitivity: [
      { condition: 'Higher mission or safety priority',  effect: 'Reposition becomes stronger'   },
      { condition: 'Higher revenue priority',            effect: 'Lean In becomes viable'         },
      { condition: 'Tradition dominates all others',     effect: 'Hold the Line remains strongest'},
    ],
  },
};

const CONF_TAG_COLOR = {
  'Case Evidence':        { bg: 'rgba(0,137,123,0.15)',  color: '#00897B'  },
  'Survey-Based':         { bg: 'rgba(58,143,192,0.15)', color: '#3A8FC0'  },
  'Model Assumption':     { bg: 'rgba(217,107,39,0.15)', color: '#D96B27'  },
  'Directional Estimate': { bg: 'rgba(90,120,144,0.15)', color: '#5A7890'  },
};

function EvidenceModal({ rec, onClose }) {
  const data  = EVIDENCE_DATA[rec.path] ?? EVIDENCE_DATA.reposition;
  const color = { leanIn: '#D63B25', holdLine: '#D96B27', reposition: '#00897B' }[rec.path] ?? '#00897B';
  const conf  = confidenceLabel(rec.confidence);

  return (
    <div className="evidence-overlay" onClick={onClose}>
      <div className="evidence-modal" onClick={e => e.stopPropagation()}>
        <div className="evidence-modal-header" style={{ borderBottomColor: color }}>
          <div>
            <div className="evidence-modal-label">Evidence &amp; Confidence Panel</div>
            <div className="evidence-modal-title" style={{ color }}>
              {rec.path === 'reposition' ? 'Reposition through Lite-Segment Optimization'
                : rec.path === 'leanIn' ? 'Lean In' : 'Hold the Line'}
            </div>
            <div className="evidence-modal-conf">
              Confidence: <strong style={{ color }}>{conf}</strong>
              <span className="evidence-modal-conf-note"> · Directional model based on survey patterns, case evidence, and scenario assumptions</span>
            </div>
          </div>
          <button className="evidence-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="evidence-modal-body">
          {/* Section A: Recommendation Trace */}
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

          {/* Section B: Why Other Paths Were Not Selected */}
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

          {/* Section C: Evidence Ledger */}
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
                      <span className="evidence-type-tag" style={{ background: tc.bg, color: tc.color }}>
                        {item.type}
                      </span>
                    </span>
                    <span className="evidence-conf-label"
                          style={{ color: item.conf === 'High' ? '#00897B' : item.conf === 'Moderate' ? '#D96B27' : '#5A7890' }}>
                      {item.conf}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section D: Sensitivity Check */}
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

/* ─── Live model reading constants ───────────────────────────────────────── */
const PRIORITY_LABELS = {
  revenue:'Revenue', safety:'Safety', experience:'Shared Exp.',
  tradition:'Tradition', mission:'Mission', sponsorDepend:'Sponsor Div.', familyComfort:'Family',
};
const PATH_COLOR = { leanIn:'#D63B25', holdLine:'#D96B27', reposition:'#00897B' };
const PATH_LABEL = { leanIn:'Lean In', holdLine:'Hold the Line', reposition:'Reposition — Lite Strategy' };
const IDENTITY_POS  = { leanIn:0.84, holdLine:0.50, reposition:0.14 };

/* ─── Grouped overlay modes (4 board-friendly views) ────────────────────── */
const OVERLAY_GROUPS = [
  { key: 'crowd',   label: 'Crowd Flow',       desc: 'Agent movement and zone density' },
  { key: 'safety',  label: 'Family + Safety',  desc: 'Family comfort and safety risk' },
  { key: 'revenue', label: 'Revenue + Vendor', desc: 'Revenue zones and vendor traffic' },
  { key: 'sponsor', label: 'Sponsor + Identity', desc: 'Sponsor visibility and mission alignment' },
];

function formatTime(h) {
  const hh = Math.floor(h); const mm = Math.round((h-hh)*60);
  const ap = hh >= 12 ? 'PM' : 'AM'; const d = hh>12?hh-12:hh===0?12:hh;
  return `${d}:${String(mm).padStart(2,'0')} ${ap}`;
}

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function SimulationScreen({ sim, setSim, strategyKey, controls, weights, onBack, onViewResults }) {
  const [isPlaying,      setIsPlaying]      = useState(false);
  const [overlayMode,    setOverlayMode]    = useState('crowd');
  const [viewMode,       setViewMode]       = useState('sim');   // 'sim' | 'before' | 'change'
  const [mapImageLoaded, setMapImageLoaded] = useState(false);
  const [hoveredZoneId,  setHoveredZoneId]  = useState(null);
  const [showEvidence,   setShowEvidence]   = useState(false);
  const [assistantOpen,  setAssistantOpen]  = useState(false);
  const [daypart,        setDaypart]        = useState('fullDay');

  const isPlayingRef = useRef(false);
  const rafRef       = useRef(null);
  const lastTickRef  = useRef(0);

  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);

  useEffect(() => {
    const loop = (ts) => {
      if (isPlayingRef.current && ts - lastTickRef.current >= TICK_MS) {
        setSim(prev => prev ? runSimulationTick(prev) : prev);
        lastTickRef.current = ts;
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [setSim]);

  const { metrics: simMetrics } = sim ?? {};
  const rec = useMemo(
    () => computeRecommendation({ weights, controls, metrics: simMetrics, daypart }),
    [weights, controls, simMetrics, daypart]
  );

  const topPriorityKey = useMemo(
    () => Object.entries(weights).sort((a,b) => b[1]-a[1])[0][0],
    [weights]
  );

  const handleViewResults = useCallback(() => {
    setIsPlaying(false);
    onViewResults(rec);
  }, [rec, onViewResults]);

  const hoveredZone = useMemo(
    () => hoveredZoneId ? zoneList.find(z => z.id === hoveredZoneId) : null,
    [hoveredZoneId]
  );

  if (!sim) return null;
  const { metrics, agents, currentTime } = sim;
  const occupancy   = metrics?.occupancy ?? {};
  const idPos       = IDENTITY_POS[strategyKey] ?? 0.5;
  const idColor     = idPos < 0.35 ? '#00897B' : idPos > 0.65 ? '#D63B25' : '#D96B27';
  const idLabel     = idPos < 0.35 ? 'Community-first' : idPos > 0.65 ? 'Beverage-leaning' : 'Balanced';
  const safetyInfo  = safetyStrainLabel(metrics?.safetyScore ?? 70);
  const confLabel   = confidenceLabel(rec.confidenceScore ?? rec.confidence ?? 72);
  const topRec      = rec.rankedStrategies?.[0];
  const recColor    = topRec?.color ?? getStrategyColor(rec.path);

  const assistantCtx = {
    rec,
    metrics,
    daypart,
    scenario: strategyKey,
    weights,
  };

  return (
    <div className={`sim-screen${assistantOpen ? ' sim-screen--assistant-open' : ''}`}>
      {showEvidence && <EvidenceModal rec={rec} onClose={() => setShowEvidence(false)} />}
      <StrategyAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        liveContext={assistantCtx}
      />

      {/* ── Header ── */}
      <div className="sim-header">
        <RiverfestLogo size={26} variant="wordmark" maxWidth="160px" />

        {/* Grouped overlay chips */}
        <div className="sim-chips">
          {OVERLAY_GROUPS.map(g => (
            <button key={g.key}
              className={`sim-chip${overlayMode === g.key ? ' sim-chip--active' : ''}`}
              title={g.desc}
              onClick={() => setOverlayMode(g.key)}>
              {g.label}
            </button>
          ))}
        </div>

        {/* View-mode toggle + Daypart + Play + Time + Assistant */}
        <div className="sim-controls">
          <div className="sim-view-toggle">
            {[
              { key: 'before', label: 'Status Quo' },
              { key: 'sim',    label: 'Scenario' },
              { key: 'change', label: 'Changes' },
            ].map(v => (
              <button key={v.key}
                className={`sim-view-btn${viewMode === v.key ? ' sim-view-btn--active' : ''}`}
                onClick={() => setViewMode(v.key)}>
                {v.label}
              </button>
            ))}
          </div>

          {/* Daypart selector */}
          <select
            className="sim-daypart-select"
            value={daypart}
            onChange={e => setDaypart(e.target.value)}
            title="Daypart adjusts priority weights in the recommendation engine"
          >
            <option value="daytime">Daytime</option>
            <option value="fullDay">Full Day</option>
            <option value="evening">Evening</option>
          </select>

          <button
            className={`sim-btn sim-btn--play${isPlaying ? ' playing' : ''}`}
            onClick={() => setIsPlaying(p => !p)}>
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <span className="sim-clock">{formatTime(currentTime)}</span>

          {/* Strategy Assistant toggle */}
          <button
            className={`sim-btn sim-btn--assistant${assistantOpen ? ' active' : ''}`}
            onClick={() => setAssistantOpen(o => !o)}
            title="Strategy Assistant"
          >
            Ask
          </button>
        </div>
      </div>

      {/* ── Main area: Map + Panel ── */}
      <div className="sim-main">
        {/* Map */}
        <div className="sim-map-area">
          {viewMode === 'before' ? (
            <div className="sim-map-inner" style={{ position:'relative', flex:1 }}>
              <img src="/riverfest-map.jpg" alt=""
                   style={{ position:'absolute', inset:0, width:'100%', height:'100%',
                            objectFit:'cover', objectPosition:'30% 65%',
                            display: mapImageLoaded ? 'block' : 'none' }}
                   onLoad={() => setMapImageLoaded(true)}
                   onError={() => setMapImageLoaded(false)} />
              <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"
                   style={{ position:'absolute', inset:0, width:'100%', height:'100%' }}>
                {!mapImageLoaded && <rect x={0} y={0} width={1000} height={600} fill="#081421" />}
                <Terrain visible={!mapImageLoaded} />
                {/* Status quo: show zones with no agents, no scenario overlay */}
                <ZoneLayer occupancy={{}} overlayMode="crowd" mapImageLoaded={mapImageLoaded}
                           hoveredZoneId={hoveredZoneId} onHover={setHoveredZoneId} />
                <MapLegend />
                {hoveredZone && <ZoneTooltip zone={hoveredZone} />}
              </svg>
              <div className="sim-view-badge" style={{ background:'#1A2E45' }}>Status Quo — Hold the Line Baseline</div>
            </div>
          ) : viewMode === 'change' ? (
            <div className="sim-map-inner" style={{ position:'relative', flex:1 }}>
              <img src="/riverfest-map.jpg" alt=""
                   style={{ position:'absolute', inset:0, width:'100%', height:'100%',
                            objectFit:'cover', objectPosition:'30% 65%',
                            display: mapImageLoaded ? 'block' : 'none' }}
                   onLoad={() => setMapImageLoaded(true)}
                   onError={() => setMapImageLoaded(false)} />
              <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"
                   style={{ position:'absolute', inset:0, width:'100%', height:'100%' }}>
                {!mapImageLoaded && <rect x={0} y={0} width={1000} height={600} fill="#081421" />}
                <Terrain visible={!mapImageLoaded} />
                <ZoneLayer occupancy={occupancy} overlayMode={overlayMode} mapImageLoaded={mapImageLoaded}
                           hoveredZoneId={hoveredZoneId} onHover={setHoveredZoneId} />
                <ChangeCallouts strategyKey={strategyKey} />
                <MapLegend />
                {hoveredZone && <ZoneTooltip zone={hoveredZone} />}
              </svg>
              <div className="sim-view-badge" style={{ background: PATH_COLOR[strategyKey] }}>
                Change View — {PATH_LABEL[strategyKey]} vs Status Quo
              </div>
            </div>
          ) : (
            <div className="sim-map-inner" style={{ position:'relative', flex:1 }}>
              <img src="/riverfest-map.jpg" alt=""
                   style={{ position:'absolute', inset:0, width:'100%', height:'100%',
                            objectFit:'cover', objectPosition:'30% 65%',
                            display: mapImageLoaded ? 'block' : 'none' }}
                   onLoad={() => setMapImageLoaded(true)}
                   onError={() => setMapImageLoaded(false)} />
              <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"
                   style={{ position:'absolute', inset:0, width:'100%', height:'100%' }}>
                {!mapImageLoaded && <rect x={0} y={0} width={1000} height={600} fill="#081421" />}
                <Terrain visible={!mapImageLoaded} />
                <ZoneLayer occupancy={occupancy} overlayMode={overlayMode} mapImageLoaded={mapImageLoaded}
                           hoveredZoneId={hoveredZoneId} onHover={setHoveredZoneId} />
                <AgentLayer agents={agents} />
                <MapLegend />
                {hoveredZone && <ZoneTooltip zone={hoveredZone} />}
              </svg>
            </div>
          )}
        </div>

        {/* ── Side Panel ── */}
        <div className="sim-panel">
          <div className="sim-panel-title">Live Model Reading</div>

          <div className="sim-panel-section">
            <div className="sim-panel-label">Active Strategy</div>
            <div className="sim-strategy-badge"
                 style={{ background:`${PATH_COLOR[strategyKey]}18`,
                          borderColor: PATH_COLOR[strategyKey],
                          color: PATH_COLOR[strategyKey] }}>
              {PATH_LABEL[strategyKey] ?? strategyKey}
            </div>
          </div>

          <div className="sim-panel-section">
            <div className="sim-panel-label">Top Board Priority</div>
            <div className="sim-panel-value">{PRIORITY_LABELS[topPriorityKey] ?? topPriorityKey}</div>
          </div>

          <div className="sim-panel-section">
            <div className="sim-panel-label">Identity Signal</div>
            <div className="sim-identity-bar">
              <div className="sim-id-track">
                <div className="sim-id-fill"
                     style={{ width:`${idPos*100}%`,
                              background:`linear-gradient(to right,#00897B,${idColor})` }} />
                <div className="sim-id-marker" style={{ left:`${idPos*100}%`, background:idColor }} />
              </div>
              <div className="sim-id-labels">
                <span>Community</span>
                <span style={{ color:idColor, fontWeight:700 }}>{idLabel}</span>
                <span>Beverage</span>
              </div>
            </div>
          </div>

          <div className="sim-panel-section">
            <div className="sim-panel-label">Safety / Operational Strain</div>
            <div className="sim-safety-label" style={{ color: safetyInfo.color }}>
              <span className="sim-safety-dot" style={{ background: safetyInfo.color }} />
              {safetyInfo.label}
            </div>
          </div>

          <div className="sim-panel-section">
            <div className="sim-panel-label">Key Metrics</div>
            {[
              { label:'Revenue Index', val: metrics?.revenueIndex,   color:'#E8B840' },
              { label:'Shared Exp.',   val: metrics?.communityScore,  color:'#3A8FC0' },
              { label:'Family',        val: metrics?.familyComfort,   color:'#3A8FC0' },
              { label:'Safety',        val: metrics?.safetyScore,     color:'#00897B' },
            ].map(({ label, val, color }) => (
              <div key={label} className="sim-kpi-row">
                <span className="sim-kpi-label">{label}</span>
                <div className="sim-kpi-track">
                  <div className="sim-kpi-fill" style={{ width:`${Math.round(val ?? 0)}%`, background:color }} />
                </div>
                <span className="sim-kpi-val" style={{ color }}>{Math.round(val ?? 0)}</span>
              </div>
            ))}
          </div>

          <div className="sim-panel-section sim-panel-section--rec">
            <div className="sim-panel-label">Recommendation</div>
            <div className="sim-rec-path"
                 style={{ borderColor: recColor, color: recColor }}>
              {topRec?.label ?? getStrategyLabel(rec.path)}
            </div>

            {/* Ranked strategy list */}
            {rec.rankedStrategies?.map((s, i) => (
              <div key={s.key} className="sim-ranked-row">
                <span className="sim-ranked-num"
                      style={{ color: i === 0 ? s.color : '#6b7d94' }}>
                  {i + 1}
                </span>
                <span className="sim-ranked-label"
                      style={{ color: i === 0 ? s.color : '#8a9db5', fontWeight: i === 0 ? 700 : 500 }}>
                  {s.label}
                </span>
                <div className="sim-ranked-bar-wrap">
                  <div className="sim-ranked-bar"
                       style={{ width: `${s.score}%`, background: i === 0 ? s.color : '#3a506a' }} />
                </div>
                <span className="sim-ranked-score"
                      style={{ color: i === 0 ? s.color : '#6b7d94' }}>
                  {s.score}
                </span>
              </div>
            ))}

            <div className="sim-confidence-block">
              <span className="sim-conf-label">Confidence</span>
              <span className="sim-conf-value" style={{ color: recColor }}>{confLabel}</span>
              <span className="sim-conf-sep">·</span>
              <span className="sim-conf-label">Stability</span>
              <span className="sim-conf-value" style={{ color: recColor }}>
                {rec.stability ?? '—'}
              </span>
            </div>
            <div className="sim-conf-note">
              {rec.daypart && rec.daypart !== 'fullDay' && (
                <span className="sim-daypart-note">
                  {rec.daypart === 'daytime' ? '☀ Daytime' : '🌙 Evening'} weights active ·{' '}
                </span>
              )}
              Directional model — not a forecast
            </div>
            <button className="sim-evidence-btn" onClick={() => setShowEvidence(true)}>
              View Evidence →
            </button>
            <button className="sim-evidence-btn sim-assistant-btn"
                    onClick={() => setAssistantOpen(true)}
                    style={{ marginTop: 4 }}>
              Ask Strategy Assistant →
            </button>
          </div>

          <div className="sim-agents-note">
            {agents.length} simulated attendees · {Math.round(agents.length * 84).toLocaleString()} represented
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="sim-bottom">
        <button className="btn-outline" onClick={onBack}>← Back to Strategy</button>
        <div className="sim-bottom-note">
          Best-fit recommendation computed from board priorities, scenario variables, and segment behavior.
        </div>
        <button className="btn-primary btn-lg" onClick={handleViewResults}>
          View Recommendation →
        </button>
      </div>
    </div>
  );
}
