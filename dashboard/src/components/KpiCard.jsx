/**
 * KpiCard — reusable metric display tile for the header ribbon.
 *
 * Two modes:
 *   normal        — shows a numeric value with color bar
 *   recommendation — special highlighted card for the recommended path
 */
export default function KpiCard({
  label, value, color, subtitle,
  icon: Icon,
  isRecommendation = false,
  isActive = false,     // glows when current scenario matches recommendation
}) {
  if (isRecommendation) {
    return (
      <div className={`kpi-card kpi-card--rec${isActive ? ' kpi-card--rec-active' : ''}`}>
        <div className="kpi-rec-badge">★ Recommended Path</div>
        <div className="kpi-rec-value">Reposition</div>
        <div className="kpi-rec-sub">Lite-Segment Optimization</div>
      </div>
    );
  }

  const pct = Math.min(100, Math.max(0, Math.round(value ?? 0)));

  return (
    <div className="kpi-card">
      <div className="kpi-label">
        {Icon && <Icon size={10} style={{ color, marginRight: 3, flexShrink: 0 }} />}
        {label}
      </div>
      <div className="kpi-value" style={{ color }}>
        {pct}
        <span className="kpi-unit">/100</span>
      </div>
      <div className="kpi-bar-track">
        <div
          className="kpi-bar-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      {subtitle && <div className="kpi-subtitle">{subtitle}</div>}
    </div>
  );
}
