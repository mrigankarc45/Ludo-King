import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CLOCKWISE_ORDER, COLOR_PALETTES, PlayerColor, PlayerConfig } from '../types/ludo';
import { GlossyPawn } from './LudoAssets';

interface FriendsSetupModalProps {
  initialConfigs: PlayerConfig[];
  onClose: () => void;
  onStartGame: (configs: PlayerConfig[]) => void;
}

const PRESETS: Record<2 | 3 | 4, PlayerColor[]> = {
  2: ['blue', 'green'],
  3: ['blue', 'red', 'green'],
  4: ['blue', 'red', 'green', 'yellow'],
};

export function FriendsSetupModal({
  initialConfigs,
  onClose,
  onStartGame,
}: FriendsSetupModalProps) {
  const initialCount = initialConfigs.filter((c) => c.active).length;
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(
    initialCount === 2 || initialCount === 3 || initialCount === 4 ? initialCount : 4
  );
  const [names, setNames] = useState<Record<PlayerColor, string>>(() => {
    const map: Record<PlayerColor, string> = {
      blue: 'Player 1',
      red: 'Player 2',
      green: 'Player 3',
      yellow: 'Player 4',
    };
    initialConfigs.forEach((c) => {
      if (c.name.trim()) map[c.color] = c.name;
    });
    return map;
  });

  const activeColors = PRESETS[playerCount];

  const handleStart = () => {
    const configs: PlayerConfig[] = CLOCKWISE_ORDER.map((color) => ({
      color,
      name: (names[color] || COLOR_PALETTES[color].label).trim().slice(0, 14),
      active: activeColors.includes(color),
    }));
    onStartGame(configs);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Enter' && (e.target as HTMLElement)?.tagName !== 'INPUT') {
        handleStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041430]/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="lk-panel-royal animate-lk-pop-in relative w-full max-w-[440px] rounded-3xl p-5 sm:p-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close setup"
          className="absolute right-3.5 top-3.5 w-9 h-9 rounded-full lk-btn-red border-2 border-[#ffd4d4] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5 text-white stroke-[2.6]" />
        </button>

        {/* Modal Title */}
        <div className="text-center mb-5 pr-6 pl-6">
          <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-wide text-[#ffe866] lk-text-shadow">
            PLAY WITH FRIENDS
          </h2>
          <p className="text-xs font-medium text-white/80 mt-1">
            Classic Offline Mode · Choose players and colors
          </p>
        </div>

        {/* Player Count Selector */}
        <div className="mb-5">
          <div className="text-xs font-semibold text-[#fde047] mb-2 text-center">
            Select Number of Players
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {([2, 3, 4] as const).map((count) => {
              const selected = playerCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setPlayerCount(count)}
                  className={`py-2.5 rounded-xl font-display font-bold text-base transition cursor-pointer border-2 ${
                    selected
                      ? 'lk-btn-gold text-[#4a2600] border-[#fff7c2]'
                      : 'bg-[#09285e] text-white/85 border-[#3868b8] hover:border-[#f7c948]/70'
                  }`}
                >
                  {count} Players
                </button>
              );
            })}
          </div>
        </div>

        {/* Player Names & Token Previews */}
        <div className="space-y-2.5 mb-6">
          {activeColors.map((color) => {
            const palette = COLOR_PALETTES[color];
            return (
              <div
                key={color}
                className="flex items-center gap-3 bg-[#09285e]/90 border border-[#3a68b8] rounded-2xl px-3 py-2"
              >
                <div className="w-10 h-10 flex items-center justify-center shrink-0">
                  <GlossyPawn color={color} size={28} />
                </div>
                <input
                  type="text"
                  maxLength={14}
                  value={names[color]}
                  onChange={(e) => setNames((prev) => ({ ...prev, [color]: e.target.value }))}
                  placeholder={palette.label}
                  aria-label={`${palette.label} player name`}
                  className="flex-1 min-w-0 bg-[#0d3478] border border-white/15 focus:border-[#f7c948] focus:outline-none rounded-xl px-3 py-2 text-sm font-semibold text-white placeholder:text-white/40"
                />
                <span
                  className="text-xs font-display font-bold px-2.5 py-1 rounded-lg text-white shrink-0"
                  style={{ backgroundColor: palette.primary }}
                >
                  {palette.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Start Button */}
        <button
          type="button"
          onClick={handleStart}
          className="lk-btn-green lk-shine-bar relative overflow-hidden w-full py-3.5 rounded-2xl border-2 border-[#fff3a6] font-display font-bold text-xl tracking-wider text-white lk-text-shadow hover:brightness-105 transition cursor-pointer"
        >
          PLAY
        </button>
      </div>
    </div>
  );
}
