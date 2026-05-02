import { useState, useCallback } from 'react';
import RiverfestLogo from '../components/RiverfestLogo.jsx';
import { initializeSimulation } from '@model/simulation/engine.js';
import { scenarios } from '@model/data/scenarios.js';

/* ─── Preset definitions ─────────────────────────────────────────────────── */
const PRESETS = {
  leanIn: {
    label:       'Lean In',
    tagline:     'Expand beverage footprint, extend activation, and emphasize music-and-beverage identity.',
    color:       '#D63B25',
    bg:          'rgba(214,59,37,0.08)',
    border:      '#D63B25',
    defaults: {
      dayBeveragePresence:      0.65,
      eveBeveragePresence:      0.95,
      beverageFootprint:        0.85,
      serviceHours:             0.90,
      nonAlcPresence:           0.30,
      familyAttractionsEmphasis:0.30,
      musicEmphasis:            0.90,
      vendorFoodEmphasis:       0.60,
      carnivalRidesEmphasis:    0.40,
      securityStaffing:         0.50,
      familyZoneProtection:     0.35,
      sponsorDiversification:   0.20,
    },
  },
  holdLine: {
    label:       'Hold the Line',
    tagline:     'Maintain current footprint and improve operational quality without major identity shift.',
    color:       '#D96B27',
    bg:          'rgba(217,107,39,0.08)',
    border:      '#D96B27',
    defaults: {
      dayBeveragePresence:      0.50,
      eveBeveragePresence:      0.75,
      beverageFootprint:        0.55,
      serviceHours:             0.75,
      nonAlcPresence:           0.50,
      familyAttractionsEmphasis:0.55,
      musicEmphasis:            0.65,
      vendorFoodEmphasis:       0.70,
      carnivalRidesEmphasis:    0.60,
      securityStaffing:         0.60,
      familyZoneProtection:     0.55,
      sponsorDiversification:   0.40,
    },
  },
  reposition: {
    label:       'Reposition',
    tagline:     'Treat beverage as a feature, not a pillar, while strengthening community-centered identity.',
    color:       '#00897B',
    bg:          'rgba(0,137,123,0.08)',
    border:      '#00897B',
    defaults: {
      dayBeveragePresence:      0.30,
      eveBeveragePresence:      0.65,
      beverageFootprint:        0.35,
      serviceHours:             0.60,
      nonAlcPresence:           0.75,
      familyAttractionsEmphasis:0.80,
      musicEmphasis:            0.65,
      vendorFoodEmphasis:       0.75,
      carnivalRidesEmphasis:    0.70,
      securityStaffing:         0.70,
      familyZoneProtection:     0.75,
      sponsorDiversification:   0.65,
    },
  },
};

const STEPS = [
  { id: 'preset',    label: 'Strategy Preset'   },
  { id: 'daypart',   label: 'Daypart Strategy'  },
  { id: 'beverage',  label: 'Beverage Strategy' },
  { id: 'program',   label: 'Programming Mix'   },
  { id: 'ops',       label: 'Operations & Safety'},
  { id: 'sponsor',   label: 'Sponsor Strategy'  },
  { id: 'review',    label: 'Review Inputs'     },
];

const AGENT_COUNT = 250;

/* ─── Slider interpretations ─────────────────────────────────────────────── */
const INTERP = {
  dayBeveragePresence: v =>
    v < 0.33 ? 'Minimal daytime alcohol — preserves civic/family atmosphere'
    : v < 0.60 ? 'Moderate daytime presence — mixed-audience environment'
    : 'High daytime beverage — Heavy-segment draw increases early',
  eveBeveragePresence: v =>
    v < 0.45 ? 'Restrained evening service — reduces peak-hour strain'
    : v < 0.72 ? 'Standard evening activation — music + beverage mix'
    : 'Full evening activation — Heavy concentration risk rises',
  beverageFootprint: v =>
    v < 0.33 ? 'Small footprint — alcohol is one feature among many'
    : v < 0.60 ? 'Moderate footprint — current festival balance'
    : 'Large footprint — beverage identity dominates venue layout',
  serviceHours: v =>
    v < 0.40 ? 'Short window — limits late-night Heavy concentration'
    : v < 0.70 ? 'Standard window — matched to current operations'
    : 'Extended window — longer exposure period; EMS strain rises',
  nonAlcPresence: v =>
    v < 0.33 ? 'Limited alternatives — Abstainer/Lite retention at risk'
    : v < 0.65 ? 'Moderate non-alc options — supports mixed audience'
    : 'Strong non-alc presence — Abstainers and families well-served',
  familyAttractionsEmphasis: v =>
    v < 0.33 ? 'Low family programming — Kids Zone traffic declines'
    : v < 0.65 ? 'Moderate family emphasis — balanced across segments'
    : 'High family emphasis — Lite/Abstainer value maximized',
  musicEmphasis: v =>
    v < 0.40 ? 'Low music emphasis — Heavy segment draw decreases'
    : v < 0.72 ? 'Standard music emphasis — mixed concert draw'
    : 'High music emphasis — Heavy concentration near stages rises',
  vendorFoodEmphasis: v =>
    v < 0.40 ? 'Low vendor emphasis — Lite food-spend opportunity missed'
    : v < 0.70 ? 'Moderate vendor mix — current revenue balance'
    : 'Strong vendor emphasis — Lite food/spend value maximized',
  carnivalRidesEmphasis: v =>
    v < 0.40 ? 'Limited rides — Lite ride-ticket opportunity reduced'
    : v < 0.70 ? 'Moderate carnival presence — Lite engagement supported'
    : 'Strong carnival emphasis — Lite segment fully activated',
  securityStaffing: v =>
    v < 0.35 ? 'Below baseline — safety margin reduced at peak hours'
    : v < 0.65 ? 'Standard staffing — baseline safety coverage'
    : 'Elevated security — family comfort improves; incidents drop',
  familyZoneProtection: v =>
    v < 0.35 ? 'Weak zone protection — Heavy drift into family areas'
    : v < 0.65 ? 'Moderate enforcement — some alcohol adjacency persists'
    : 'Strong zone protection — mission alignment high; Abstainers secured',
  sponsorDiversification: v =>
    v < 0.30 ? 'No diversification — single-sponsor dependency maintained'
    : v < 0.55 ? 'Early exploration — dual-track sponsor conversation'
    : 'Active diversification — reduces brewery dependency over 2+ cycles',
};

/* ─── Slider helper ──────────────────────────────────────────────────────── */
function VarSlider({ id, label, desc, value, onChange, color = '#3A8FC0', min = 0, max = 1 }) {
  const pct = ((value - min) / (max - min)) * 100;
  const interp = id && INTERP[id] ? INTERP[id](value) : null;
  return (
    <div className="var-slider">
      <div className="var-slider-header">
        <span className="var-slider-label">{label}</span>
        <span className="var-slider-val" style={{ color }}>{Math.round(value * 100)}%</span>
      </div>
      {desc && <p className="var-slider-desc">{desc}</p>}
      <input
        type="range" min={min} max={max} step={0.01} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ '--fill-pct': `${pct}%`, '--fill-color': color }}
      />
      {interp && <div className="var-slider-interp" style={{ color }}>{interp}</div>}
    </div>
  );
}

/* ─── computeEffectiveScenario (used before running model) ────────────────── */
function computeEffectiveScenario(scenarioKey, controls) {
  const base = scenarios[scenarioKey];
  const blendedBev = controls.dayBeveragePresence * 0.5 + controls.eveBeveragePresence * 0.5;
  const beverageCtrl  = 0.4 + blendedBev          * 1.2;
  const securityBoost = 0.5 + controls.securityStaffing         * 1.0;
  const emsBoost      = 0.5 + controls.familyZoneProtection     * 1.0;
  const familyBoost   = 0.5 + controls.familyAttractionsEmphasis * 1.0;
  const sponsorCtrl   = 0.5 + (1 - controls.sponsorDiversification) * 0.8;
  return {
    ...base,
    beverageFootprintMultiplier: Math.max(0.1, base.beverageFootprintMultiplier * beverageCtrl),
    familyComfortMultiplier:     Math.min(2.0, base.familyComfortMultiplier * familyBoost),
    heavyExposureMultiplier:     Math.max(0.1, base.heavyExposureMultiplier),
    communityMultiplier:         Math.min(1.8, base.communityMultiplier),
    safetyMultiplier:            Math.min(2.0, base.safetyMultiplier * securityBoost * emsBoost),
    congestionMultiplier:        Math.max(0.4, base.congestionMultiplier),
    sponsorDependence:           Math.min(1.0, base.sponsorDependence * sponsorCtrl),
  };
}

/* ─── Review row ─────────────────────────────────────────────────────────── */
function ReviewRow({ label, value, color }) {
  return (
    <div className="review-row">
      <span className="review-label">{label}</span>
      <div className="review-bar-wrap">
        <div className="review-bar-track">
          <div className="review-bar-fill" style={{ width: `${Math.round(value * 100)}%`, background: color }} />
        </div>
        <span className="review-pct">{Math.round(value * 100)}%</span>
      </div>
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function StrategyScreen({ strategyKey, controls, onStrategyChange, onControlsChange, onBack, onRunModel }) {
  const [step, setStep] = useState(0);

  const preset = PRESETS[strategyKey] ?? PRESETS.reposition;
  const set = useCallback((key) => (val) => onControlsChange({ ...controls, [key]: val }), [controls, onControlsChange]);

  const selectPreset = (key) => {
    onStrategyChange(key);
    onControlsChange({ ...controls, ...PRESETS[key].defaults });
    setStep(1);
  };

  const runModel = () => {
    const effective = computeEffectiveScenario(strategyKey, controls);
    const state     = initializeSimulation({ scenarioKey: strategyKey, agentCount: AGENT_COUNT });
    onRunModel({ ...state, effectiveScenario: effective });
  };

  return (
    <div className="strategy-screen">
      {/* Header */}
      <div className="screen-header">
        <RiverfestLogo size={36} variant="wordmark" />
        <div className="screen-progress">
          <ProgressBar step={3} total={5} />
          <span className="screen-step-label">Step 3 of 5 — Strategy & Variables</span>
        </div>
      </div>

      {/* Step tabs */}
      <div className="step-tabs">
        {STEPS.map((s, i) => (
          <div
            key={s.id}
            className={`step-tab${step === i ? ' step-tab--active' : i < step ? ' step-tab--done' : ''}`}
            onClick={() => i <= step && setStep(i)}
            style={step === i ? { borderColor: preset.color, color: preset.color } : {}}
          >
            <span className="step-tab-num">{i + 1}</span>
            <span className="step-tab-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="strategy-body">
        {/* ── STEP 0: Preset ── */}
        {step === 0 && (
          <div className="step-panel">
            <div className="step-title">Choose a Starting Strategy</div>
            <div className="step-subtitle">Select a preset to auto-configure all variables, then customize any slider.</div>
            <div className="preset-cards">
              {Object.entries(PRESETS).map(([key, p]) => (
                <button
                  key={key}
                  className={`preset-card${strategyKey === key ? ' preset-card--active' : ''}`}
                  style={strategyKey === key
                    ? { borderColor: p.color, background: p.bg }
                    : { borderColor: '#d0dde8' }
                  }
                  onClick={() => selectPreset(key)}
                >
                  <div className="preset-card-label" style={strategyKey === key ? { color: p.color } : {}}>
                    {p.label}
                  </div>
                  <div className="preset-card-tagline">{p.tagline}</div>
                  {strategyKey === key && (
                    <div className="preset-card-badge" style={{ background: p.color }}>Selected</div>
                  )}
                </button>
              ))}
            </div>
            <div className="step-footer">
              <button className="btn-outline" onClick={onBack}>← Back</button>
              <button className="btn-primary" style={{ background: preset.color }} onClick={() => setStep(1)}>
                Customize Variables →
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 1: Daypart ── */}
        {step === 1 && (
          <div className="step-panel">
            <div className="step-title">Daypart Strategy</div>
            <div className="step-subtitle">Control when and how much beverage is present throughout the day.</div>
            <div className="step-sliders">
              <VarSlider
                id="dayBeveragePresence"
                label="Daytime Beverage Presence"
                desc="How prominent is alcohol service during family / civic hours (10am–5pm)?"
                value={controls.dayBeveragePresence}
                onChange={set('dayBeveragePresence')}
                color="#D96B27"
              />
              <VarSlider
                id="eveBeveragePresence"
                label="Evening Beverage Activation"
                desc="How prominent is alcohol service during evening / music hours (5pm–close)?"
                value={controls.eveBeveragePresence}
                onChange={set('eveBeveragePresence')}
                color="#D63B25"
              />
            </div>
            <StepFooter step={step} maxStep={5} onBack={() => setStep(0)} onNext={() => setStep(2)} presetColor={preset.color} />
          </div>
        )}

        {/* ── STEP 2: Beverage ── */}
        {step === 2 && (
          <div className="step-panel">
            <div className="step-title">Beverage Strategy</div>
            <div className="step-subtitle">Configure how much physical and operational space beverage takes up.</div>
            <div className="step-sliders">
              <VarSlider id="beverageFootprint" label="Beer Garden Footprint" desc="Percentage of festival grounds allocated to beer gardens." value={controls.beverageFootprint} onChange={set('beverageFootprint')} color="#D63B25" />
              <VarSlider id="serviceHours" label="Alcohol Service Hours" desc="Length of beer garden operating window relative to maximum." value={controls.serviceHours} onChange={set('serviceHours')} color="#D96B27" />
              <VarSlider id="nonAlcPresence" label="Non-Alcoholic Beverage Presence" desc="Emphasis on water stations, lemonade, mocktail options." value={controls.nonAlcPresence} onChange={set('nonAlcPresence')} color="#3A8FC0" />
            </div>
            <StepFooter step={step} maxStep={5} onBack={() => setStep(1)} onNext={() => setStep(3)} presetColor={preset.color} />
          </div>
        )}

        {/* ── STEP 3: Programming ── */}
        {step === 3 && (
          <div className="step-panel">
            <div className="step-title">Programming Mix</div>
            <div className="step-subtitle">Set the relative emphasis for each type of programming.</div>
            <div className="step-sliders">
              <VarSlider id="familyAttractionsEmphasis" label="Family Programming Emphasis" value={controls.familyAttractionsEmphasis} onChange={set('familyAttractionsEmphasis')} color="#3A8FC0" />
              <VarSlider id="musicEmphasis" label="Music Emphasis" value={controls.musicEmphasis} onChange={set('musicEmphasis')} color="#D63B25" />
              <VarSlider id="vendorFoodEmphasis" label="Food & Vendor Emphasis" value={controls.vendorFoodEmphasis} onChange={set('vendorFoodEmphasis')} color="#E8B840" />
              <VarSlider id="carnivalRidesEmphasis" label="Carnival & Rides Emphasis" value={controls.carnivalRidesEmphasis} onChange={set('carnivalRidesEmphasis')} color="#D96B27" />
            </div>
            <StepFooter step={step} maxStep={5} onBack={() => setStep(2)} onNext={() => setStep(4)} presetColor={preset.color} />
          </div>
        )}

        {/* ── STEP 4: Ops & Safety ── */}
        {step === 4 && (
          <div className="step-panel">
            <div className="step-title">Operations & Safety</div>
            <div className="step-subtitle">Set operational resource levels that shape safety and family experience.</div>
            <div className="step-sliders">
              <VarSlider id="securityStaffing" label="Security Presence" desc="Uniformed security staffing relative to peak-load requirement." value={controls.securityStaffing} onChange={set('securityStaffing')} color="#00897B" />
              <VarSlider id="familyZoneProtection" label="Family-Zone Protection" desc="How well-enforced are alcohol-free family zones?" value={controls.familyZoneProtection} onChange={set('familyZoneProtection')} color="#3A8FC0" />
            </div>
            <StepFooter step={step} maxStep={5} onBack={() => setStep(3)} onNext={() => setStep(5)} presetColor={preset.color} />
          </div>
        )}

        {/* ── STEP 5: Sponsor ── */}
        {step === 5 && (
          <div className="step-panel">
            <div className="step-title">Sponsor Strategy</div>
            <div className="step-subtitle">Configure the degree of sponsorship diversification away from beverage.</div>
            <div className="step-sliders">
              <VarSlider
                id="sponsorDiversification"
                label="Sponsor Diversification"
                desc="How actively is Riverfest pursuing non-beverage sponsorship alternatives?"
                value={controls.sponsorDiversification}
                onChange={set('sponsorDiversification')}
                color="#00897B"
              />
            </div>
            <StepFooter step={step} maxStep={5} onBack={() => setStep(4)} onNext={() => setStep(6)} presetColor={preset.color} />
          </div>
        )}

        {/* ── STEP 6: Review ── */}
        {step === 6 && (
          <div className="step-panel step-panel--review">
            <div className="step-title">Review Your Inputs</div>
            <div className="review-grid">
              <div className="review-section">
                <div className="review-section-title">Selected Strategy</div>
                <div className="review-strategy-badge" style={{ background: preset.bg, borderColor: preset.color, color: preset.color }}>
                  {preset.label}
                </div>
                <p className="review-strategy-desc">{preset.tagline}</p>
              </div>

              <div className="review-section">
                <div className="review-section-title">Beverage Configuration</div>
                <ReviewRow label="Daytime Beverage"    value={controls.dayBeveragePresence}  color="#D96B27" />
                <ReviewRow label="Evening Beverage"    value={controls.eveBeveragePresence}  color="#D63B25" />
                <ReviewRow label="Beer Garden Footprint" value={controls.beverageFootprint}  color="#D63B25" />
                <ReviewRow label="Non-Alcoholic Options" value={controls.nonAlcPresence}     color="#3A8FC0" />
              </div>

              <div className="review-section">
                <div className="review-section-title">Programming & Safety</div>
                <ReviewRow label="Family Programming"  value={controls.familyAttractionsEmphasis} color="#3A8FC0" />
                <ReviewRow label="Music Emphasis"      value={controls.musicEmphasis}             color="#D63B25" />
                <ReviewRow label="Security Presence"   value={controls.securityStaffing}          color="#00897B" />
                <ReviewRow label="Family-Zone Protection" value={controls.familyZoneProtection}   color="#3A8FC0" />
                <ReviewRow label="Sponsor Diversification" value={controls.sponsorDiversification} color="#00897B" />
              </div>

              <div className="review-section">
                <div className="review-section-title">Estimated Identity Direction</div>
                <IdentityMeter value={
                  controls.beverageFootprint * 0.5 + controls.eveBeveragePresence * 0.3
                  - controls.familyAttractionsEmphasis * 0.3 - controls.familyZoneProtection * 0.2
                  + 0.35
                } />
              </div>
            </div>

            <div className="step-footer">
              <button className="btn-outline" onClick={() => setStep(5)}>← Back</button>
              <button className="btn-run" onClick={runModel}>
                Run Model →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StepFooter({ step, maxStep, onBack, onNext, presetColor }) {
  return (
    <div className="step-footer">
      <button className="btn-outline" onClick={onBack}>← Back</button>
      <button className="btn-primary" style={{ background: presetColor }} onClick={onNext}>
        {step >= maxStep ? 'Review Inputs →' : 'Next →'}
      </button>
    </div>
  );
}

function ProgressBar({ step, total }) {
  return (
    <div className="progress-bar">
      {Array.from({ length: total }, (_, i) => (
        <div key={i}
          className={`progress-pip${i < step ? ' progress-pip--done' : i === step - 1 ? ' progress-pip--active' : ''}`}
        />
      ))}
    </div>
  );
}

function IdentityMeter({ value }) {
  const clamped = Math.max(0, Math.min(1, value));
  const color = clamped > 0.65 ? '#D63B25' : clamped < 0.35 ? '#00897B' : '#D96B27';
  const label = clamped > 0.65 ? 'Beverage-leaning' : clamped < 0.35 ? 'Community-first' : 'Balanced / mixed';
  return (
    <div className="identity-meter">
      <div className="identity-meter-track">
        <div className="identity-meter-fill" style={{ width: `${clamped * 100}%`, background: `linear-gradient(to right, #00897B, ${color})` }} />
        <div className="identity-meter-marker" style={{ left: `${clamped * 100}%`, background: color }} />
      </div>
      <div className="identity-meter-labels">
        <span>Community-first</span>
        <span style={{ color, fontWeight: 700 }}>{label}</span>
        <span>Beverage-driven</span>
      </div>
    </div>
  );
}


