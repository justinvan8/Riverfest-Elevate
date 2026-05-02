import { useMemo } from 'react';
import RiverfestLogo from '../components/RiverfestLogo.jsx';

const PRIORITY_QUESTIONS = [
  {
    key: 'revenue',
    label: 'Revenue Sustainability',
    question: 'How important is protecting Riverfest\'s long-term financial sustainability?',
    low: 'Sacrifice revenue if needed',
    high: 'Revenue is essential',
  },
  {
    key: 'safety',
    label: 'Safety / Incident Reduction',
    question: 'How important is reducing operational strain and public safety risk?',
    low: 'Accept some risk',
    high: 'Safety is paramount',
  },
  {
    key: 'experience',
    label: 'Shared Experience',
    question: 'How important is preserving Riverfest as a shared community experience?',
    low: 'Niche audiences are fine',
    high: 'Must serve everyone',
  },
  {
    key: 'tradition',
    label: 'Festival Tradition',
    question: 'How important is maintaining the traditions and volunteer culture that shaped Riverfest?',
    low: 'Open to reinvention',
    high: 'Tradition is core',
  },
  {
    key: 'mission',
    label: 'Community Mission Alignment',
    question: 'How important is aligning the festival experience with Riverfest\'s civic/community mission?',
    low: 'Mission can flex',
    high: 'Mission is non-negotiable',
  },
  {
    key: 'sponsorDepend',
    label: 'Reduce Sponsor Dependence',
    question: 'How important is reducing dependence on one beverage-centered sponsorship model?',
    low: 'Current model is fine',
    high: 'Must diversify',
  },
  {
    key: 'familyComfort',
    label: 'Family Comfort',
    question: 'How important is protecting the daytime family experience?',
    low: 'Family is one segment',
    high: 'Family is foundational',
  },
];

const PRIORITY_LABELS = {
  revenue:      'Revenue',
  safety:       'Safety',
  experience:   'Shared Experience',
  tradition:    'Tradition',
  mission:      'Mission Alignment',
  sponsorDepend:'Sponsor Diversity',
  familyComfort:'Family Comfort',
};

function priorityInterpretation(weights) {
  const sorted = Object.entries(weights).sort((a, b) => b[1] - a[1]);
  const top = sorted[0][0];
  const second = sorted[1][0];
  const lowest = sorted[sorted.length - 1][0];

  const phrases = {
    revenue:      'financial sustainability',
    safety:       'safety and risk reduction',
    experience:   'shared community experience',
    tradition:    'tradition and volunteer continuity',
    mission:      'civic mission alignment',
    sponsorDepend:'reducing sponsor dependence',
    familyComfort:'family experience protection',
  };

  return `Current weighting favors ${phrases[top]} and ${phrases[second]} over ${phrases[lowest]}.`;
}

export default function SurveyScreen({ weights, onWeightsChange, onBack, onContinue }) {
  const sorted = useMemo(
    () => Object.entries(weights).sort((a, b) => b[1] - a[1]),
    [weights]
  );
  const topKey    = sorted[0][0];
  const secondKey = sorted[1][0];
  const lowestKey = sorted[sorted.length - 1][0];
  const interp    = priorityInterpretation(weights);

  const setWeight = (key, val) => onWeightsChange({ ...weights, [key]: val });

  return (
    <div className="survey-screen">
      {/* Header */}
      <div className="screen-header">
        <RiverfestLogo size={36} variant="wordmark" />
        <div className="screen-progress">
          <ProgressBar step={2} total={5} />
          <span className="screen-step-label">Step 2 of 5 — Board Priorities</span>
        </div>
      </div>

      <div className="survey-body">
        {/* Left: sliders */}
        <div className="survey-questions">
          <div className="survey-title">Set Board Priorities</div>
          <div className="survey-subtitle">
            Weight what matters most before running the simulation. Drag to reflect your board's priorities.
          </div>

          <div className="survey-sliders">
            {PRIORITY_QUESTIONS.map(q => (
              <div key={q.key} className="priority-slider-row">
                <div className="priority-label-row">
                  <span className="priority-label">{q.label}</span>
                  <span className="priority-pct">{Math.round(weights[q.key] * 100)}%</span>
                </div>
                <p className="priority-question">{q.question}</p>
                <div className="priority-slider-wrap">
                  <span className="priority-end-label">{q.low}</span>
                  <input
                    type="range"
                    min={0} max={1} step={0.01}
                    value={weights[q.key]}
                    onChange={e => setWeight(q.key, parseFloat(e.target.value))}
                    style={{ '--fill-pct': `${weights[q.key] * 100}%`, '--fill-color': '#3A8FC0' }}
                  />
                  <span className="priority-end-label priority-end-label--right">{q.high}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Priority Profile */}
        <div className="survey-profile">
          <div className="profile-card">
            <div className="profile-title">Priority Profile</div>
            <div className="profile-subtitle">Updates as you adjust sliders</div>

            <div className="profile-bars">
              {sorted.map(([key, val], i) => (
                <div key={key} className="profile-bar-row">
                  <span className="profile-bar-label">{PRIORITY_LABELS[key]}</span>
                  <div className="profile-bar-track">
                    <div
                      className="profile-bar-fill"
                      style={{
                        width: `${val * 100}%`,
                        background: i === 0 ? '#3A8FC0' : i === 1 ? '#00897B' : '#CBD5DF',
                      }}
                    />
                  </div>
                  <span className="profile-bar-pct">{Math.round(val * 100)}%</span>
                </div>
              ))}
            </div>

            <div className="profile-summary">
              <div className="profile-summary-row">
                <span className="profile-tag profile-tag--top">Top</span>
                <span>{PRIORITY_LABELS[topKey]}</span>
              </div>
              <div className="profile-summary-row">
                <span className="profile-tag profile-tag--second">2nd</span>
                <span>{PRIORITY_LABELS[secondKey]}</span>
              </div>
              <div className="profile-summary-row">
                <span className="profile-tag profile-tag--low">Lowest</span>
                <span>{PRIORITY_LABELS[lowestKey]}</span>
              </div>
            </div>

            <div className="profile-interp">{interp}</div>
          </div>
        </div>
      </div>

      <div className="screen-footer">
        <button className="btn-outline" onClick={onBack}>← Back</button>
        <button className="btn-primary" onClick={onContinue}>Continue →</button>
      </div>
    </div>
  );
}

function ProgressBar({ step, total }) {
  return (
    <div className="progress-bar">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`progress-pip${i < step ? ' progress-pip--done' : i === step - 1 ? ' progress-pip--active' : ''}`}
        />
      ))}
    </div>
  );
}
