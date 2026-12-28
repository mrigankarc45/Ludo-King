import {
  COLOR_PALETTES,
  HOME_PATHS,
  OUTER_PATH,
  PlayerColor,
  PlayerRuntime,
  STAR_INDICES,
  START_INDEX,
  TokenState,
} from '../types/ludo';
import { getStackOffset, getTokenCenterCoord, getTokenStackKey } from '../utils/ludoEngine';
import { GlossyPawn } from './LudoAssets';

interface LudoBoardProps {
  players: PlayerRuntime[];
  activePlayerColor: PlayerColor;
  movableTokenIds: number[];
  canSelectToken: boolean;
  onTokenClick: (color: PlayerColor, tokenId: number) => void;
  captureBurstCoord: { row: number; col: number; color: PlayerColor } | null;
}

/** Exact quadrant placement matching the reference Ludo King screenshot */
const YARD_DEFS: { color: PlayerColor; x: number; y: number }[] = [
  { color: 'red', x: 0, y: 0 },
  { color: 'green', x: 900, y: 0 },
  { color: 'blue', x: 0, y: 900 },
  { color: 'yellow', x: 900, y: 900 },
];

const START_INDEX_TO_COLOR: Record<number, PlayerColor> = {
  [START_INDEX.blue]: 'blue',
  [START_INDEX.red]: 'red',
  [START_INDEX.green]: 'green',
  [START_INDEX.yellow]: 'yellow',
};

function OutlinedStarSvg({ cx, cy, size = 38 }: { cx: number; cy: number; size?: number }) {
  const outer = size;
  const inner = size * 0.42;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`);
  }
  return <polygon points={pts.join(' ')} fill="none" stroke="#475569" strokeWidth="4.5" strokeLinejoin="round" />;
}

export function LudoBoard({
  players,
  activePlayerColor,
  movableTokenIds,
  canSelectToken,
  onTokenClick,
  captureBurstCoord,
}: LudoBoardProps) {
  const getPlayerName = (color: PlayerColor) => {
    const p = players.find((item) => item.color === color);
    if (!p || !p.active) return '';
    return p.name;
  };

  // Flatten active tokens and fan stacked tokens cleanly
  const allTokens: TokenState[] = [];
  players.forEach((p) => {
    if (!p.active) return;
    p.tokens.forEach((t) => allTokens.push(t));
  });

  const stackMap = new Map<string, TokenState[]>();
  allTokens.forEach((t) => {
    const key = getTokenStackKey(t);
    const list = stackMap.get(key) || [];
    list.push(t);
    stackMap.set(key, list);
  });

  const renderItems = allTokens.map((token) => {
    const key = getTokenStackKey(token);
    const group = stackMap.get(key) || [token];
    const idxInStack = group.findIndex((item) => item.color === token.color && item.id === token.id);
    const base = getTokenCenterCoord(token);
    const offset = getStackOffset(idxInStack, group.length);
    const isMovable =
      canSelectToken && token.color === activePlayerColor && movableTokenIds.includes(token.id);
    const isHome = token.progress >= 56;
    return {
      token,
      row: base.row + offset.dy,
      col: base.col + offset.dx,
      scale: isHome ? 0.62 : offset.scale,
      isMovable,
      zIndex: isMovable ? 50 + idxInStack : 10 + Math.round(base.row * 2) + idxInStack,
    };
  });

  return (
    <div
      className="relative w-full aspect-square bg-white select-none shadow-[0_10px_30px_rgba(0,0,0,0.45)]"
    >
      {/* Razor-sharp 15x15 vector Ludo King board matching screenshot */}
      <svg viewBox="0 0 1500 1500" className="w-full h-full block" aria-label="Ludo board">
        {/* Crisp white canvas */}
        <rect x="0" y="0" width="1500" height="1500" fill="#FFFFFF" />

        {/* 4 Colored Base Yards (sharp inner white squares + flat colored token base circles) */}
        {YARD_DEFS.map(({ color, x, y }) => {
          const pal = COLOR_PALETTES[color];
          const spots = [
            { cx: x + 215, cy: y + 215 },
            { cx: x + 385, cy: y + 215 },
            { cx: x + 215, cy: y + 385 },
            { cx: x + 385, cy: y + 385 },
          ];
          const isTurn = activePlayerColor === color;

          return (
            <g key={color}>
              <rect x={x} y={y} width="600" height="600" fill={pal.primary} />
              {/* Subtle pulsing inner white border flash on active yard */}
              {isTurn && (
                <rect
                  x={x + 6}
                  y={y + 6}
                  width="588"
                  height="588"
                  fill="none"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="12"
                  className="animate-lk-active-glow"
                />
              )}
              {/* Sharp inner white square (exact screenshot style — no rounded corners) */}
              <rect x={x + 100} y={y + 100} width="400" height="400" fill="#FFFFFF" />
              {/* 4 solid colored circles */}
              {spots.map((spot, i) => (
                <circle key={i} cx={spot.cx} cy={spot.cy} r="52" fill={pal.primary} />
              ))}
            </g>
          );
        })}

        {/* 52 Outer Path Cells */}
        {OUTER_PATH.map((cell, idx) => {
          const startColor = START_INDEX_TO_COLOR[idx];
          const isStar = STAR_INDICES.has(idx);
          const fill = startColor ? COLOR_PALETTES[startColor].primary : '#FFFFFF';
          const x = cell.col * 100;
          const y = cell.row * 100;
          return (
            <g key={`outer-${idx}`}>
              <rect x={x} y={y} width="100" height="100" fill={fill} stroke="#7B8794" strokeWidth="3.5" />
              {!startColor && isStar && <OutlinedStarSvg cx={x + 50} cy={y + 50} size={36} />}
            </g>
          );
        })}

        {/* Home Column Colored Cells */}
        {(['red', 'green', 'yellow', 'blue'] as PlayerColor[]).map((color) => {
          const pal = COLOR_PALETTES[color];
          return HOME_PATHS[color].map((cell, i) => (
            <rect
              key={`home-${color}-${i}`}
              x={cell.col * 100}
              y={cell.row * 100}
              width="100"
              height="100"
              fill={pal.primary}
              stroke="#7B8794"
              strokeWidth="3.5"
            />
          ));
        })}

        {/* Clean thin colored entry arrows (exact screenshot style) */}
        {/* Red right arrow at (7,0) */}
        <g stroke={COLOR_PALETTES.red.primary} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="26" y1="750" x2="72" y2="750" />
          <polyline points="56,734 74,750 56,766" />
        </g>
        {/* Green down arrow at (0,7) */}
        <g stroke={COLOR_PALETTES.green.primary} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="750" y1="26" x2="750" y2="72" />
          <polyline points="734,56 750,74 766,56" />
        </g>
        {/* Yellow left arrow at (7,14) */}
        <g stroke={COLOR_PALETTES.yellow.primary} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="1474" y1="750" x2="1428" y2="750" />
          <polyline points="1444,734 1426,750 1444,766" />
        </g>
        {/* Blue up arrow at (14,7) */}
        <g stroke={COLOR_PALETTES.blue.primary} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <line x1="750" y1="1474" x2="750" y2="1428" />
          <polyline points="734,1444 750,1426 766,1444" />
        </g>

        {/* Center 4 Pure Solid Home Triangles (no center star circle, exact screenshot match) */}
        <g>
          <polygon points="600,600 600,900 750,750" fill={COLOR_PALETTES.red.primary} />
          <polygon points="600,600 900,600 750,750" fill={COLOR_PALETTES.green.primary} />
          <polygon points="900,600 900,900 750,750" fill={COLOR_PALETTES.yellow.primary} />
          <polygon points="600,900 900,900 750,750" fill={COLOR_PALETTES.blue.primary} />
          {/* Crisp hairline seam lines */}
          <line x1="600" y1="600" x2="900" y2="900" stroke="rgba(0,0,0,0.12)" strokeWidth="2.5" />
          <line x1="900" y1="600" x2="600" y2="900" stroke="rgba(0,0,0,0.12)" strokeWidth="2.5" />
        </g>

        {/* Crisp outer frame border */}
        <rect x="0" y="0" width="1500" height="1500" fill="none" stroke="#4A5568" strokeWidth="4" />

        {/* Player labels printed directly on colored yard borders (matching screenshot orientations!) */}
        {/* Top-Left Red (Player 2) — rotated vertically along left border */}
        {getPlayerName('red') && (
          <text
            x="48"
            y="300"
            transform="rotate(90 48 300)"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="44"
            fill="#FFFFFF"
            stroke="#1A202C"
            strokeWidth="10"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {getPlayerName('red')}
          </text>
        )}

        {/* Top-Right Green (Player 3) — upside down along top border */}
        {getPlayerName('green') && (
          <text
            x="1200"
            y="50"
            transform="rotate(180 1200 50)"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="44"
            fill="#FFFFFF"
            stroke="#1A202C"
            strokeWidth="10"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {getPlayerName('green')}
          </text>
        )}

        {/* Bottom-Left Blue (Player 1) — upright along bottom border */}
        {getPlayerName('blue') && (
          <text
            x="300"
            y="1450"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="44"
            fill="#FFFFFF"
            stroke="#1A202C"
            strokeWidth="10"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {getPlayerName('blue')}
          </text>
        )}

        {/* Bottom-Right Yellow (Player 4) — rotated vertically along right border */}
        {getPlayerName('yellow') && (
          <text
            x="1452"
            y="1200"
            transform="rotate(-90 1452 1200)"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="Fredoka, Plus Jakarta Sans, sans-serif"
            fontWeight="700"
            fontSize="44"
            fill="#FFFFFF"
            stroke="#1A202C"
            strokeWidth="10"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {getPlayerName('yellow')}
          </text>
        )}
      </svg>

      {/* Capture Burst Flash */}
      {captureBurstCoord && (
        <div
          className="absolute pointer-events-none z-40 -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${(captureBurstCoord.col / 15) * 100}%`,
            top: `${(captureBurstCoord.row / 15) * 100}%`,
          }}
        >
          <div
            className="w-12 h-12 rounded-full border-4 animate-ping opacity-80"
            style={{ borderColor: COLOR_PALETTES[captureBurstCoord.color].primary }}
          />
        </div>
      )}

      {/* Tokens Overlay Layer */}
      <div className="absolute inset-0">
        {renderItems.map(({ token, row, col, scale, isMovable, zIndex }) => (
          <button
            key={`${token.color}-${token.id}`}
            type="button"
            onClick={() => isMovable && onTokenClick(token.color, token.id)}
            disabled={!isMovable}
            aria-label={`${COLOR_PALETTES[token.color].label} token ${token.id + 1}`}
            className={`absolute flex items-center justify-center transition-[left,top,transform] duration-150 ease-out focus:outline-none ${
              isMovable ? 'cursor-pointer hover:scale-110' : 'cursor-default pointer-events-none'
            }`}
            style={{
              left: `${(col / 15) * 100}%`,
              top: `${(row / 15) * 100}%`,
              width: '8.2%',
              height: '9.4%',
              transform: `translate(-50%, -62%) scale(${scale})`,
              zIndex,
            }}
          >
            <GlossyPawn
              color={token.color}
              highlight={isMovable}
              className={`w-full h-full ${isMovable ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]' : ''}`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
