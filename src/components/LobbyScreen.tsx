import {
  CalendarCheck,
  Crown,
  Dices,
  Download,
  Globe2,
  Heart,
  HelpCircle,
  Home,
  Mail,
  MessageCircle,
  Mic,
  Plus,
  Settings,
  ShoppingCart,
  Smartphone,
  Star,
  Sword,
  Target,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { DiamondGemIcon, GoldCoinIcon } from './LudoAssets';
import { LudoBlueprintBg } from './LudoBlueprintBg';
import { LudoKingWinterHero } from './LudoKingWinterHero';
import { PWAInstallButton } from './PWAInstallButton';

interface LobbyScreenProps {
  onOpenPlayWithFriends: () => void;
  onDummyAction: (label: string) => void;
  muted: boolean;
  onToggleMute: () => void;
}

/** Crisp snow-cap scalloped drip overlay for the Ludo King winter cards */
function SnowCapSvg() {
  return (
    <svg
      viewBox="0 0 120 22"
      preserveAspectRatio="none"
      className="absolute top-0 left-0 w-full h-4 pointer-events-none z-10"
      aria-hidden="true"
    >
      <path
        d="M0 0 H120 V9 C112 9 111 16 105 16 C99 16 97 8 90 8 C84 8 83 18 76 18 C70 18 68 9 61 9 C54 9 53 15 47 15 C41 15 39 7 32 7 C25 7 24 17 17 17 C10 17 9 9 0 9 Z"
        fill="#f0f7ff"
      />
      <path
        d="M0 0 H120 V5 C110 5 106 11 98 11 C89 11 85 5 76 5 C66 5 61 12 53 12 C45 12 40 5 31 5 C21 5 16 11 8 11 C4 11 2 8 0 7 Z"
        fill="#ffffff"
      />
    </svg>
  );
}

/** Subtle drifting winter snow dots matching the screenshot */
function SnowSpecks() {
  const dots = [
    [12, 18, 2.5], [28, 12, 1.8], [46, 22, 2.2], [72, 14, 2], [86, 28, 2.6],
    [16, 36, 1.8], [38, 34, 2.4], [64, 30, 1.6], [92, 42, 2], [8, 52, 2.2],
    [52, 48, 2], [82, 58, 1.8], [22, 68, 2.5], [76, 74, 2.2], [14, 82, 1.8],
  ];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {dots.map(([x, y, r], i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/45"
          style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2 }}
        />
      ))}
    </div>
  );
}

export function LobbyScreen({
  onOpenPlayWithFriends,
  onDummyAction,
  muted,
  onToggleMute,
}: LobbyScreenProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { isInstalled } = usePWAInstall();

  return (
    <div className="relative h-full w-full flex flex-col justify-between overflow-hidden select-none">
      {/* Same diagonal blue Ludo blueprint wallpaper + festive snow specks */}
      <LudoBlueprintBg />
      <SnowSpecks />

      {/* 1. EXACT LUDO KING TOP HEADER BAR */}
      <header
        className="relative z-20 shrink-0"
        style={{ paddingTop: 'max(0.25rem, env(safe-area-inset-top))' }}
      >
        <div className="relative bg-gradient-to-b from-[#1768c7] via-[#0d4da3] to-[#083578] border-b-[3px] border-[#f5c84c] px-2.5 py-2 flex items-center justify-between gap-2 shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
          {/* Left: Golden Avatar + Level Star */}
          <button
            type="button"
            onClick={() => onDummyAction('Profile')}
            className="relative flex items-center justify-center w-11 h-11 rounded-lg bg-gradient-to-b from-[#9ec5f8] to-[#3f72b5] border-[2.5px] border-[#f7d154] shadow-md cursor-pointer shrink-0"
          >
            <User className="w-7 h-7 text-[#1e3a5f] fill-[#d9a77c]" />
            {/* Tiny green dot */}
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22c55e] border border-[#064e3b]" />
            {/* Level 1 star badge */}
            <div className="absolute -bottom-2 -left-1.5 flex items-center justify-center">
              <Star className="w-5 h-5 text-[#fde047] fill-[#facc15] drop-shadow" />
              <span className="absolute text-[9px] font-black text-[#4a2600] leading-none">1</span>
            </div>
          </button>

          {/* Settings Gear (opens Sound + Install modal) + Envelope (Dummy) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Settings and Install"
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              <Settings className="w-6 h-6 text-white drop-shadow" />
            </button>
            <button
              type="button"
              onClick={() => onDummyAction('Messages')}
              aria-label="Messages"
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              <Mail className="w-6 h-6 text-[#fde047] fill-[#f5b920] drop-shadow" />
            </button>
          </div>

          {/* Diamonds Capsule (Dummy) */}
          <button
            type="button"
            onClick={() => onDummyAction('Diamonds')}
            className="flex items-center gap-1 bg-[#051e4a]/90 border border-[#38bdf8]/70 rounded-md pl-1 pr-0.5 py-0.5 cursor-pointer shrink-0"
          >
            <DiamondGemIcon size={17} />
            <span className="font-display font-bold text-xs text-white tabular-nums px-1">50</span>
            <span className="w-4 h-4 rounded-sm bg-[#22c55e] flex items-center justify-center text-white">
              <Plus className="w-3 h-3 stroke-[3]" />
            </span>
          </button>

          {/* Coins Capsule (Dummy) */}
          <button
            type="button"
            onClick={() => onDummyAction('Coins')}
            className="flex items-center gap-1 bg-[#051e4a]/90 border border-[#f5c84c]/70 rounded-md pl-1 pr-0.5 py-0.5 cursor-pointer shrink-0"
          >
            <GoldCoinIcon size={17} />
            <span className="font-display font-bold text-xs text-white tabular-nums px-1">2,550</span>
            <span className="w-4 h-4 rounded-sm bg-[#22c55e] flex items-center justify-center text-white">
              <Plus className="w-3 h-3 stroke-[3]" />
            </span>
          </button>

          {/* Shopping Cart (Dummy) */}
          <button
            type="button"
            onClick={() => onDummyAction('Store')}
            aria-label="Store"
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer shrink-0"
          >
            <ShoppingCart className="w-5 h-5 text-[#fde047] drop-shadow" />
          </button>
        </div>
      </header>

      {/* 2. MAIN VERTICAL LOBBY BODY */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-between px-2.5 pt-1 pb-2 overflow-y-auto">
        {/* Left Floating Icons Column (matching screenshot — all dummy except compact Install button!) */}
        <div className="absolute left-2 top-2 z-20 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => onDummyAction('Starter Offer')}
            className="flex flex-col items-center leading-none cursor-pointer hover:scale-105 transition"
          >
            <span className="font-display font-black text-base text-[#fde047] drop-shadow-[0_2px_2px_rgba(0,0,0,0.85)]">
              ₹25
            </span>
            <span className="text-[10px] font-bold text-white drop-shadow">Only</span>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('VIP Club')}
            className="w-10 h-10 rounded-full bg-gradient-to-b from-[#2b2000] to-[#0a0800] border-2 border-[#f7d154] flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition"
          >
            <span className="font-display font-black text-lg text-[#fde047]">K</span>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Ludo Live')}
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition"
          >
            <div className="px-1.5 py-0.5 rounded bg-[#ef4444] border border-white/60 text-[8px] font-black text-white leading-none shadow">
              LUDO
            </div>
            <div className="px-1.5 py-0.5 rounded-b bg-[#fde047] text-[8px] font-black text-[#4a2600] leading-none">
              LIVE
            </div>
          </button>

          {!isInstalled && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-lg bg-gradient-to-b from-[#4ae861] to-[#0c8a1f] border border-[#fff3a6] shadow-md cursor-pointer hover:brightness-105 transition"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span className="font-display font-bold text-[7.5px] text-white leading-none">INSTALL</span>
            </button>
          )}
        </div>

        {/* Top-left KING Free Dice label beside left icons */}
        <button
          type="button"
          onClick={() => onDummyAction('Free Dice')}
          className="absolute left-16 top-2 z-20 flex flex-col items-center leading-tight cursor-pointer hover:scale-105 transition"
        >
          <span className="font-display font-black text-sm text-[#ef4444] stroke-[#0a2552] drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
            KING
          </span>
          <span className="text-[9px] font-bold text-[#fde047] drop-shadow">Free Dice</span>
        </button>

        {/* Right Floating Icons Column (matching screenshot — all dummy) */}
        <div className="absolute right-2 top-1.5 z-20 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={() => onDummyAction('King Pass')}
            className="w-10 h-10 rounded-full bg-gradient-to-b from-[#781b1b] to-[#360808] border-2 border-[#f7d154] flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition"
          >
            <Crown className="w-5 h-5 text-[#fde047]" />
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Free Chest')}
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition"
          >
            <div className="w-9 h-8 rounded-lg bg-gradient-to-b from-[#38bdf8] to-[#0284c7] border-2 border-[#fde047] flex items-center justify-center shadow">
              <Crown className="w-4 h-4 text-[#fde047]" />
            </div>
            <span className="font-display font-black text-[9px] text-[#fde047] drop-shadow -mt-1">
              FREE
            </span>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Daily Mission')}
            className="w-9 h-9 rounded-full bg-white border-[3px] border-[#ef4444] flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition"
          >
            <Target className="w-5 h-5 text-[#ef4444]" />
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Dice Skins')}
            className="w-9 h-9 rounded-lg bg-gradient-to-b from-[#fde047] to-[#eab308] border-2 border-[#78350f] flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition"
          >
            <Dices className="w-5 h-5 text-[#4a2600]" />
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Help')}
            className="w-8 h-8 rounded-lg bg-[#0d4da3] border-2 border-[#fde047] flex items-center justify-center shadow-md cursor-pointer hover:scale-105 transition"
          >
            <HelpCircle className="w-5 h-5 text-[#fde047]" />
          </button>
        </div>

        {/* HERO: WINTER LUDO KING LOGO + BOARD + SANTA PAWNS */}
        <div className="w-full max-w-[330px] mt-10 shrink-0">
          <LudoKingWinterHero />
        </div>

        {/* ROW 1: 3-COLUMN GOLDEN MODE CARDS (ONLINE · TEAM UP · FRIENDS) */}
        <div className="w-full grid grid-cols-3 gap-2 px-1 shrink-0">
          {/* ONLINE (Dummy) */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => onDummyAction('Online')}
              className="relative w-full rounded-xl overflow-hidden border-[2.5px] border-[#f7cf45] shadow-[0_5px_12px_rgba(0,0,0,0.48)] cursor-pointer hover:brightness-105 active:scale-95 transition"
            >
              {/* Red PLAY NOW tag */}
              <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded-b-md bg-[#e11d24] text-[7.5px] font-display font-bold text-white whitespace-nowrap shadow">
                PLAY NOW
              </div>
              <div className="relative h-[64px] bg-gradient-to-b from-[#0b5cb8] to-[#083e85] flex items-center justify-center pt-2">
                <SnowCapSvg />
                <div className="flex items-center gap-1">
                  <div className="w-5 h-7 rounded bg-[#f5c84c] border border-[#78350f] -rotate-12" />
                  <Globe2 className="w-7 h-7 text-[#60a5fa] drop-shadow" />
                  <div className="w-5 h-7 rounded bg-[#f5c84c] border border-[#78350f] rotate-12" />
                </div>
              </div>
              <div className="bg-gradient-to-b from-[#ffe24d] to-[#e6a400] py-1.5 text-center border-t border-[#fff5a8]">
                <span className="font-display font-black text-[13px] text-white lk-text-shadow tracking-wide">
                  ONLINE
                </span>
              </div>
            </button>
            <div className="flex items-center gap-1 mt-1 text-[9.5px] font-semibold text-[#86efac]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              <span className="tabular-nums">Players: 152,708</span>
            </div>
          </div>

          {/* TEAM UP (Dummy) */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => onDummyAction('Team Up')}
              className="relative w-full rounded-xl overflow-hidden border-[2.5px] border-[#f7cf45] shadow-[0_5px_12px_rgba(0,0,0,0.48)] cursor-pointer hover:brightness-105 active:scale-95 transition"
            >
              <div className="relative h-[64px] bg-gradient-to-b from-[#0b5cb8] to-[#083e85] flex items-center justify-center pt-2">
                <SnowCapSvg />
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#0086c9] border-2 border-white shadow" />
                  <Sword className="w-7 h-7 text-[#cbd5e1] drop-shadow" />
                  <span className="w-3.5 h-3.5 rounded-full bg-[#ee1c24] border-2 border-white shadow" />
                </div>
              </div>
              <div className="bg-gradient-to-b from-[#ffe24d] to-[#e6a400] py-1.5 text-center border-t border-[#fff5a8]">
                <span className="font-display font-black text-[13px] text-white lk-text-shadow tracking-wide">
                  TEAM UP
                </span>
              </div>
            </button>
            <div className="flex items-center gap-1 mt-1 text-[9.5px] font-semibold text-[#86efac]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              <span className="tabular-nums">Players: 3,856</span>
            </div>
          </div>

          {/* FRIENDS (THE ONLY ACTIVE WORKING BUTTON!) */}
          <div className="flex flex-col items-center">
            <div className="relative w-full">
              {/* Green Mic badge on top-right matching screenshot */}
              <div className="absolute -top-2 -right-1.5 z-30 w-6 h-6 rounded-full bg-gradient-to-b from-[#4ade80] to-[#15803d] border-2 border-white flex items-center justify-center shadow pointer-events-none">
                <Mic className="w-3 h-3 text-white" />
              </div>
              <button
                type="button"
                onClick={onOpenPlayWithFriends}
                className="lk-shine-bar relative w-full rounded-xl overflow-hidden border-[3px] border-[#fff08a] shadow-[0_0_16px_rgba(255,220,70,0.65),0_5px_12px_rgba(0,0,0,0.5)] cursor-pointer hover:brightness-110 active:scale-95 transition"
              >
                <div className="relative h-[64px] bg-gradient-to-b from-[#0b5cb8] to-[#083e85] flex items-center justify-center pt-2">
                  <SnowCapSvg />
                  <div className="flex items-center gap-0.5">
                    <div className="w-5 h-7 rounded bg-[#f5c84c] border border-[#78350f] -rotate-12" />
                    <Heart className="w-7 h-7 text-[#ef4444] fill-[#dc2626] drop-shadow -mx-1 z-10" />
                    <div className="w-5 h-7 rounded bg-[#f5c84c] border border-[#78350f] rotate-12" />
                  </div>
                </div>
                <div className="bg-gradient-to-b from-[#ffe24d] to-[#e6a400] py-1.5 text-center border-t border-[#fff5a8]">
                  <span className="font-display font-black text-[13px] text-white lk-text-shadow tracking-wide">
                    FRIENDS
                  </span>
                </div>
              </button>
            </div>
            <div className="flex items-center gap-1 mt-1 text-[9.5px] font-semibold text-[#86efac]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
              <span className="tabular-nums">Players: 22,284</span>
            </div>
          </div>
        </div>

        {/* ROW 2: 2-COLUMN CENTERED GOLDEN CARDS (COMPUTER · PASS N PLAY — BOTH DUMMY) */}
        <div className="relative w-full flex items-center justify-center gap-3 px-4 shrink-0 mt-1">
          {/* Tiny pet house left badge matching screenshot */}
          <button
            type="button"
            onClick={() => onDummyAction('Pets')}
            className="absolute left-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-[#991b1b] border-2 border-[#fde047] flex flex-col items-center justify-center shadow cursor-pointer hover:scale-105 transition"
          >
            <Home className="w-5 h-5 text-[#fde047]" />
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Computer')}
            className="relative w-[124px] rounded-xl overflow-hidden border-[2.5px] border-[#f7cf45] shadow-[0_5px_12px_rgba(0,0,0,0.48)] cursor-pointer hover:brightness-105 active:scale-95 transition"
          >
            <div className="relative h-[58px] bg-gradient-to-b from-[#0b5cb8] to-[#083e85] flex items-center justify-center pt-2">
              <SnowCapSvg />
              <div className="w-9 h-9 rounded-md bg-gradient-to-b from-[#fde047] to-[#e6a400] border-2 border-[#4a2600] flex items-center justify-center font-display font-black text-sm text-[#4a2600] shadow">
                VS
              </div>
            </div>
            <div className="bg-gradient-to-b from-[#ffe24d] to-[#e6a400] py-1.5 text-center border-t border-[#fff5a8]">
              <span className="font-display font-black text-[13px] text-white lk-text-shadow tracking-wide">
                COMPUTER
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Pass N Play')}
            className="relative w-[124px] rounded-xl overflow-hidden border-[2.5px] border-[#f7cf45] shadow-[0_5px_12px_rgba(0,0,0,0.48)] cursor-pointer hover:brightness-105 active:scale-95 transition"
          >
            <div className="relative h-[58px] bg-gradient-to-b from-[#0b5cb8] to-[#083e85] flex items-center justify-center pt-2 gap-1.5">
              <SnowCapSvg />
              <User className="w-6 h-6 text-[#fde047] fill-[#facc15]" />
              <div className="w-4 h-3 bg-[#fde047] rotate-12 rounded-[2px]" />
              <User className="w-6 h-6 text-[#fde047] fill-[#facc15]" />
            </div>
            <div className="bg-gradient-to-b from-[#ffe24d] to-[#e6a400] py-1.5 text-center border-t border-[#fff5a8]">
              <span className="font-display font-black text-[13px] text-white lk-text-shadow tracking-wide">
                PASS N PLAY
              </span>
            </div>
          </button>
        </div>

        {/* ROW 3: 7 UP DOWN · TOURNAMENT · SNAKES & LADDERS (ALL DUMMY) */}
        <div className="w-full flex items-center justify-around px-3 shrink-0 mt-1">
          <button
            type="button"
            onClick={() => onDummyAction('7 Up Down')}
            className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#1768c7] to-[#0a3673] border-[2.5px] border-[#f7cf45] flex flex-col items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition"
          >
            <span className="font-display font-black text-xl text-[#fde047] leading-none">7</span>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Tournament')}
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition"
          >
            <Crown className="w-7 h-7 text-[#fde047] fill-[#f5b920] drop-shadow -mb-1.5 z-10" />
            <div className="px-3.5 py-1 rounded-lg bg-gradient-to-b from-[#0b4ca3] to-[#062452] border-2 border-[#f7cf45] shadow-lg">
              <span className="font-display font-black text-base tracking-wide text-[#fde047] lk-text-shadow">
                TOURNAMENT
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Snakes & Ladders')}
            className="w-12 h-12 rounded-2xl bg-gradient-to-b from-[#1768c7] to-[#0a3673] border-[2.5px] border-[#f7cf45] flex items-center justify-center shadow-lg cursor-pointer hover:scale-105 transition"
          >
            <Dices className="w-6 h-6 text-[#ef4444] fill-white" />
          </button>
        </div>

        {/* ROW 4: SEASON 29 | CLAIM BANNER (DUMMY) */}
        <button
          type="button"
          onClick={() => onDummyAction('Season 29 Rewards')}
          className="relative flex items-center justify-center mt-0.5 shrink-0 cursor-pointer hover:brightness-105 active:scale-95 transition"
        >
          <div className="relative z-10 -mr-4 w-12 h-12 rounded-xl bg-gradient-to-b from-[#a855f7] to-[#4c1d95] border-[2.5px] border-[#fde047] flex flex-col items-center justify-center shadow-lg leading-none">
            <span className="text-[7px] font-black text-white">SEASON</span>
            <span className="font-display font-black text-lg text-[#fde047]">29</span>
          </div>
          <div className="pl-7 pr-8 py-2 rounded-xl bg-gradient-to-b from-[#ffe24d] via-[#f7b500] to-[#c97e00] border-[2.5px] border-[#fff5a8] shadow-[0_5px_14px_rgba(0,0,0,0.45)]">
            <span className="font-display font-black text-lg tracking-wider text-[#522700]">
              CLAIM
            </span>
          </div>
        </button>

        {/* ROW 5: BOTTOM CORNER FLOATING FREE AD & SPIN (DUMMY) */}
        <div className="w-full flex items-end justify-between px-2 shrink-0 mt-1">
          <button
            type="button"
            onClick={() => onDummyAction('Watch Ad for Coins')}
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition"
          >
            <span className="font-display font-black text-[10px] text-[#fde047] drop-shadow">FREE</span>
            <div className="px-2 py-1 rounded-lg bg-gradient-to-b from-[#dc2626] to-[#7f1d1d] border-2 border-[#fde047] text-center shadow leading-none">
              <div className="text-[9px] font-black text-white">AD x5</div>
              <div className="text-[8px] font-bold text-[#fde047]">1000</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onDummyAction('Spin Wheel')}
            className="flex flex-col items-center cursor-pointer hover:scale-105 transition"
          >
            <div className="w-11 h-11 rounded-full bg-[conic-gradient(#fde047_0_45deg,#2563eb_45deg_90deg,#fde047_90deg_135deg,#2563eb_135deg_180deg,#fde047_180deg_225deg,#2563eb_225deg_270deg,#fde047_270deg_315deg,#2563eb_315deg_360deg)] border-[3px] border-[#f5c84c] flex items-center justify-center shadow-lg">
              <span className="bg-white rounded-full px-1 py-0.5 text-[7.5px] font-black text-[#0a2552] shadow">
                SPIN
              </span>
            </div>
          </button>
        </div>
      </main>

      {/* 3. EXACT 5-TAB BOTTOM NAVIGATION BAR (HOME · EVENT · ADDA · INVENTORY · SOCIAL) */}
      <footer
        className="relative z-20 shrink-0 bg-gradient-to-b from-[#114ea1] to-[#082657] border-t-2 border-[#3a7bd5] px-1 pt-1 shadow-[0_-6px_18px_rgba(0,0,0,0.45)]"
        style={{ paddingBottom: 'max(0.35rem, env(safe-area-inset-bottom))' }}
      >
        <nav className="grid grid-cols-5 items-end">
          {/* HOME (Active raised blue tab matching screenshot) */}
          <button
            type="button"
            onClick={() => onDummyAction('Home')}
            className="flex flex-col items-center justify-center gap-0.5 -mt-3 pt-2 pb-1.5 rounded-t-xl bg-gradient-to-b from-[#3b98ff] to-[#1159b8] border-t-2 border-x border-[#93c5fd] shadow-lg cursor-pointer"
          >
            <Home className="w-6 h-6 text-[#fde047] fill-[#f5b920]" />
            <span className="font-display font-black text-[10px] text-white tracking-wide">
              HOME
            </span>
          </button>

          {/* EVENT */}
          <button
            type="button"
            onClick={() => onDummyAction('Event')}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-white/90 hover:text-white cursor-pointer"
          >
            <CalendarCheck className="w-5 h-5 text-[#fde047]" />
            <span className="font-display font-bold text-[10px]">EVENT</span>
          </button>

          {/* ADDA (with red NEW badge) */}
          <button
            type="button"
            onClick={() => onDummyAction('Adda')}
            className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 text-white/90 hover:text-white cursor-pointer"
          >
            <span className="absolute top-0 left-1 px-1 rounded bg-[#ef4444] text-[7px] font-black text-white leading-tight">
              NEW
            </span>
            <Mic className="w-5 h-5 text-[#fde047]" />
            <span className="font-display font-bold text-[10px]">ADDA</span>
          </button>

          {/* INVENTORY */}
          <button
            type="button"
            onClick={() => onDummyAction('Inventory')}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-white/90 hover:text-white cursor-pointer"
          >
            <Dices className="w-5 h-5 text-[#fde047]" />
            <span className="font-display font-bold text-[10px]">INVENTORY</span>
          </button>

          {/* SOCIAL */}
          <button
            type="button"
            onClick={() => onDummyAction('Social')}
            className="flex flex-col items-center justify-center gap-0.5 py-1.5 text-white/90 hover:text-white cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 text-[#fde047]" />
            <span className="font-display font-bold text-[10px]">SOCIAL</span>
          </button>
        </nav>
      </footer>

      {/* SETTINGS & INSTALL MODAL (opened via top Settings gear or left INSTALL badge) */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041430]/75 backdrop-blur-xs"
          onClick={() => setSettingsOpen(false)}
        >
          <div
            className="lk-panel-royal animate-lk-pop-in relative w-full max-w-[340px] rounded-3xl p-5 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              aria-label="Close settings"
              className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full bg-[#09285e] border border-white/25 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display font-bold text-xl text-[#ffe866] mb-4">
              Settings
            </h3>
            <div className="space-y-3">
              <button
                type="button"
                onClick={onToggleMute}
                className="w-full py-2.5 rounded-xl bg-[#09285e] border-2 border-[#3563b0] font-display font-semibold text-sm text-white hover:border-[#f7c948] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4 text-white/80" /> : <Volume2 className="w-4 h-4 text-[#fde047]" />}
                Sound: {muted ? 'Off' : 'On'}
              </button>
              <PWAInstallButton variant="menu" />
              {isInstalled && (
                <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-300">
                  <Smartphone className="w-4 h-4" />
                  <span>App installed on this device</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
