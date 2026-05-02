/**
 * RiverfestLogo — SVG recreation of the Riverfest logo.
 * Fully responsive — never clips. Uses viewBox + preserveAspectRatio.
 *
 * Props:
 *   size      — height in px (default 48). Width auto-scales from aspect ratio.
 *   variant   — 'full' | 'wordmark' | 'mark'
 *   className — extra class names
 *   style     — inline style overrides
 *   maxWidth  — optional max-width string (e.g. "200px", "100%")
 */
export default function RiverfestLogo({
  size      = 48,
  variant   = 'full',
  className = '',
  style     = {},
  maxWidth  = '100%',
}) {
  const sharedStyle = {
    display:    'block',
    overflow:   'visible',
    maxWidth,
    height:     'auto',
    flexShrink: 0,
    ...style,
  };

  /* ── Wordmark only ────────────────────────────────────────────────────── */
  if (variant === 'wordmark') {
    return (
      <svg
        viewBox="0 0 210 50"
        width={size * (210 / 50)}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Riverfest"
        className={className}
        style={sharedStyle}
        preserveAspectRatio="xMidYMid meet"
      >
        <text
          x="2" y="44"
          fontFamily="'Archivo Black', 'Arial Black', Georgia, sans-serif"
          fontSize="44" fontWeight="900" fill="#3A8FC0"
          letterSpacing="-1"
        >
          River
        </text>
        <text
          x="126" y="44"
          fontFamily="'Archivo Black', 'Arial Black', Georgia, sans-serif"
          fontSize="44" fontWeight="900" fill="#D96B27"
          letterSpacing="-1"
        >
          fest
        </text>
      </svg>
    );
  }

  /* ── Mark / emblem only ───────────────────────────────────────────────── */
  if (variant === 'mark') {
    return (
      <svg
        viewBox="0 0 80 80"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Riverfest emblem"
        className={className}
        style={sharedStyle}
        preserveAspectRatio="xMidYMid meet"
      >
        <Emblem cx={40} cy={40} r={18} />
      </svg>
    );
  }

  /* ── Full logo: emblem + wordmark stacked ─────────────────────────────── */
  // viewBox: 220 wide × 110 tall
  const W = 220, H = 110;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={size * (W / H)}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Riverfest"
      className={className}
      style={sharedStyle}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Emblem centered above wordmark */}
      <Emblem cx={110} cy={36} r={22} />

      {/* Wordmark below emblem */}
      <text
        x="6" y="105"
        fontFamily="'Archivo Black', 'Arial Black', Georgia, sans-serif"
        fontSize="46" fontWeight="900" fill="#3A8FC0"
        letterSpacing="-1"
      >
        River
      </text>
      <text
        x="129" y="105"
        fontFamily="'Archivo Black', 'Arial Black', Georgia, sans-serif"
        fontSize="46" fontWeight="900" fill="#D96B27"
        letterSpacing="-1"
      >
        fest
      </text>
    </svg>
  );
}

/* ─── Emblem helper ───────────────────────────────────────────────────────── */
function Emblem({ cx, cy, r }) {
  // Sunburst / wave mark
  const s = r / 22; // scale factor
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Left blue wave */}
      <path
        d={`M ${-r*0.09} ${-r*0.91} C ${-r*0.68} ${-r*0.73} ${-r*1.09} ${-r*0.45} ${-r*0.95} ${r*0.14} C ${-r*0.68} ${-r*0.09} ${-r*0.36} ${-r*0.50} ${-r*0.09} ${-r*0.91} Z`}
        fill="#3A8FC0" opacity="0.92"
      />
      {/* Left lower blue wing */}
      <path
        d={`M ${-r*0.09} ${-r*0.91} C ${-r*0.77} ${-r*0.73} ${-r*1.18} ${-r*0.32} ${-r*0.95} ${r*0.14} C ${-r*0.77} ${-r*0.09} ${-r*0.45} ${-r*0.27} ${-r*0.09} ${-r*0.91} Z`}
        fill="#3A8FC0" opacity="0.65"
      />
      {/* Top gold flame */}
      <path
        d={`M 0 ${-r*1.41} C ${-r*0.09} ${-r*1.77} ${-r*0.14} ${-r*2.09} 0 ${-r*2.36} C ${r*0.14} ${-r*2.09} ${r*0.09} ${-r*1.77} 0 ${-r*1.41} Z`}
        fill="#E8B840"
      />
      {/* Right red wing */}
      <path
        d={`M ${r*0.09} ${-r*0.91} C ${r*0.68} ${-r*0.73} ${r*1.09} ${-r*0.45} ${r*0.95} ${r*0.14} C ${r*0.68} ${-r*0.09} ${r*0.36} ${-r*0.50} ${r*0.09} ${-r*0.91} Z`}
        fill="#D63B25" opacity="0.92"
      />
      {/* Right lower orange wing */}
      <path
        d={`M ${r*0.09} ${-r*0.91} C ${r*0.77} ${-r*0.73} ${r*1.18} ${-r*0.32} ${r*0.95} ${r*0.14} C ${r*0.77} ${-r*0.09} ${r*0.45} ${-r*0.27} ${r*0.09} ${-r*0.91} Z`}
        fill="#D96B27" opacity="0.65"
      />
      {/* Central sun disk */}
      <circle cx={0} cy={0} r={r * 0.72} fill="#D96B27" />
      <circle cx={0} cy={0} r={r * 0.41} fill="#E8B840" />
      <circle cx={0} cy={0} r={r * 0.23} fill="#D63B25" />
    </g>
  );
}
