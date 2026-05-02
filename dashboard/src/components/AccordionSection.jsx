import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * AccordionSection — collapsible panel used inside DecisionInputsPanel.
 *
 * Props:
 *   title        — section title string
 *   defaultOpen  — whether to render open on mount
 *   accent       — CSS color for left-border accent (optional)
 *   children     — section content
 */
export default function AccordionSection({ title, defaultOpen = false, accent, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`accordion${open ? ' accordion--open' : ''}`}>
      <button
        className="accordion-trigger"
        onClick={() => setOpen(o => !o)}
        style={accent ? { borderLeft: `3px solid ${accent}` } : {}}
      >
        <span className="accordion-title">{title}</span>
        <ChevronDown
          size={13}
          className="accordion-chevron"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>
      {open && <div className="accordion-content">{children}</div>}
    </div>
  );
}

/**
 * ControlSlider — labeled range input used inside accordion sections.
 */
export function ControlSlider({
  label, value, onChange, min = 0, max = 1, step = 0.05,
  color = 'var(--rf-gold)', formatValue,
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const display = formatValue ? formatValue(value) : `${Math.round(pct)}%`;

  return (
    <div className="ctrl-slider">
      <div className="ctrl-slider-header">
        <span className="ctrl-label">{label}</span>
        <span className="ctrl-value" style={{ color }}>{display}</span>
      </div>
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{
          '--fill-pct':   `${pct}%`,
          '--fill-color': color,
        }}
      />
    </div>
  );
}

/**
 * ControlSelect — labeled <select> dropdown for accordion sections.
 */
export function ControlSelect({ label, value, onChange, options }) {
  return (
    <div className="ctrl-select">
      <label className="ctrl-label">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} className="ctrl-select-input">
        {options.map(o => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

/**
 * DaypartPicker — 3-button toggle for daytime / evening / full day.
 */
export function DaypartPicker({ value, onChange }) {
  const options = [
    { key: 'daytime', label: '☀ Daytime' },
    { key: 'evening', label: '🌙 Evening' },
    { key: 'fullday', label: '◐ Full Day' },
  ];
  return (
    <div className="daypart-picker">
      {options.map(o => (
        <button
          key={o.key}
          className={`daypart-btn${value === o.key ? ' daypart-btn--active' : ''}`}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
