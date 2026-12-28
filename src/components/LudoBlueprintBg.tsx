/** Repeating diagonal blue blueprint Ludo board background matching the authentic Ludo King screen */
export function LudoBlueprintBg() {
  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      style={{
        background: 'linear-gradient(165deg, #003e8c 0%, #0d5aa7 48%, #073873 100%)',
      }}
      aria-hidden="true"
    >
      <svg className="w-full h-full opacity-[0.42]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="lkDiagonalBoardPattern"
            width="280"
            height="280"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-24)"
          >
            {/* Subtle mini Ludo board silhouette */}
            <rect x="10" y="10" width="260" height="260" fill="#18609e" stroke="#0b3661" strokeWidth="2" />
            {/* 4 Corner Yards */}
            <rect x="10" y="10" width="104" height="104" fill="#1a6f9c" stroke="#0b3661" strokeWidth="2" />
            <rect x="166" y="10" width="104" height="104" fill="#1b797f" stroke="#0b3661" strokeWidth="2" />
            <rect x="10" y="166" width="104" height="104" fill="#135d99" stroke="#0b3661" strokeWidth="2" />
            <rect x="166" y="166" width="104" height="104" fill="#2c7596" stroke="#0b3661" strokeWidth="2" />
            {/* Inner Yard squares */}
            <rect x="28" y="28" width="68" height="68" fill="#2480ba" />
            <rect x="184" y="28" width="68" height="68" fill="#248a8e" />
            <rect x="28" y="184" width="68" height="68" fill="#1f76b5" />
            <rect x="184" y="184" width="68" height="68" fill="#3a8cb0" />
            {/* Yard circles */}
            {[46, 78].map((cx) =>
              [46, 78].map((cy) => (
                <circle key={`tl-${cx}-${cy}`} cx={cx} cy={cy} r="9" fill="#0d4e80" opacity="0.7" />
              ))
            )}
            {[202, 234].map((cx) =>
              [46, 78].map((cy) => (
                <circle key={`tr-${cx}-${cy}`} cx={cx} cy={cy} r="9" fill="#0d5c63" opacity="0.7" />
              ))
            )}
            {[46, 78].map((cx) =>
              [202, 234].map((cy) => (
                <circle key={`bl-${cx}-${cy}`} cx={cx} cy={cy} r="9" fill="#0c4878" opacity="0.7" />
              ))
            )}
            {[202, 234].map((cx) =>
              [202, 234].map((cy) => (
                <circle key={`br-${cx}-${cy}`} cx={cx} cy={cy} r="9" fill="#1c5c7a" opacity="0.7" />
              ))
            )}
            {/* Cross Arms grid */}
            <rect x="114" y="10" width="52" height="260" fill="#2b84c4" opacity="0.55" />
            <rect x="10" y="114" width="260" height="52" fill="#2b84c4" opacity="0.55" />
            {/* Center Cross Lines */}
            {[114, 131.3, 148.6, 166].map((pos) => (
              <g key={`grid-${pos}`}>
                <line x1={pos} y1="10" x2={pos} y2="270" stroke="#0d3d6e" strokeWidth="1.2" opacity="0.65" />
                <line x1="10" y1={pos} x2="270" y2={pos} stroke="#0d3d6e" strokeWidth="1.2" opacity="0.65" />
              </g>
            ))}
            {/* Tiny diagonal center triangles */}
            <polygon points="114,114 166,114 140,140" fill="#1c7a7a" opacity="0.8" />
            <polygon points="114,114 114,166 140,140" fill="#195c8f" opacity="0.8" />
            <polygon points="166,114 166,166 140,140" fill="#2f85a3" opacity="0.8" />
            <polygon points="114,166 166,166 140,140" fill="#1463a3" opacity="0.8" />
            {/* Tiny decorative stars on safe squares */}
            <text x="122" y="54" fontSize="13" fill="none" stroke="#0b3661" strokeWidth="1.2" textAnchor="middle">☆</text>
            <text x="226" y="128" fontSize="13" fill="none" stroke="#0b3661" strokeWidth="1.2" textAnchor="middle">☆</text>
            <text x="54" y="159" fontSize="13" fill="none" stroke="#0b3661" strokeWidth="1.2" textAnchor="middle">☆</text>
            <text x="157" y="232" fontSize="13" fill="none" stroke="#0b3661" strokeWidth="1.2" textAnchor="middle">☆</text>
            {/* Tiny directional arrows */}
            <text x="140" y="24" fontSize="11" fill="#0d4a6e" textAnchor="middle">↓</text>
            <text x="140" y="264" fontSize="11" fill="#0d4a6e" textAnchor="middle">↑</text>
            <text x="22" y="144" fontSize="11" fill="#0d4a6e" textAnchor="middle">→</text>
            <text x="258" y="144" fontSize="11" fill="#0d4a6e" textAnchor="middle">←</text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#lkDiagonalBoardPattern)" />
      </svg>
      {/* Subtle radial vignette matching screenshot */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(16,105,190,0.08) 0%, rgba(2,28,68,0.48) 100%)',
        }}
      />
    </div>
  );
}
