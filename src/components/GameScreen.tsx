import {
  Check,
  Copy,
  ExternalLink,
  List,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BoardSnapshot,
  ControlState,
  RollHistoryEntry,
  createDefaultControlState,
} from '../types/control';
import {
  COLOR_PALETTES,
  GameSettings,
  HOME_PROGRESS,
  PlayerColor,
  PlayerConfig,
  PlayerRuntime,
  TurnPhase,
} from '../types/ludo';
import {
  acknowledgeBoardConsumption,
  createRoomChannel,
  fetchRoomState,
  pushBoardSnapshot,
  sendControlUpdate,
  subscribeRoomUpdates,
} from '../utils/controlChannel';
import {
  computeNextProgress,
  createInitialPlayers,
  findCapturedTokens,
  findNextPlayerIndex,
  getActivePlayerCount,
  getDistinctMoveRepresentative,
  getMovableTokenIds,
  getTokenCenterCoord,
  getUnfinishedCount,
  isCellSafe,
} from '../utils/ludoEngine';
import { soundEngine } from '../utils/sound';
import { DiceFace, GlossyPawn } from './LudoAssets';
import { LudoBlueprintBg } from './LudoBlueprintBg';
import { LudoBoard } from './LudoBoard';
import { PWAInstallButton } from './PWAInstallButton';

interface GameScreenProps {
  configs: PlayerConfig[];
  roomId: string;
  onBackToLobby: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

/** Iconic bouncing golden-orange pointer arrow next to active dice pod */
function ActiveTurnArrow({ direction }: { direction: 'left' | 'right' }) {
  return (
    <div
      className={`pointer-events-none flex items-center justify-center shrink-0 ${
        direction === 'left' ? 'animate-lk-arrow-left' : 'animate-lk-arrow-right'
      }`}
      aria-hidden="true"
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        className={`drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)] ${direction === 'right' ? 'rotate-180' : ''}`}
      >
        <defs>
          <linearGradient id="lkArrowGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF04D" />
            <stop offset="55%" stopColor="#FFA200" />
            <stop offset="100%" stopColor="#E65100" />
          </linearGradient>
        </defs>
        <path
          d="M 4 18 L 19 6 L 19 13 L 32 13 L 32 23 L 19 23 L 19 30 Z"
          fill="url(#lkArrowGrad)"
          stroke="#4A2500"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function GameScreen({
  configs,
  roomId,
  onBackToLobby,
  muted,
  onToggleMute,
}: GameScreenProps) {
  const [players, setPlayers] = useState<PlayerRuntime[]>(() => createInitialPlayers(configs));
  const [currentPlayerIdx, setCurrentPlayerIdx] = useState<number>(() => {
    const initial = createInitialPlayers(configs);
    const firstActive = initial.findIndex((p) => p.active);
    return firstActive >= 0 ? firstActive : 0;
  });

  const [phase, setPhase] = useState<TurnPhase>('WAIT_ROLL');
  const [diceValue, setDiceValue] = useState<number>(1);
  const [displayDiceValue, setDisplayDiceValue] = useState<number>(1);
  const [movableTokenIds, setMovableTokenIds] = useState<number[]>([]);
  const [turnBanner, setTurnBanner] = useState<string | null>(null);
  const [captureBurstCoord, setCaptureBurstCoord] = useState<{
    row: number;
    col: number;
    color: PlayerColor;
  } | null>(null);
  const [rollHistory, setRollHistory] = useState<RollHistoryEntry[]>([]);

  const [victoryOpen, setVictoryOpen] = useState(false);
  const [keepPlayingAfterFirst, setKeepPlayingAfterFirst] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [remoteModalOpen, setRemoteModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [controlState, setControlState] = useState<ControlState>(() => createDefaultControlState());

  const timeoutsRef = useRef<number[]>([]);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const handledCommandsRef = useRef<Set<string>>(new Set());
  const playersRef = useRef(players);
  const currentIdxRef = useRef(currentPlayerIdx);
  const phaseRef = useRef(phase);
  const diceRef = useRef(diceValue);
  const controlRef = useRef<ControlState>(controlState);
  const keepPlayingRef = useRef(keepPlayingAfterFirst);
  const historyRef = useRef(rollHistory);
  const victoryRef = useRef(victoryOpen);

  playersRef.current = players;
  currentIdxRef.current = currentPlayerIdx;
  phaseRef.current = phase;
  diceRef.current = diceValue;
  controlRef.current = controlState;
  keepPlayingRef.current = keepPlayingAfterFirst;
  historyRef.current = rollHistory;
  victoryRef.current = victoryOpen;

  const controllerUrl = (() => {
    const url = new URL(window.location.href);
    url.searchParams.set('controller', '1');
    url.searchParams.set('room', roomId);
    return url.toString();
  })();

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const showBanner = useCallback(
    (msg: string, duration = 1200) => {
      setTurnBanner(msg);
      schedule(() => {
        setTurnBanner((prev) => (prev === msg ? null : prev));
      }, duration);
    },
    [schedule]
  );

  const buildSnapshot = useCallback((): BoardSnapshot => {
    const cur = playersRef.current[currentIdxRef.current];
    return {
      roomId,
      activePlayerColor: cur.color,
      activePlayerName: cur.name,
      phase: phaseRef.current,
      lastDiceValue: diceRef.current,
      players: playersRef.current.map((p) => ({
        color: p.color,
        name: p.name,
        active: p.active,
        homeCount: p.tokens.filter((t) => t.progress >= HOME_PROGRESS).length,
        finishedRank: p.finishedRank,
      })),
      history: historyRef.current.slice(0, 12),
      updatedAt: Date.now(),
    };
  }, [roomId]);

  const resetMatch = useCallback(() => {
    clearAllTimers();
    const fresh = createInitialPlayers(configs);
    const firstActive = fresh.findIndex((p) => p.active);
    setPlayers(fresh);
    setCurrentPlayerIdx(firstActive >= 0 ? firstActive : 0);
    setPhase('WAIT_ROLL');
    setDiceValue(1);
    setDisplayDiceValue(1);
    setMovableTokenIds([]);
    setTurnBanner(null);
    setCaptureBurstCoord(null);
    setRollHistory([]);
    setVictoryOpen(false);
    setKeepPlayingAfterFirst(false);
    setMenuOpen(false);
    soundEngine.playClick();
  }, [clearAllTimers, configs]);

  const passTurn = useCallback((updatedPlayers?: PlayerRuntime[]) => {
    const list = updatedPlayers || playersRef.current;
    const curIdx = currentIdxRef.current;
    const nextIdx = findNextPlayerIndex(list, curIdx);
    setPlayers((prev) =>
      prev.map((p, i) => (i === curIdx ? { ...p, consecutiveSixes: 0 } : p))
    );
    setCurrentPlayerIdx(nextIdx);
    setMovableTokenIds([]);
    setPhase('WAIT_ROLL');
  }, []);

  const executeTokenMove = useCallback(
    (color: PlayerColor, tokenId: number) => {
      if (phaseRef.current !== 'WAIT_MOVE') return;
      const curIdx = currentIdxRef.current;
      const currentPlayer = playersRef.current[curIdx];
      if (!currentPlayer || currentPlayer.color !== color) return;

      const token = currentPlayer.tokens[tokenId];
      const rolled = diceRef.current;
      const targetProgress = computeNextProgress(token.progress, rolled);
      const isUnlock = token.progress === -1;

      setPhase('MOVING');
      setMovableTokenIds([]);

      const finalizeMove = (latestPlayers: PlayerRuntime[]) => {
        const mover = latestPlayers[curIdx];
        const movedToken = mover.tokens[tokenId];
        let bonusTurn = rolled === 6;

        const captured = findCapturedTokens(latestPlayers, color, movedToken.progress);
        let nextPlayers = latestPlayers;

        if (captured.length > 0) {
          bonusTurn = true;
          soundEngine.playCapture();
          const burst = getTokenCenterCoord(movedToken);
          setCaptureBurstCoord({ ...burst, color });
          schedule(() => setCaptureBurstCoord(null), 550);
          showBanner('CUT! Extra Turn!', 1300);

          nextPlayers = nextPlayers.map((p, pIdx) => {
            if (pIdx === curIdx) {
              return { ...p, captures: p.captures + captured.length };
            }
            const hitIds = captured.filter((c) => c.playerIndex === pIdx).map((c) => c.tokenId);
            if (hitIds.length === 0) return p;
            return {
              ...p,
              tokens: p.tokens.map((t) =>
                hitIds.includes(t.id) ? { ...t, progress: -1 } : t
              ),
            };
          });
        } else if (movedToken.progress === HOME_PROGRESS) {
          bonusTurn = true;
          soundEngine.playHomeReached();
          showBanner('HOME! Extra Turn!', 1300);
        } else if (!isUnlock && isCellSafe(color, movedToken.progress)) {
          soundEngine.playSafeStar();
        }

        const updatedMover = nextPlayers[curIdx];
        const allHome = updatedMover.tokens.every((t) => t.progress >= HOME_PROGRESS);
        let matchFinished = false;

        if (allHome && updatedMover.finishedRank === null) {
          const alreadyFinished = nextPlayers.filter((p) => p.finishedRank !== null).length;
          const rank = alreadyFinished + 1;
          nextPlayers = nextPlayers.map((p, i) =>
            i === curIdx ? { ...p, finishedRank: rank } : p
          );
          soundEngine.playVictory();
          bonusTurn = false;

          const activeCount = getActivePlayerCount(nextPlayers);
          const unfinished = getUnfinishedCount(nextPlayers);

          if (activeCount <= 2 || unfinished <= 1 || (!keepPlayingRef.current && rank === 1)) {
            matchFinished = true;
          } else {
            showBanner(`${updatedMover.name} finished #${rank}!`, 1800);
          }
        }

        setPlayers(nextPlayers);

        if (matchFinished) {
          const unfinishedLeft = nextPlayers.filter((p) => p.active && p.finishedRank === null);
          if (unfinishedLeft.length === 1) {
            const lastRank = nextPlayers.filter((p) => p.finishedRank !== null).length + 1;
            const lastColor = unfinishedLeft[0].color;
            setPlayers((prev) =>
              prev.map((p) => (p.color === lastColor ? { ...p, finishedRank: lastRank } : p))
            );
          }
          schedule(() => setVictoryOpen(true), 420);
          return;
        }

        if (bonusTurn) {
          setPhase('WAIT_ROLL');
        } else {
          schedule(() => passTurn(nextPlayers), 240);
        }
      };

      if (isUnlock) {
        soundEngine.playUnlock();
        const nextPlayers = playersRef.current.map((p, i) =>
          i === curIdx
            ? {
                ...p,
                tokens: p.tokens.map((t) =>
                  t.id === tokenId ? { ...t, progress: 0 } : t
                ),
              }
            : p
        );
        setPlayers(nextPlayers);
        schedule(() => finalizeMove(nextPlayers), 210);
        return;
      }

      const startProg = token.progress;
      const steps = targetProgress - startProg;
      for (let s = 1; s <= steps; s++) {
        schedule(() => {
          soundEngine.playStep(s - 1);
          const nextProg = startProg + s;
          const steppedPlayers = playersRef.current.map((p, i) =>
            i === curIdx
              ? {
                  ...p,
                  tokens: p.tokens.map((t) =>
                    t.id === tokenId ? { ...t, progress: nextProg } : t
                  ),
                }
              : p
          );
          setPlayers(steppedPlayers);
          if (s === steps) {
            schedule(() => finalizeMove(steppedPlayers), 140);
          }
        }, s * 145);
      }
    },
    [passTurn, schedule, showBanner]
  );

  const rollDice = useCallback(
    (directForced?: number, commandId?: string) => {
      if (phaseRef.current !== 'WAIT_ROLL' || victoryRef.current) return;

      const curIdx = currentIdxRef.current;
      const activePlayer = playersRef.current[curIdx];
      const ctrl = controlRef.current;
      const settings: GameSettings = ctrl.settings;

      let outcome: number;
      let forced = false;
      let consumedSource: 'armed' | 'queue' | 'player' | undefined;

      if (directForced && directForced >= 1 && directForced <= 6) {
        outcome = directForced;
        forced = true;
      } else if (ctrl.queue.length > 0) {
        outcome = ctrl.queue[0];
        forced = true;
        consumedSource = 'queue';
        setControlState((prev) => ({ ...prev, queue: prev.queue.slice(1) }));
      } else if (ctrl.perPlayerArmed[activePlayer.color]) {
        outcome = ctrl.perPlayerArmed[activePlayer.color]!;
        forced = true;
        consumedSource = 'player';
        setControlState((prev) => ({
          ...prev,
          perPlayerArmed: { ...prev.perPlayerArmed, [activePlayer.color]: null },
        }));
      } else if (ctrl.armedValue !== null) {
        outcome = ctrl.armedValue;
        forced = true;
        consumedSource = 'armed';
        setControlState((prev) => ({ ...prev, armedValue: null }));
      } else {
        outcome = Math.floor(Math.random() * 6) + 1;
      }

      if (commandId || consumedSource) {
        acknowledgeBoardConsumption(
          roomId,
          { commandId, consumedSource, playerColor: activePlayer.color },
          channelRef.current
        );
      }

      setPhase('ROLLING');
      setMovableTokenIds([]);
      soundEngine.playDiceRoll();

      const cycleTimes = [60, 125, 190, 260, 330, 400];
      cycleTimes.forEach((delay) => {
        schedule(() => {
          setDisplayDiceValue(Math.floor(Math.random() * 6) + 1);
        }, delay);
      });

      schedule(() => {
        setDiceValue(outcome);
        setDisplayDiceValue(outcome);

        const latestIdx = currentIdxRef.current;
        const player = playersRef.current[latestIdx];
        const newConsec = outcome === 6 ? player.consecutiveSixes + 1 : 0;

        setRollHistory((prev) =>
          [
            {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              color: player.color,
              name: player.name,
              value: outcome,
              forced,
              timestamp: Date.now(),
            },
            ...prev,
          ].slice(0, 12)
        );

        const statsPlayers = playersRef.current.map((p, i) =>
          i === latestIdx
            ? {
                ...p,
                sixesRolled: outcome === 6 ? p.sixesRolled + 1 : p.sixesRolled,
                consecutiveSixes: newConsec,
              }
            : p
        );
        setPlayers(statsPlayers);

        if (settings.enforceThreeSixes && newConsec >= 3) {
          soundEngine.playForfeit();
          showBanner('Three 6s — Turn Forfeited!', 1200);
          setPhase('PASSING');
          schedule(() => passTurn(statsPlayers), 850);
          return;
        }

        const updatedPlayer = statsPlayers[latestIdx];
        const movable = getMovableTokenIds(updatedPlayer, outcome);

        if (movable.length === 0) {
          setPhase('PASSING');
          showBanner('No Valid Move', 850);
          schedule(() => passTurn(statsPlayers), 750);
          return;
        }

        setMovableTokenIds(movable);
        setPhase('WAIT_MOVE');

        if (settings.autoMoveSingle) {
          const singleId = getDistinctMoveRepresentative(updatedPlayer, movable);
          if (singleId !== null) {
            schedule(() => {
              if (phaseRef.current === 'WAIT_MOVE' && currentIdxRef.current === latestIdx) {
                executeTokenMove(updatedPlayer.color, singleId);
              }
            }, 340);
          }
        }
      }, 470);
    },
    [executeTokenMove, passTurn, roomId, schedule, showBanner]
  );

  const applyRemoteControl = useCallback(
    (incoming: ControlState) => {
      setControlState((prev) => (incoming.updatedAt >= prev.updatedAt ? incoming : prev));
      const cmd = incoming.pendingCommand;
      if (cmd && cmd.type === 'ROLL_NOW' && !handledCommandsRef.current.has(cmd.id)) {
        handledCommandsRef.current.add(cmd.id);
        if (phaseRef.current === 'WAIT_ROLL' && !victoryRef.current) {
          rollDice(cmd.value, cmd.id);
        } else {
          acknowledgeBoardConsumption(roomId, { commandId: cmd.id }, channelRef.current);
        }
      }
    },
    [rollDice, roomId]
  );

  useEffect(() => {
    const channel = createRoomChannel(roomId);
    channelRef.current = channel;

    const unsub = subscribeRoomUpdates(roomId, channel, (msg) => {
      if (msg.kind === 'CONTROL_UPDATE' && msg.control) {
        applyRemoteControl(msg.control);
      }
    });

    fetchRoomState(roomId).then((res) => {
      applyRemoteControl(res.control);
    });

    pushBoardSnapshot(roomId, buildSnapshot(), channel);
    const pollId = window.setInterval(async () => {
      const res = await fetchRoomState(roomId);
      applyRemoteControl(res.control);
    }, 750);

    const heartbeatId = window.setInterval(() => {
      pushBoardSnapshot(roomId, buildSnapshot(), channel);
    }, 2000);

    return () => {
      window.clearInterval(pollId);
      window.clearInterval(heartbeatId);
      unsub();
      channel?.close();
      channelRef.current = null;
    };
  }, [applyRemoteControl, buildSnapshot, roomId]);

  useEffect(() => {
    pushBoardSnapshot(roomId, buildSnapshot(), channelRef.current);
  }, [players, currentPlayerIdx, phase, diceValue, rollHistory, roomId, buildSnapshot]);

  // Silent keyboard controls (1-6 arm, R random, Space roll, C separate control panel modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;

      if (e.key >= '1' && e.key <= '6') {
        const val = Number(e.key);
        sendControlUpdate(roomId, { armedValue: val }, channelRef.current).then(setControlState);
        return;
      }

      if (e.key === '0' || e.key.toLowerCase() === 'r') {
        sendControlUpdate(roomId, { armedValue: null, queue: [] }, channelRef.current).then(
          setControlState
        );
        return;
      }

      if (e.key.toLowerCase() === 'c') {
        setMenuOpen(false);
        setRemoteModalOpen((v) => !v);
        return;
      }

      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (!victoryOpen && !menuOpen && !remoteModalOpen) {
          rollDice();
        }
        return;
      }

      if (e.key === 'Escape') {
        if (remoteModalOpen) {
          setRemoteModalOpen(false);
        } else if (menuOpen) {
          setMenuOpen(false);
        } else if (!victoryOpen) {
          setMenuOpen(true);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, remoteModalOpen, rollDice, roomId, victoryOpen]);

  const handleCopyControllerLink = async () => {
    try {
      await navigator.clipboard.writeText(controllerUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1600);
    } catch {
      // Ignore
    }
  };

  const activePlayer = players[currentPlayerIdx];
  const getPlayerByColor = (color: PlayerColor) => players.find((p) => p.color === color)!;

  /** Authentic Ludo King pink+gold dice pod fused to small blue pin tab */
  const renderDicePod = (color: PlayerColor, side: 'left' | 'right') => {
    const player = getPlayerByColor(color);
    const isTurn = activePlayer.color === color && player.active && player.finishedRank === null;
    const isRollingThis = isTurn && phase === 'ROLLING';
    const canRollThis = isTurn && phase === 'WAIT_ROLL' && !victoryOpen;

    if (!player.active) {
      return <div className="w-[126px] sm:w-[144px] h-[66px] sm:h-[74px] opacity-0" />;
    }

    const pinBadge = (
      <div
        className={`lk-dice-pod-pin w-[44px] sm:w-[50px] h-[54px] sm:h-[60px] flex items-center justify-center shrink-0 ${
          side === 'left' ? 'rounded-l-lg border-r-0' : 'rounded-r-lg border-l-0'
        }`}
      >
        <GlossyPawn color={color} size={28} />
      </div>
    );

    const diceSlot = (
      <button
        type="button"
        disabled={!canRollThis}
        onClick={() => rollDice()}
        aria-label={`Roll dice for ${player.name}`}
        className={`lk-dice-pod-box relative w-[72px] sm:w-[82px] h-[68px] sm:h-[76px] rounded-xl flex items-center justify-center shrink-0 transition ${
          canRollThis ? 'cursor-pointer hover:brightness-105 active:scale-95' : 'cursor-default'
        }`}
      >
        {isTurn && (
          <DiceFace
            value={displayDiceValue}
            size={50}
            rolling={isRollingThis}
            accentColor="#B8BCC4"
          />
        )}
      </button>
    );

    const showArrow = isTurn && phase === 'WAIT_ROLL';

    return (
      <div className="flex items-center gap-2">
        {side === 'left' ? (
          <>
            <div className="flex items-center">
              {pinBadge}
              {diceSlot}
            </div>
            {showArrow && <ActiveTurnArrow direction="left" />}
          </>
        ) : (
          <>
            {showArrow && <ActiveTurnArrow direction="right" />}
            <div className="flex items-center">
              {diceSlot}
              {pinBadge}
            </div>
          </>
        )}
      </div>
    );
  };

  const rankedPlayers = players
    .filter((p) => p.active)
    .slice()
    .sort((a, b) => {
      const ra = a.finishedRank ?? 99;
      const rb = b.finishedRank ?? 99;
      if (ra !== rb) return ra - rb;
      const ah = a.tokens.filter((t) => t.progress >= HOME_PROGRESS).length;
      const bh = b.tokens.filter((t) => t.progress >= HOME_PROGRESS).length;
      return bh - ah;
    });

  return (
    <div className="relative h-full w-full flex flex-col items-center justify-center overflow-hidden select-none">
      {/* Diagonal translucent blue Ludo boards wallpaper matching screenshot */}
      <LudoBlueprintBg />

      {/* CENTERED EXACT LUDO KING PLAYFIELD (Vertical Portrait — Edge-to-Edge Board matching screenshot) */}
      <main className="relative z-10 w-full flex-1 flex flex-col items-center justify-center px-0.5 py-2">
        <div className="w-full max-w-[min(100%,calc(100dvh-230px))] flex flex-col gap-3">
          {/* Top Dice Pods: Red (Top-Left) & Green (Top-Right) */}
          <div className="w-full flex items-center justify-between px-3 sm:px-5">
            {renderDicePod('red', 'left')}
            {renderDicePod('green', 'right')}
          </div>

          {/* Board */}
          <div className="relative w-full">
            <LudoBoard
              players={players}
              activePlayerColor={activePlayer.color}
              movableTokenIds={movableTokenIds}
              canSelectToken={phase === 'WAIT_MOVE' && !victoryOpen}
              onTokenClick={executeTokenMove}
              captureBurstCoord={captureBurstCoord}
            />

            {turnBanner && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
                <div className="animate-lk-pop-in px-5 py-2 rounded-2xl bg-[#08214f]/95 border-2 border-[#fde047] shadow-[0_10px_28px_rgba(0,0,0,0.65)] font-display font-bold text-base sm:text-xl text-[#ffe866] lk-text-shadow whitespace-nowrap">
                  {turnBanner}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Dice Pods: Blue (Bottom-Left) & Yellow (Bottom-Right) */}
          <div className="w-full flex items-center justify-between px-3 sm:px-5">
            {renderDicePod('blue', 'left')}
            {renderDicePod('yellow', 'right')}
          </div>
        </div>
      </main>

      {/* BOTTOM-LEFT CIRCULAR GOLDEN MENU BUTTON (Exact screenshot icon) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          setMenuOpen(true);
        }}
        aria-label="Open menu"
        style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        className="lk-menu-orb absolute left-4 z-20 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition"
      >
        <List className="w-6 h-6 text-[#f7ca2c] stroke-[3]" />
      </button>

      {/* BOTTOM-RIGHT STYLIZED NO ADS DUMMY BADGE (Matches screenshot) */}
      <button
        type="button"
        onClick={() => {
          soundEngine.playDummyTap();
          showBanner('Offline Mode · No Ads', 1000);
        }}
        aria-label="No Ads"
        style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
        className="absolute right-4 z-20 w-14 h-14 rounded-full flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]"
      >
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <linearGradient id="lkNoAdsRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff4d6d" />
              <stop offset="100%" stopColor="#9b1239" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="40" r="34" fill="url(#lkNoAdsRed)" stroke="#e11d48" strokeWidth="6" />
          <line x1="16" y1="16" x2="64" y2="64" stroke="#f43f5e" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
          <text
            x="40"
            y="34"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="19"
            fill="#FFFFFF"
            stroke="#1e293b"
            strokeWidth="3.5"
            paintOrder="stroke"
          >
            NO
          </text>
          <text
            x="40"
            y="55"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="700"
            fontSize="21"
            fill="#FFFFFF"
            stroke="#1e293b"
            strokeWidth="3.5"
            paintOrder="stroke"
            transform="rotate(-8 40 48)"
          >
            ADS
          </text>
        </svg>
      </button>

      {/* MATCH MENU MODAL (opened by bottom-left golden button) */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041430]/75 backdrop-blur-xs"
          onClick={() => setMenuOpen(false)}
        >
          <div
            className="lk-panel-royal animate-lk-pop-in relative w-full max-w-[360px] rounded-3xl p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full bg-[#09285e] border border-white/25 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display font-bold text-2xl text-[#ffe866] lk-text-shadow mb-4">
              Menu
            </h3>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="lk-btn-green w-full py-2.5 rounded-xl border-2 border-[#fff3a6] font-display font-bold text-base text-white cursor-pointer"
              >
                Resume Game
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setRemoteModalOpen(true);
                }}
                className="lk-btn-blue w-full py-2.5 rounded-xl border-2 border-[#99dcff] font-display font-bold text-sm text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Separate Dice Control Panel
              </button>
              <PWAInstallButton variant="menu" />
              <button
                type="button"
                onClick={onToggleMute}
                className="w-full py-2.5 rounded-xl bg-[#09285e] border-2 border-[#3563b0] font-display font-semibold text-sm text-white hover:border-[#f7c948] flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4 text-white/80" /> : <Volume2 className="w-4 h-4 text-[#fde047]" />}
                Sound: {muted ? 'Off' : 'On'}
              </button>
              <button
                type="button"
                onClick={resetMatch}
                className="lk-btn-gold w-full py-2.5 rounded-xl border-2 border-[#fff7c2] font-display font-bold text-sm text-[#4a2600] flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Restart Match
              </button>
              <button
                type="button"
                onClick={onBackToLobby}
                className="w-full py-2.5 rounded-xl bg-[#09285e] border-2 border-[#3563b0] font-display font-semibold text-sm text-white hover:border-[#f7c948] transition cursor-pointer"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SEPARATE CONTROL PANEL LINK MODAL */}
      {remoteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041430]/75 backdrop-blur-xs"
          onClick={() => setRemoteModalOpen(false)}
        >
          <div
            className="lk-panel-royal animate-lk-pop-in relative w-full max-w-[420px] rounded-3xl p-5 sm:p-6 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setRemoteModalOpen(false)}
              aria-label="Close"
              className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full bg-[#09285e] border border-white/25 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#ffe866] lk-text-shadow mb-1 pr-8">
              Separate Control Panel
            </h3>
            <p className="text-xs text-white/80 mb-4">
              Open the dice controller in another browser tab or on your phone so this screen stays completely authentic.
            </p>

            <div className="rounded-2xl bg-[#08214f] border border-[#3a68b8] px-4 py-3 mb-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-white/60">Room Code</div>
                <div className="font-mono font-bold text-2xl tracking-[0.22em] text-[#fde047]">
                  {roomId}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyControllerLink}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#164ea3] hover:bg-[#1e60c4] border border-[#f7c948]/70 text-xs font-semibold text-white transition cursor-pointer shrink-0"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                {copiedLink ? 'Copied!' : 'Copy Link'}
              </button>
            </div>

            <div className="rounded-xl bg-[#06183a] border border-white/10 px-3 py-2 mb-4 text-[11px] text-white/75 font-mono break-all">
              {controllerUrl}
            </div>

            <a
              href={controllerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lk-btn-green w-full py-3 rounded-2xl border-2 border-[#fff3a6] font-display font-bold text-base text-white flex items-center justify-center gap-2 hover:brightness-105 transition"
            >
              <ExternalLink className="w-4 h-4" />
              Open Control Panel
            </a>

            <p className="text-[11px] text-white/60 text-center mt-3">
              Shortcut: Press C anytime to open this · Keys 1–6 still silently lock rolls
            </p>
          </div>
        </div>
      )}

      {/* VICTORY MODAL */}
      {victoryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041430]/80 backdrop-blur-xs">
          <div className="lk-panel-royal animate-lk-pop-in w-full max-w-[420px] rounded-3xl p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-b from-[#ffe766] to-[#d98a00] border-4 border-white flex items-center justify-center shadow-lg">
              <Trophy className="w-8 h-8 text-[#4a2600]" />
            </div>
            <h2 className="font-display font-bold text-3xl text-[#ffe866] lk-text-shadow mb-1">
              {rankedPlayers[0]?.name} Wins!
            </h2>
            <p className="text-xs text-white/80 mb-5">Match Standings</p>

            <div className="space-y-2 mb-6 text-left">
              {rankedPlayers.map((p, idx) => (
                <div
                  key={p.color}
                  className="flex items-center justify-between gap-3 bg-[#09285e]/90 border border-[#3a68b8] rounded-2xl px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-display font-bold text-sm text-[#fde047] tabular-nums w-6">
                      #{idx + 1}
                    </span>
                    <GlossyPawn color={p.color} size={22} />
                    <span className="font-display font-bold text-sm text-white truncate">
                      {p.name}
                    </span>
                  </div>
                  <div className="text-[11px] text-white/75 tabular-nums whitespace-nowrap shrink-0">
                    Cuts {p.captures} · 6s {p.sixesRolled}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              {getUnfinishedCount(players) > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setKeepPlayingAfterFirst(true);
                    setVictoryOpen(false);
                    passTurn(players);
                  }}
                  className="lk-btn-blue w-full py-2.5 rounded-xl border-2 border-[#99dcff] font-display font-bold text-base text-white cursor-pointer"
                >
                  Continue for 2nd Place
                </button>
              )}
              <button
                type="button"
                onClick={resetMatch}
                className="lk-btn-green w-full py-3 rounded-xl border-2 border-[#fff3a6] font-display font-bold text-lg text-white cursor-pointer"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={onBackToLobby}
                className="w-full py-2 rounded-xl bg-[#09285e] border border-[#3563b0] font-display font-semibold text-sm text-white/90 hover:border-[#f7c948] transition cursor-pointer"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
