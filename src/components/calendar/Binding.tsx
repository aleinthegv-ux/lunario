import type { BindingId } from '../../state/store';

export function Binding({ type }: { type: BindingId }) {
  if (type === 'none') return null;

  if (type === 'eyelet') {
    return (
      <div className="binding-eyelet-wrap" aria-hidden="true">
        <div className="binding-nail" />
        <div className="binding-eyelet">
          <span className="binding-eyelet-hole" />
        </div>
      </div>
    );
  }

  // Spiral binding: 34 punched holes + charcoal wire loops rising above top edge
  const count = 34;
  const width = 840;
  const marginX = 46;
  const step = (width - marginX * 2) / (count - 1);

  return (
    <div className="binding-spiral-wrap" aria-hidden="true">
      <svg
        width="840"
        height="46"
        viewBox="0 -18 840 46"
        fill="none"
        className="binding-spiral-svg"
      >
        <defs>
          <radialGradient id="holeShadow" cx="50%" cy="60%" r="60%">
            <stop offset="0%" stopColor="#9E9077" />
            <stop offset="75%" stopColor="#B9AC94" />
            <stop offset="100%" stopColor="#857761" />
          </radialGradient>
        </defs>
        {Array.from({ length: count }, (_, i) => {
          const cx = marginX + i * step;
          return (
            <g key={i}>
              {/* Punched oval hole */}
              <ellipse cx={cx} cy={14} rx={4.2} ry={5.4} fill="url(#holeShadow)" />
              <ellipse
                cx={cx}
                cy={14.4}
                rx={4.2}
                ry={5.4}
                stroke="rgba(43,38,33,0.22)"
                strokeWidth="0.75"
              />
              {/* Wire loop shadow on paper */}
              <path
                d={`M ${cx - 1.4} 15 C ${cx - 4.2} 4, ${cx - 3.6} -13, ${cx + 0.6} -13 C ${cx + 4.4} -13, ${cx + 4.2} 4, ${cx + 1.8} 15`}
                stroke="rgba(43,38,33,0.18)"
                strokeWidth="3.2"
                strokeLinecap="round"
                transform="translate(1.5, 2)"
              />
              {/* Main charcoal wire loop */}
              <path
                d={`M ${cx - 1.4} 15 C ${cx - 4.2} 4, ${cx - 3.6} -13, ${cx + 0.6} -13 C ${cx + 4.4} -13, ${cx + 4.2} 4, ${cx + 1.8} 15`}
                stroke="#3A342E"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Metallic edge highlight */}
              <path
                d={`M ${cx - 1.9} 13 C ${cx - 4.3} 3, ${cx - 3.6} -12.4, ${cx + 0.3} -12.4`}
                stroke="rgba(255,250,240,0.42)"
                strokeWidth="0.7"
                strokeLinecap="round"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function Perforation() {
  return (
    <div className="calendar-perforation" aria-hidden="true">
      <div className="calendar-perforation-holes" />
    </div>
  );
}
