import {
  dataValidationFramework,
  confidenceColors,
  confidenceLabels,
  getConfidenceSummary,
  CONFIDENCE,
} from '@model/data/dataValidation.js';

// Show only the most important rows in the compact panel view
const COMPACT_ROWS = [
  'Attendance Scale',
  'Segment Behavior',
  'Segment Mix (shares)',
  'Safety & Incidents',
  'Festival Layout & Capacities',
  'Weather',
];

export default function DataValidationCard() {
  const summary = getConfidenceSummary();
  const compactRows = dataValidationFramework.filter(r => COMPACT_ROWS.includes(r.modelArea));

  return (
    <div className="validation-card">
      {/* Confidence level badges */}
      <div className="validation-summary">
        {Object.entries(CONFIDENCE).map(([, level]) => (
          <span
            key={level}
            className="conf-badge"
            style={{ color: confidenceColors[level], borderColor: confidenceColors[level] + '55' }}
          >
            {summary[level]} {confidenceLabels[level]}
          </span>
        ))}
      </div>

      {/* Compact table */}
      <div className="validation-table">
        {compactRows.map(row => (
          <div className="vt-row" key={row.modelArea}>
            <div
              className="vt-badge"
              style={{ background: confidenceColors[row.confidenceLevel] }}
              title={confidenceLabels[row.confidenceLevel]}
            />
            <span className="vt-area">{row.modelArea}</span>
            <span className="vt-source">{row.currentSource}</span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: 8.5, color: 'var(--text-faint)', marginTop: 6, fontStyle: 'italic', lineHeight: 1.4 }}>
        Replace proxies with actual WFI gate, vendor, beverage, EMS, and survey data as available.
      </div>
    </div>
  );
}
