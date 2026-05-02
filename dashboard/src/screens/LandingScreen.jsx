import { useState } from 'react';
import RiverfestLogo from '../components/RiverfestLogo.jsx';

export default function LandingScreen({ onProceed }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="landing">
      {/* Background river pattern */}
      <div className="landing-river-bg" />

      <div className="landing-content">
        {/* Logo */}
        <div className="landing-logo">
          <RiverfestLogo size={110} variant="full" />
        </div>

        {/* Title block */}
        <h1 className="landing-title">Strategic Decision Simulator</h1>
        <p className="landing-subtitle">
          Evaluate beverage strategy and help shape Riverfest's future.
        </p>
        <p className="landing-context">
          A board-facing tool for testing strategic paths, stakeholder priorities,
          and festival identity alignment.
        </p>

        {/* Strategic question */}
        <div className="landing-question">
          <div className="landing-question-label">The Strategic Question</div>
          <div className="landing-question-text">
            Is Riverfest a community celebration that features beer — or has it drifted
            into a music-and-beverage festival that happens to include community?
          </div>
        </div>

        {/* CTA */}
        <button className="btn-primary-lg" onClick={() => setShowModal(true)}>
          Begin Decision Simulation
        </button>

        {/* Step hints */}
        <div className="landing-steps">
          {['Set Board Priorities', 'Choose Strategy', 'Run Simulation', 'View Recommendation'].map((s, i) => (
            <div key={i} className="landing-step">
              <div className="landing-step-num">{i + 1}</div>
              <div className="landing-step-label">{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Confirm modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Before You Begin</div>
            <p className="modal-body">
              Results are <strong>directional</strong> and intended to support board
              discussion. The model uses stakeholder priorities, survey-based segment
              patterns, and scenario assumptions to recommend a strategic path.
              It does not replace professional market research or WFI operational data.
            </p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={() => { setShowModal(false); onProceed(); }}>
                Proceed
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
