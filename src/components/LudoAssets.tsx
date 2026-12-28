import { COLOR_PALETTES, PlayerColor } from '../types/ludo';

/** Iconic Ludo King golden crown + 4-color beveled logo lockup */
export function LudoKingLogo({ className = '' }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      <svg
        viewBox="0 0 360 170"
        className="w-full h-auto drop-shadow-[0_10px_22px_rgba(0,0,0,0.5)]"
        aria-label="Ludo King"
      >
        <defs>
          <linearGradient id="lkGoldGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF59D" />
            <stop offset="35%" stopColor="#FFD52E" />
            <stop offset="72%" stopColor="#F5A600" />
            <stop offset="100%" stopColor="#B86B00" />
          </linearGradient>
          <linearGradient id="lkGoldRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE875" />
            <stop offset="50%" stopColor="#E69A00" />
            <stop offset="100%" stopColor="#FFF3B0" />
          </linearGradient>
          <linearGradient id="lkBannerBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F6FD4" />
            <stop offset="100%" stopColor="#0A3375" />
          </linearGradient>
          <linearGradient id="lkRedText" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5252" />
            <stop offset="55%" stopColor="#E0141C" />
            <stop offset="100%" stopColor="#99070D" />
          </linearGradient>
          <linearGradient id="lkGreenText" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5CF082" />
            <stop offset="55%" stopColor="#00A651" />
            <stop offset="100%" stopColor="#006631" />
          </linearGradient>
          <linearGradient id="lkBlueText" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5EC4FF" />
            <stop offset="55%" stopColor="#0080D6" />
            <stop offset="100%" stopColor="#00498A" />
          </linearGradient>
          <linearGradient id="lkYellowText" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF599" />
            <stop offset="55%" stopColor="#FFD000" />
            <stop offset="100%" stopColor="#C48700" />
          </linearGradient>
          <filter id="lkBevel" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="2" floodColor="#051B42" floodOpacity="0.85" />
          </filter>
        </defs>

        {/* Golden Royal Crown */}
        <g transform="translate(180, 44)">
          <path
            d="M -62 20 L -74 -18 L -38 2 L -18 -26 L 0 -2 L 18 -26 L 38 2 L 74 -18 L 62 20 Z"
            fill="url(#lkGoldGrad)"
            stroke="#7A4100"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect
            x="-60"
            y="16"
            width="120"
            height="14"
            rx="5"
            fill="url(#lkGoldGrad)"
            stroke="#7A4100"
            strokeWidth="3.5"
          />
          {/* Crown Tips Orbs */}
          <circle cx="-74" cy="-21" r="7" fill="#FFE875" stroke="#7A4100" strokeWidth="2.5" />
          <circle cx="-18" cy="-29" r="7" fill="#FFE875" stroke="#7A4100" strokeWidth="2.5" />
          <circle cx="18" cy="-29" r="7" fill="#FFE875" stroke="#7A4100" strokeWidth="2.5" />
          <circle cx="74" cy="-21" r="7" fill="#FFE875" stroke="#7A4100" strokeWidth="2.5" />
          <circle cx="0" cy="-35" r="8" fill="#EC1C24" stroke="#7A4100" strokeWidth="2.5" />
          <path d="M 0 -29 L 0 -10" stroke="#FFE875" strokeWidth="3" strokeLinecap="round" />

          {/* 4-Color Jewels inside Crown Band */}
          <circle cx="-36" cy="23" r="4.5" fill="#00A651" stroke="#4D2900" strokeWidth="1.2" />
          <circle cx="-12" cy="23" r="4.5" fill="#EC1C24" stroke="#4D2900" strokeWidth="1.2" />
          <circle cx="12" cy="23" r="4.5" fill="#FFD000" stroke="#4D2900" strokeWidth="1.2" />
          <circle cx="36" cy="23" r="4.5" fill="#0072BC" stroke="#4D2900" strokeWidth="1.2" />
        </g>

        {/* LUDO 4-color classic wordmark */}
        <g transform="translate(180, 114)" filter="url(#lkBevel)" textAnchor="middle">
          <text
            y="0"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="74"
            letterSpacing="2"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            <tspan fill="url(#lkRedText)">L</tspan>
            <tspan fill="url(#lkYellowText)">U</tspan>
            <tspan fill="url(#lkGreenText)">D</tspan>
            <tspan fill="url(#lkBlueText)">O</tspan>
          </text>
        </g>

        {/* KING golden ribbon plaque */}
        <g transform="translate(180, 146)">
          <rect
            x="-82"
            y="-18"
            width="164"
            height="34"
            rx="17"
            fill="url(#lkBannerBlue)"
            stroke="url(#lkGoldRim)"
            strokeWidth="4"
          />
          <text
            y="7"
            textAnchor="middle"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="24"
            letterSpacing="6"
            fill="url(#lkGoldGrad)"
            stroke="#4D2900"
            strokeWidth="1.5"
            paintOrder="stroke"
          >
            KING
          </text>
        </g>
      </svg>
    </div>
  );
}

/** Authentic 3D glossy teardrop Ludo King pawn/token */
export function GlossyPawn({
  color,
  size = 34,
  highlight = false,
  className = '',
}: {
  color: PlayerColor;
  size?: number;
  highlight?: boolean;
  className?: string;
}) {
  const palette = COLOR_PALETTES[color];
  const gradId = `pawn-body-${color}`;
  const headId = `pawn-head-${color}`;

  return (
    <svg
      width={size}
      height={size * 1.18}
      viewBox="0 0 40 48"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor={palette.light} />
          <stop offset="50%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.deep} />
        </radialGradient>
        <radialGradient id={headId} cx="36%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor={palette.light} />
          <stop offset="100%" stopColor={palette.dark} />
        </radialGradient>
      </defs>

      {/* Crisp drop shadow under pin */}
      <ellipse cx="20" cy="43.5" rx="11.5" ry="4" fill="rgba(0,0,0,0.32)" />

      {/* Outer highlight ring when clickable */}
      {highlight && (
        <ellipse
          cx="20"
          cy="41.5"
          rx="16.5"
          ry="7.5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          className="animate-lk-token-pulse"
        />
      )}

      {/* White teardrop body with bold black outline (exact Ludo King pin) */}
      <path
        d="M 20 2.5 C 9.8 2.5 3.2 10.2 3.2 19.6 C 3.2 29.8 14.2 39.2 20 43.4 C 25.8 39.2 36.8 29.8 36.8 19.6 C 36.8 10.2 30.2 2.5 20 2.5 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Inner circular recessed rim */}
      <circle cx="20" cy="18.2" r="10.8" fill={`url(#${gradId})`} stroke="#1E293B" strokeWidth="1.8" />

      {/* Bright glossy highlight inside gem */}
      <circle cx="20" cy="17.5" r="7.2" fill={`url(#${headId})`} opacity="0.65" />
      <ellipse cx="16" cy="12.5" rx="3.8" ry="2.1" transform="rotate(-28 16 12.5)" fill="rgba(255,255,255,0.78)" />
    </svg>
  );
}

/** Realistic 3D rounded white dice face with crisp recessed pips */
export function DiceFace({
  value,
  size = 52,
  rolling = false,
  accentColor,
  className = '',
}: {
  value: number;
  size?: number;
  rolling?: boolean;
  accentColor?: string;
  className?: string;
}) {
  const pipsMap: Record<number, [number, number][]> = {
    1: [[50, 50]],
    2: [
      [28, 28],
      [72, 72],
    ],
    3: [
      [28, 28],
      [50, 50],
      [72, 72],
    ],
    4: [
      [28, 28],
      [72, 28],
      [28, 72],
      [72, 72],
    ],
    5: [
      [28, 28],
      [72, 28],
      [50, 50],
      [28, 72],
      [72, 72],
    ],
    6: [
      [28, 25],
      [72, 25],
      [28, 50],
      [72, 50],
      [28, 75],
      [72, 75],
    ],
  };

  const pips = pipsMap[value] || pipsMap[6];
  const pipColor = value === 1 ? '#D61C24' : '#1A202C';

  return (
    <div
      className={`relative inline-flex items-center justify-center ${rolling ? 'animate-lk-dice-tumble' : ''} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_4px_6px_rgba(0,0,0,0.38)]">
        <defs>
          <linearGradient id="lkDiceShell" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="20"
          fill="url(#lkDiceShell)"
          stroke={accentColor || '#94A3B8'}
          strokeWidth="4.5"
        />
        <rect
          x="10"
          y="8"
          width="80"
          height="78"
          rx="16"
          fill="none"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="2.5"
        />
        {pips.map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy + 1.5} r={value === 1 ? 12 : 9.2} fill="rgba(0,0,0,0.22)" />
            <circle cx={cx} cy={cy} r={value === 1 ? 11.5 : 9} fill={pipColor} />
            <circle cx={cx - 2.6} cy={cy - 2.8} r={value === 1 ? 2.8 : 2} fill="rgba(255,255,255,0.35)" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** 5-point Ludo safe square star */
export function SafeStarIcon({ color = '#7C8BA1', size = 22 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2.2l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.2z"
        fill="none"
        stroke={color}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Golden coin icon for authentic Ludo King top bar */
export function GoldCoinIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="7.5" fill="#FDE047" stroke="#D97706" strokeWidth="1.2" />
      <text x="12" y="15.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#92400E" fontFamily="Fredoka, sans-serif">
        $
      </text>
    </svg>
  );
}

/** Diamond gem icon for authentic Ludo King top bar */
export function DiamondGemIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4h12l4 5-10 12L2 9l4-5z" fill="#38BDF8" stroke="#0C4A6E" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M6 4l6 5 6-5M2 9h20M12 9v12" stroke="#E0F2FE" strokeWidth="1.2" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
