import {
  ArrowLeft,
  Check,
  Copy,
  Dices,
  History,
  Play,
  Plus,
  Shuffle,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BoardSnapshot,
  ControlState,
  createDefaultControlState,
} from '../types/control';
import { COLOR_PALETTES, PlayerColor } from '../types/ludo';
import {
  createRoomChannel,
  fetchRoomState,
  sendControlUpdate,
  subscribeRoomUpdates,
} from '../utils/controlChannel';
import { DiceFace } from './LudoAssets';

interface RemoteControllerViewProps {
  initialRoomId: string;
}

const PHASE_LABELS: Record<BoardSnapshot['phase'], string> = {
  WAIT_ROLL: 'Waiting to Roll',
  ROLLING: 'Dice Rolling',
  WAIT_MOVE: 'Picking Token',
  MOVING: 'Token Moving',
  PASSING: 'Switching Turn',
};

export function RemoteControllerView({ initialRoomId }: RemoteControllerViewProps) {
  const [roomInput, setRoomInput] = useState(initialRoomId.toUpperCase());
  const [roomId, setRoomId] = useState(initialRoomId.toUpperCase());
  const [board, setBoard] = useState<BoardSnapshot | null>(null);
  const [control, setControl] = useState<ControlState>(() => createDefaultControlState());
  const [serverConnected, setServerConnected] = useState(false);
  const [copied, setCopied] = useState(false);
  const [justTriggered, setJustTriggered] = useState<string | null>(null);

  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const channel = createRoomChannel(roomId);
    channelRef.current = channel;

    let cancelled = false;

    const load = async () => {
      const state = await fetchRoomState(roomId);
      if (cancelled) return;
      if (state.board) setBoard(state.board);
      setControl(state.control);
      setServerConnected(state.serverConnected);
    };

    load();

    const unsub = subscribeRoomUpdates(roomId, channel, (msg) => {
      if (msg.kind === 'BOARD_UPDATE' && msg.board) {
        setBoard(msg.board);
      }
      if (msg.kind === 'CONTROL_UPDATE' && msg.control) {
        setControl(msg.control);
      }
    });

    const interval = window.setInterval(load, 900);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      unsub();
      channel?.close();
      channelRef.current = null;
    };
  }, [roomId]);

  const flashFeedback = useCallback((text: string) => {
    setJustTriggered(text);
    window.setTimeout(() => {
      setJustTriggered((prev) => (prev === text ? null : prev));
    }, 1100);
  }, []);

  const applyPatch = useCallback(
    async (patch: Parameters<typeof sendControlUpdate>[1], feedbackText?: string) => {
      const updated = await sendControlUpdate(roomId, patch, channelRef.current);
      setControl(updated);
      if (feedbackText) flashFeedback(feedbackText);
    },
    [flashFeedback, roomId]
  );

  const handleJoinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
    if (cleaned.length >= 3) {
      setRoomId(cleaned);
      setRoomInput(cleaned);
      const url = new URL(window.location.href);
      url.searchParams.set('controller', '1');
      url.searchParams.set('room', cleaned);
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleArmNumber = (num: number) => {
    const nextVal = control.armedValue === num ? null : num;
    applyPatch({ armedValue: nextVal }, nextVal ? `Next roll set to ${num}` : 'Reset to random');
  };

  const handleRollNow = (num?: number) => {
    applyPatch(
      { action: 'ROLL_NOW', value: num },
      num ? `Rolling ${num} on board` : 'Rolling on board'
    );
  };

  const handleSetPlayerForced = (color: PlayerColor, val: number | null) => {
    applyPatch(
      { perPlayerArmed: { [color]: val } },
      val ? `${COLOR_PALETTES[color].label} locked to ${val}` : `${COLOR_PALETTES[color].label} set to random`
    );
  };

  const handleAddQueue = (num: number) => {
    const nextQueue = [...control.queue, num].slice(0, 12);
    applyPatch({ queue: nextQueue }, `Queued ${num}`);
  };

  const handlePopQueue = () => {
    applyPatch({ queue: control.queue.slice(0, -1) });
  };

  const handleClearAll = () => {
    applyPatch(
      {
        armedValue: null,
        queue: [],
        perPlayerArmed: { red: null, green: null, yellow: null, blue: null },
      },
      'All overrides cleared'
    );
  };

  const handleCopyBoardLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('controller');
      url.searchParams.set('room', roomId);
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Keyboard shortcuts directly on the controller panel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key >= '1' && e.key <= '6') {
        handleArmNumber(Number(e.key));
      } else if (e.key === '0' || e.key.toLowerCase() === 'r') {
        handleClearAll();
      } else if (e.key === ' ') {
        e.preventDefault();
        handleRollNow(control.armedValue ?? undefined);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const activeColor = board?.activePlayerColor ?? 'red';
  const activePalette = COLOR_PALETTES[activeColor];
  const playerOverride = board ? control.perPlayerArmed[activeColor] ?? null : null;
  const effectiveNext =
    control.queue.length > 0
      ? control.queue[0]
      : playerOverride !== null
      ? playerOverride
      : control.armedValue;

  const isBoardRecent = Boolean(board && Date.now() - board.updatedAt < 6000);
  const canRemoteRoll = Boolean(board && board.phase === 'WAIT_ROLL');

  return (
    <div className="min-h-full w-full bg-[#0b1120] text-slate-100">
      <div className="w-full px-4 py-5 space-y-4">
        {/* TOP HEADER */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Dices className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight truncate">
                Dice Control Panel
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  {serverConnected || isBoardRecent ? (
                    <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <WifiOff className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  {isBoardRecent ? 'Board Linked' : serverConnected ? 'Waiting for Board' : 'Local Tab Sync'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Room {roomId}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <form onSubmit={handleJoinRoom} className="flex items-center gap-1.5">
              <input
                type="text"
                value={roomInput}
                maxLength={12}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                aria-label="Room code"
                className="w-24 bg-slate-900 border border-slate-700 focus:border-amber-400 focus:outline-none rounded-lg px-2.5 py-2 text-xs font-mono font-bold tracking-widest text-white uppercase"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition cursor-pointer"
              >
                Switch
              </button>
            </form>

            <button
              type="button"
              onClick={handleCopyBoardLink}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Board Link'}
            </button>

            <a
              href={`/?room=${encodeURIComponent(roomId)}`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Game
            </a>
          </div>
        </header>

        {/* Feedback Banner */}
        {justTriggered && (
          <div className="px-4 py-2 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-200 text-xs font-semibold text-center">
            {justTriggered}
          </div>
        )}

        {/* LIVE BOARD STATUS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className="md:col-span-2 rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-400">Active Turn</p>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: board ? activePalette.primary : '#475569' }}
                  />
                  <span className="font-display font-bold text-xl text-white">
                    {board ? board.activePlayerName : 'Open a game match'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {board
                    ? `${PHASE_LABELS[board.phase]} · Last roll ${board.lastDiceValue}`
                    : `Start Play with Friends with room ${roomId} to sync live`}
                </p>
              </div>
              {board && (
                <DiceFace
                  value={effectiveNext ?? board.lastDiceValue}
                  size={56}
                  accentColor={effectiveNext ? '#f59e0b' : activePalette.primary}
                />
              )}
            </div>

            {board && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-slate-800">
                {board.players
                  .filter((p) => p.active)
                  .map((p) => {
                    const isTurn = p.color === board.activePlayerColor && p.finishedRank === null;
                    const forced = control.perPlayerArmed[p.color] ?? null;
                    return (
                      <div
                        key={p.color}
                        className={`rounded-xl px-2.5 py-2 border text-xs ${
                          isTurn
                            ? 'bg-slate-800 border-amber-400/70'
                            : 'bg-slate-950/60 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: COLOR_PALETTES[p.color].primary }}
                          />
                          <span className="font-semibold text-white truncate">{p.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          Home {p.homeCount}/4
                          {forced ? ` · Next: ${forced}` : ''}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Next Outcome</p>
              <p className="font-display font-bold text-3xl text-amber-300 tabular-nums mt-1">
                {effectiveNext !== null ? effectiveNext : 'Random'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {control.queue.length > 0
                  ? `From queue (${control.queue.length} left)`
                  : playerOverride !== null
                  ? `Locked for ${board?.activePlayerName}`
                  : control.armedValue !== null
                  ? 'Single next roll lock'
                  : 'Fair random 1–6 roll'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearAll}
              className="mt-4 w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Reset All to Random
            </button>
          </div>
        </section>

        {/* PRIMARY NEXT ROLL PAD + REMOTE TRIGGER */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg text-white">Force Next Roll</h2>
              <p className="text-xs text-slate-400">
                Tap a number to lock the next dice face, or trigger an instant roll on the board.
              </p>
            </div>
            <span className="text-xs text-slate-400">Keys 1–6 · Space Roll · R Random</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {[1, 2, 3, 4, 5, 6].map((num) => {
              const selected = control.armedValue === num;
              return (
                <div key={num} className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleArmNumber(num)}
                    className={`h-16 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${
                      selected
                        ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                        : 'bg-slate-950 border-slate-700 hover:border-amber-400/70 text-white'
                    }`}
                  >
                    <DiceFace value={num} size={42} accentColor={selected ? '#92400e' : '#64748b'} />
                  </button>
                  <button
                    type="button"
                    disabled={!canRemoteRoll}
                    onClick={() => handleRollNow(num)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition ${
                      canRemoteRoll
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                        : 'bg-slate-800/70 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Roll {num}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* PER-PLAYER OVERRIDES + SEQUENCE QUEUE */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Per-Player Forced Roll */}
          <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
            <div>
              <h2 className="font-display font-bold text-base text-white">Per-Player Next Roll</h2>
              <p className="text-xs text-slate-400">
                Preset a specific upcoming roll for any individual player color.
              </p>
            </div>
            <div className="space-y-2.5">
              {(['red', 'green', 'yellow', 'blue'] as PlayerColor[]).map((color) => {
                const pal = COLOR_PALETTES[color];
                const matching = board?.players.find((p) => p.color === color);
                const lockedVal = control.perPlayerArmed[color] ?? null;
                return (
                  <div
                    key={color}
                    className={`rounded-xl border px-3 py-2.5 ${
                      matching && !matching.active
                        ? 'opacity-40 bg-slate-950/40 border-slate-800'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: pal.primary }}
                        />
                        <span className="text-xs font-bold text-white truncate">
                          {matching ? matching.name : pal.label}
                        </span>
                      </div>
                      {lockedVal !== null ? (
                        <button
                          type="button"
                          onClick={() => handleSetPlayerForced(color, null)}
                          className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-300 hover:text-white cursor-pointer"
                        >
                          Locked: {lockedVal} <X className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-500">Random</span>
                      )}
                    </div>
                    <div className="grid grid-cols-6 gap-1">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => handleSetPlayerForced(color, lockedVal === n ? null : n)}
                          className={`py-1 rounded-md text-xs font-bold tabular-nums transition cursor-pointer ${
                            lockedVal === n
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Roll Sequence Queue + Rule Toggles */}
          <div className="space-y-4">
            <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-base text-white">Roll Queue</h2>
                  <p className="text-xs text-slate-400">
                    Stack up to 12 rolls that fire in exact order.
                  </p>
                </div>
                {control.queue.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePopQueue}
                      className="text-xs text-slate-300 hover:text-white cursor-pointer"
                    >
                      Undo
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPatch({ queue: [] })}
                      className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-6 gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleAddQueue(n)}
                    className="h-10 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-bold text-white flex items-center justify-center gap-0.5 tabular-nums transition cursor-pointer"
                  >
                    <Plus className="w-3 h-3 text-amber-300" />
                    {n}
                  </button>
                ))}
              </div>

              <div className="min-h-[44px] rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 flex items-center flex-wrap gap-1.5">
                {control.queue.length === 0 ? (
                  <span className="text-xs text-slate-500">Queue empty — tap numbers above</span>
                ) : (
                  control.queue.map((v, i) => (
                    <span
                      key={`${i}-${v}`}
                      className={`w-7 h-7 rounded-lg font-display font-bold text-sm flex items-center justify-center tabular-nums ${
                        i === 0 ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-200'
                      }`}
                    >
                      {v}
                    </span>
                  ))
                )}
              </div>
            </section>

            {/* Remote Rules */}
            <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4 space-y-2.5">
              <h2 className="font-display font-bold text-base text-white">Game Rules</h2>
              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer py-1">
                <span>Three 6s Forfeit Turn</span>
                <input
                  type="checkbox"
                  checked={control.settings.enforceThreeSixes}
                  onChange={(e) =>
                    applyPatch({
                      settings: { ...control.settings, enforceThreeSixes: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer py-1">
                <span>Auto-move Single Token</span>
                <input
                  type="checkbox"
                  checked={control.settings.autoMoveSingle}
                  onChange={(e) =>
                    applyPatch({
                      settings: { ...control.settings, autoMoveSingle: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-amber-400 cursor-pointer"
                />
              </label>
            </section>
          </div>
        </div>

        {/* ROLL HISTORY */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-slate-400" />
            <h2 className="font-display font-bold text-base text-white">Recent Rolls</h2>
          </div>
          {!board || board.history.length === 0 ? (
            <p className="text-xs text-slate-500">Rolls will appear here once gameplay starts.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {board.history.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: COLOR_PALETTES[entry.color].primary }}
                    />
                    <span className="text-slate-300 truncate">{entry.name}</span>
                  </div>
                  <span
                    className={`font-display font-bold tabular-nums ${
                      entry.forced ? 'text-amber-300' : 'text-white'
                    }`}
                  >
                    {entry.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
