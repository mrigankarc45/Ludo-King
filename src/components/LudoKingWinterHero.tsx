/** Bespoke SVG centerpiece matching the iconic Ludo King winter lobby logo, perspective board, die, and 4 pawns */
export function LudoKingWinterHero({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 205"
      className={`w-full h-auto select-none drop-shadow-[0_10px_20px_rgba(0,0,0,0.45)] ${className}`}
      aria-label="Ludo King"
    >
      <defs>
        <linearGradient id="lkhCrownRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff474d" />
          <stop offset="65%" stopColor="#c91018" />
          <stop offset="100%" stopColor="#7d060b" />
        </linearGradient>
        <linearGradient id="lkhGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff394" />
          <stop offset="55%" stopColor="#ffcb00" />
          <stop offset="100%" stopColor="#c27a00" />
        </linearGradient>
        <radialGradient id="lkhBluePawn" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#6ed4ff" />
          <stop offset="55%" stopColor="#0086c9" />
          <stop offset="100%" stopColor="#004570" />
        </radialGradient>
        <radialGradient id="lkhYellowPawn" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#fff899" />
          <stop offset="55%" stopColor="#fad400" />
          <stop offset="100%" stopColor="#9c7900" />
        </radialGradient>
        <radialGradient id="lkhRedPawn" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#ff8589" />
          <stop offset="55%" stopColor="#ee1c24" />
          <stop offset="100%" stopColor="#80070c" />
        </radialGradient>
        <radialGradient id="lkhGreenPawn" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#72f29c" />
          <stop offset="55%" stopColor="#009e42" />
          <stop offset="100%" stopColor="#004d1f" />
        </radialGradient>
      </defs>

      {/* Tilted Red Crown above the L */}
      <g transform="translate(112, 42) rotate(-18)">
        <path
          d="M -26 12 L -32 -14 L -14 -2 L 0 -20 L 14 -2 L 32 -14 L 26 12 Z"
          fill="url(#lkhCrownRed)"
          stroke="#4d080c"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="-26" y="10" width="52" height="7" rx="3" fill="url(#lkhCrownRed)" stroke="#4d080c" strokeWidth="2" />
        <circle cx="-32" cy="-16" r="3.5" fill="#ffd942" stroke="#4d080c" strokeWidth="1.2" />
        <circle cx="0" cy="-22" r="4" fill="#ffd942" stroke="#4d080c" strokeWidth="1.2" />
        <circle cx="32" cy="-16" r="3.5" fill="#ffd942" stroke="#4d080c" strokeWidth="1.2" />
      </g>

      {/* Red KING wordmark */}
      <text
        x="246"
        y="46"
        textAnchor="middle"
        fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
        fontWeight="700"
        fontSize="24"
        letterSpacing="2"
        fill="#f02424"
        stroke="#0a2552"
        strokeWidth="3.5"
        paintOrder="stroke"
      >
        KING
      </text>

      {/* Iconic 4 circular LUDO letter discs */}
      {[
        { char: 'L', cx: 120, fill: '#0096e0' },
        { char: 'U', cx: 167, fill: '#f02424' },
        { char: 'D', cx: 214, fill: '#00a848' },
        { char: 'O', cx: 261, fill: '#ffd000' },
      ].map(({ char, cx, fill }) => (
        <g key={char} transform={`translate(${cx}, 74)`}>
          <circle cx="0" cy="3" r="24" fill="rgba(0,0,0,0.3)" />
          <circle cx="0" cy="0" r="24" fill="#FFFFFF" stroke="#0c346e" strokeWidth="2.5" />
          <circle cx="0" cy="0" r="19" fill="none" stroke="#dbeafe" strokeWidth="1.5" />
          <text
            y="11"
            textAnchor="middle"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="32"
            fill={fill}
            stroke="#08244a"
            strokeWidth="1.5"
            paintOrder="stroke"
          >
            {char}
          </text>
        </g>
      ))}

      {/* Back Pawns (Red Left & Green Right) */}
      <g transform="translate(120, 128)">
        <ellipse cx="0" cy="24" rx="14" ry="5" fill="rgba(0,0,0,0.32)" />
        <path d="M -11 22 C -11 6 -5 -6 0 -10 C 5 -6 11 6 11 22 Z" fill="url(#lkhRedPawn)" stroke="#4a0709" strokeWidth="1.5" />
        <circle cx="0" cy="-12" r="9.5" fill="url(#lkhRedPawn)" stroke="#4a0709" strokeWidth="1.5" />
        {/* Tiny Santa Hat */}
        <path d="M -9 -15 Q 0 -31 12 -18 Z" fill="#d9161e" stroke="#4a0709" strokeWidth="1.2" />
        <circle cx="12" cy="-18" r="3" fill="#ffffff" />
        <rect x="-10" y="-17" width="20" height="4.5" rx="2.5" fill="#ffffff" />
      </g>

      <g transform="translate(262, 128)">
        <ellipse cx="0" cy="24" rx="14" ry="5" fill="rgba(0,0,0,0.32)" />
        <path d="M -11 22 C -11 6 -5 -6 0 -10 C 5 -6 11 6 11 22 Z" fill="url(#lkhGreenPawn)" stroke="#003816" strokeWidth="1.5" />
        <circle cx="0" cy="-12" r="9.5" fill="url(#lkhGreenPawn)" stroke="#003816" strokeWidth="1.5" />
        <path d="M -9 -15 Q 0 -31 12 -18 Z" fill="#d9161e" stroke="#4a0709" strokeWidth="1.2" />
        <circle cx="12" cy="-18" r="3" fill="#ffffff" />
        <rect x="-10" y="-17" width="20" height="4.5" rx="2.5" fill="#ffffff" />
      </g>

      {/* Perspective 3D Ludo Board */}
      <g>
        <polygon
          points="132,126 248,126 296,174 84,174"
          fill="#ffffff"
          stroke="#0a2552"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Depth front edge */}
        <polygon points="84,174 296,174 296,181 84,181" fill="#94a3b8" stroke="#0a2552" strokeWidth="2" />
        {/* 4 Perspective Yards */}
        <polygon points="135,128 176,128 164,145 117,145" fill="#ee1c24" />
        <polygon points="204,128 245,128 263,145 216,145" fill="#009e42" />
        <polygon points="113,152 162,152 150,171 89,171" fill="#0086c9" />
        <polygon points="218,152 267,152 291,171 230,171" fill="#fad400" />
        {/* Inner White Yard Inserts */}
        <polygon points="140,132 168,132 160,141 127,141" fill="#ffffff" />
        <polygon points="212,132 240,132 253,141 220,141" fill="#ffffff" />
        <polygon points="119,156 154,156 146,166 102,166" fill="#ffffff" />
        <polygon points="226,156 261,156 278,166 234,166" fill="#ffffff" />
        {/* Center Cross Stripes */}
        <polygon points="182,128 198,128 198,145 182,145" fill="#009e42" />
        <polygon points="182,152 198,152 198,171 182,171" fill="#0086c9" />
        <polygon points="116,146 176,146 176,151 112,151" fill="#ee1c24" />
        <polygon points="204,146 264,146 268,151 204,151" fill="#fad400" />
      </g>

      {/* Center 3D Tilted White Dice */}
      <g transform="translate(190, 136) rotate(-14)">
        <rect x="-18" y="-18" width="36" height="36" rx="8" fill="#ffffff" stroke="#1e293b" strokeWidth="2.2" />
        <path d="M 18 -10 L 28 -2 L 28 24 L 18 18 Z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M -10 18 L 18 18 L 28 24 L 0 24 Z" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Front 5 pips */}
        <circle cx="-8" cy="-8" r="3" fill="#0f172a" />
        <circle cx="8" cy="-8" r="3" fill="#0f172a" />
        <circle cx="0" cy="0" r="3" fill="#0f172a" />
        <circle cx="-8" cy="8" r="3" fill="#0f172a" />
        <circle cx="8" cy="8" r="3" fill="#0f172a" />
        {/* Side 2 pips */}
        <circle cx="23" cy="2" r="2.1" fill="#1e293b" />
        <circle cx="23" cy="14" r="2.1" fill="#1e293b" />
      </g>

      {/* Front Hero Pawns (Blue Left & Yellow Right) with Santa Hats */}
      <g transform="translate(86, 158)">
        <ellipse cx="0" cy="36" rx="22" ry="7" fill="rgba(0,0,0,0.35)" />
        <path d="M -18 33 C -18 10 -8 -10 0 -18 C 8 -10 18 10 18 33 Z" fill="url(#lkhBluePawn)" stroke="#002b47" strokeWidth="2.2" />
        <circle cx="0" cy="-21" r="15" fill="url(#lkhBluePawn)" stroke="#002b47" strokeWidth="2.2" />
        <ellipse cx="-5" cy="-26" rx="4.5" ry="2.2" transform="rotate(-25 -5 -26)" fill="rgba(255,255,255,0.68)" />
        {/* Santa Hat */}
        <path d="M -15 -26 Q -2 -50 18 -31 L 12 -24 Z" fill="#e61920" stroke="#4a0709" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="19" cy="-31" r="4.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        <rect x="-16" y="-29" width="32" height="7" rx="3.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
      </g>

      <g transform="translate(294, 158)">
        <ellipse cx="0" cy="36" rx="22" ry="7" fill="rgba(0,0,0,0.35)" />
        <path d="M -18 33 C -18 10 -8 -10 0 -18 C 8 -10 18 10 18 33 Z" fill="url(#lkhYellowPawn)" stroke="#5c4700" strokeWidth="2.2" />
        <circle cx="0" cy="-21" r="15" fill="url(#lkhYellowPawn)" stroke="#5c4700" strokeWidth="2.2" />
        <ellipse cx="-5" cy="-26" rx="4.5" ry="2.2" transform="rotate(-25 -5 -26)" fill="rgba(255,255,255,0.7)" />
        {/* Santa Hat */}
        <path d="M -15 -26 Q 2 -50 -18 -31 L -12 -24 Z" fill="#e61920" stroke="#4a0709" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="-19" cy="-31" r="4.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        <rect x="-16" y="-29" width="32" height="7" rx="3.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
      </g>
    </svg>
  );
}
