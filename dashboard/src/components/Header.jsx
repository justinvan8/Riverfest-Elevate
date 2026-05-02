import { Play, Pause, RotateCcw, Camera, Waves } from 'lucide-react';
import { scenarioOrder } from '@model/data/scenarios.js';

const SCENARIO_LABELS = {
  leanIn:     'Lean In',
  holdLine:   'Hold the Line',
  reposition: 'Reposition',
};

export default function Header({
  scenarioKey, scenario, isPlaying, timeDisplay,
  onScenarioChange, onTogglePlay, onReset, onExport,
}) {
  return (
    <header className="header">
      {/* Brand */}
      <div className="header-brand">
        <h1>
          <Waves size={13} style={{ display: 'inline', marginRight: 5, color: 'var(--river-light)', verticalAlign: 'middle' }} />
          Riverfest Strategic Simulation
        </h1>
        <p>Directional model · beverage footprint · attendee experience · revenue · operational strain</p>
      </div>

      <div className="header-divider" />

      {/* Scenario selector */}
      <div className="scenario-selector">
        {scenarioOrder.map((key) => (
          <button
            key={key}
            className={`btn-scenario${scenarioKey === key ? ` active-${key}` : ''}`}
            onClick={() => onScenarioChange(key)}
            title={key === scenarioKey ? scenario.tradeoffSummary : ''}
          >
            {SCENARIO_LABELS[key]}
          </button>
        ))}
      </div>

      <div className="header-divider" />

      {/* Playback controls */}
      <div className="sim-controls">
        <button
          className={`btn btn-play${isPlaying ? ' playing' : ''}`}
          onClick={onTogglePlay}
          title={isPlaying ? 'Pause simulation' : 'Play simulation'}
        >
          {isPlaying
            ? <><Pause size={13} className="btn-icon" /> Pause</>
            : <><Play  size={13} className="btn-icon" /> Play</>
          }
        </button>
        <button className="btn" onClick={onReset} title="Reset simulation to initial state">
          <RotateCcw size={13} className="btn-icon" /> Reset
        </button>
        <button className="btn" onClick={onExport} title="Export snapshot image">
          <Camera size={13} className="btn-icon" /> Export
        </button>
      </div>

      <div className="header-spacer" />

      {/* Clock */}
      <div className="sim-time">
        <span className="sim-time-label">Sim Time</span>
        <span className="sim-time-value">{timeDisplay}</span>
      </div>
    </header>
  );
}
