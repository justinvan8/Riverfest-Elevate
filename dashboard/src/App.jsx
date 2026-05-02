import { useState } from 'react';
import LandingScreen    from './screens/LandingScreen.jsx';
import SurveyScreen     from './screens/SurveyScreen.jsx';
import StrategyScreen   from './screens/StrategyScreen.jsx';
import SimulationScreen from './screens/SimulationScreen.jsx';
import ResultsScreen    from './screens/ResultsScreen.jsx';

/* ─── Default state ──────────────────────────────────────────────────────── */
const DEFAULT_WEIGHTS = {
  revenue:       0.65,
  safety:        0.70,
  experience:    0.75,
  tradition:     0.55,
  mission:       0.80,
  sponsorDepend: 0.60,
  familyComfort: 0.70,
};

const DEFAULT_CONTROLS = {
  dayBeveragePresence:       0.30,
  eveBeveragePresence:       0.65,
  beverageFootprint:         0.35,
  serviceHours:              0.60,
  nonAlcPresence:            0.70,
  familyAttractionsEmphasis: 0.80,
  musicEmphasis:             0.65,
  vendorFoodEmphasis:        0.75,
  carnivalRidesEmphasis:     0.70,
  securityStaffing:          0.70,
  familyZoneProtection:      0.75,
  sponsorDiversification:    0.65,
};

/* ─── App ────────────────────────────────────────────────────────────────── */
export default function App() {
  const [screen,         setScreen]         = useState(1);
  const [weights,        setWeights]        = useState(DEFAULT_WEIGHTS);
  const [strategyKey,    setStrategyKey]    = useState('reposition');
  const [controls,       setControls]       = useState(DEFAULT_CONTROLS);
  const [sim,            setSim]            = useState(null);
  const [recommendation, setRecommendation] = useState(null);

  const handleRestart = () => {
    setScreen(1);
    setWeights(DEFAULT_WEIGHTS);
    setStrategyKey('reposition');
    setControls(DEFAULT_CONTROLS);
    setSim(null);
    setRecommendation(null);
  };

  return (
    <div className="app-shell">
      {screen === 1 && (
        <LandingScreen onProceed={() => setScreen(2)} />
      )}

      {screen === 2 && (
        <SurveyScreen
          weights={weights}
          onWeightsChange={setWeights}
          onBack={() => setScreen(1)}
          onContinue={() => setScreen(3)}
        />
      )}

      {screen === 3 && (
        <StrategyScreen
          strategyKey={strategyKey}
          controls={controls}
          onStrategyChange={setStrategyKey}
          onControlsChange={setControls}
          onBack={() => setScreen(2)}
          onRunModel={(simState) => {
            setSim(simState);
            setScreen(4);
          }}
        />
      )}

      {screen === 4 && sim && (
        <SimulationScreen
          sim={sim}
          setSim={setSim}
          strategyKey={strategyKey}
          controls={controls}
          weights={weights}
          onBack={() => setScreen(3)}
          onViewResults={(rec) => {
            setRecommendation(rec);
            setScreen(5);
          }}
        />
      )}

      {screen === 5 && (
        <ResultsScreen
          recommendation={recommendation}
          weights={weights}
          strategyKey={strategyKey}
          controls={controls}
          onBackToSim={() => setScreen(4)}
          onAdjustWeights={() => setScreen(2)}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
