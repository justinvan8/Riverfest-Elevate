import { Play, Pause, RotateCcw, Camera } from 'lucide-react';
import KpiCard from './KpiCard.jsx';

const SCENARIO_LABELS = {
  leanIn:     'Lean In',
  holdLine:   'Hold the Line',
  reposition: 'Reposition',
};

const DAYPART_OPTIONS = [
  { key: 'daytime', label: 'Daytime' },
  { key: 'evening', label: 'Evening' },
  { key: 'fullday', label: 'Full Day'},
];

// Subtitle texts shown under each KPI value — scenario-dependent
function kpiSubtitle(key, scenarioKey) {
  const subs = {
    leanIn:     { revenue: '▲ highest',    experience: '▼ mixed', family: '▼ lower', safety: '▼ elevated risk', sponsor: '▲ high',   fit: 'moderate' },
    holdLine:   { revenue: '— stable',     experience: '— moderate', family: '— moderate', safety: '— moderate', sponsor: '— stable', fit: 'moderate' },
    reposition: { revenue: '▼ short-term', experience: '▲ highest', family: '▲ highest', safety: '▲ best',  sponsor: '— transition', fit: '▲ strongest' },
  };
  return subs[scenarioKey]?.[key] ?? '';
}

export default function HeaderKpiRibbon({
  scenarioKey, isPlaying, timeDisplay, daypart,
  metrics, scenario,
  onScenarioChange, onTogglePlay, onReset, onExport, onDaypartChange,
}) {
  const m = metrics ?? {};
  const strategicFit = scenario ? Math.round(scenario.strategicFitScore * 100) : 0;

  return (
    <header className="hdr">
      {/* ── Top bar ─────────────────────────────────────────── */}
      <div className="hdr-top">
        {/* Logo / Wordmark */}
        <div className="hdr-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {/* River-mark: simple SVG wave */}
            <svg width="28" height="22" viewBox="0 0 28 22" fill="none" style={{ flexShrink: 0 }}>
              <path d="M2 14 Q7 8, 14 11 Q21 14, 26 8" stroke="#FFB300" strokeWidth="2.5" strokeLinecap="round" fill="none"/>
              <path d="M2 19 Q7 13, 14 16 Q21 19, 26 13" stroke="#00897B" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.75"/>
              <path d="M4 5 L24 5" stroke="#42A5F5" strokeWidth="1.5" strokeLinecap="round" opacity="0.5"/>
            </svg>
            <div>
              <div className="hdr-wordmark">
                <span className="hdr-wordmark-accent">RIVERFEST</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 400, fontSize: 13 }}> Strategic Decision Simulator</span>
              </div>
              <div className="hdr-tagline">Wichita · 2026 · Directional scenario model for beverage footprint, experience, and community alignment</div>
            </div>
          </div>
        </div>

        <div className="hdr-divider" />

        {/* Scenario selector */}
        <div className="scenario-selector">
          {['leanIn', 'holdLine', 'reposition'].map(key => (
            <button
              key={key}
              className={`btn-scenario${scenarioKey === key ? ` sc-${key}` : ''}`}
              onClick={() => onScenarioChange(key)}
            >
              {SCENARIO_LABELS[key]}
            </button>
          ))}
        </div>

        <div className="hdr-divider" />

        {/* Daypart toggle */}
        <div className="daypart-selector">
          {DAYPART_OPTIONS.map(o => (
            <button
              key={o.key}
              className={`btn-daypart${daypart === o.key ? ' active' : ''}`}
              onClick={() => onDaypartChange(o.key)}
            >
              {o.label}
            </button>
          ))}
        </div>

        <div className="hdr-divider" />

        {/* Sim controls */}
        <div className="sim-controls">
          <button
            className={`btn btn-play${isPlaying ? ' playing' : ''}`}
            onClick={onTogglePlay}
          >
            {isPlaying ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Play</>}
          </button>
          <button className="btn" onClick={onReset}><RotateCcw size={12} /> Reset</button>
          <button className="btn" onClick={onExport}><Camera size={12} /> Export</button>
        </div>

        <div className="hdr-spacer" />

        {/* Clock */}
        <div className="sim-clock">
          <span className="sim-clock-label">Sim Time</span>
          <span className="sim-clock-time">{timeDisplay}</span>
        </div>
      </div>

      {/* ── KPI Ribbon ──────────────────────────────────────── */}
      <div className="kpi-ribbon">
        <KpiCard
          label="Revenue Impact"
          value={m.revenueIndex}
          color="var(--kpi-revenue)"
          subtitle={kpiSubtitle('revenue', scenarioKey)}
        />
        <KpiCard
          label="Experience Score"
          value={m.communityScore}
          color="var(--kpi-experience)"
          subtitle={kpiSubtitle('experience', scenarioKey)}
        />
        <KpiCard
          label="Family Comfort"
          value={m.familyComfort}
          color="var(--kpi-family)"
          subtitle={kpiSubtitle('family', scenarioKey)}
        />
        <KpiCard
          label="Safety / Risk"
          value={m.safetyScore}
          color="var(--kpi-safety)"
          subtitle={kpiSubtitle('safety', scenarioKey)}
        />
        <KpiCard
          label="Sponsor Value"
          value={m.sponsorHealth}
          color="var(--kpi-sponsor)"
          subtitle={kpiSubtitle('sponsor', scenarioKey)}
        />
        <KpiCard
          label="Strategic Fit"
          value={strategicFit}
          color="var(--kpi-fit)"
          subtitle={kpiSubtitle('fit', scenarioKey)}
        />
        <KpiCard
          isRecommendation
          isActive={scenarioKey === 'reposition'}
        />
      </div>
    </header>
  );
}
