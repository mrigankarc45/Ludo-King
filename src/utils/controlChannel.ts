import { BoardSnapshot, ControlState, createDefaultControlState } from '../types/control';
import { PlayerColor } from '../types/ludo';

const STORAGE_PREFIX = 'lk_remote_room_';

interface SyncMessage {
  kind: 'BOARD_UPDATE' | 'CONTROL_UPDATE';
  roomId: string;
  board?: BoardSnapshot;
  control?: ControlState;
  ts: number;
}

function getStorageKey(roomId: string): string {
  return `${STORAGE_PREFIX}${roomId.toUpperCase()}`;
}

export function readLocalRoom(roomId: string): {
  board: BoardSnapshot | null;
  control: ControlState;
} {
  try {
    const raw = localStorage.getItem(getStorageKey(roomId));
    if (raw) {
      const parsed = JSON.parse(raw) as {
        board?: BoardSnapshot | null;
        control?: ControlState;
      };
      return {
        board: parsed.board ?? null,
        control: parsed.control ?? createDefaultControlState(),
      };
    }
  } catch {
    // Ignore storage failures
  }
  return { board: null, control: createDefaultControlState() };
}

function writeLocalRoom(
  roomId: string,
  patch: { board?: BoardSnapshot | null; control?: ControlState }
): void {
  try {
    const current = readLocalRoom(roomId);
    const merged = {
      board: patch.board !== undefined ? patch.board : current.board,
      control: patch.control !== undefined ? patch.control : current.control,
    };
    localStorage.setItem(getStorageKey(roomId), JSON.stringify(merged));
  } catch {
    // Ignore quota/storage errors
  }
}

export function createRoomChannel(roomId: string): BroadcastChannel | null {
  if (typeof BroadcastChannel === 'undefined') return null;
  try {
    return new BroadcastChannel(`ludo-ctrl-${roomId.toUpperCase()}`);
  } catch {
    return null;
  }
}

export async function pushBoardSnapshot(
  roomId: string,
  board: BoardSnapshot,
  channel: BroadcastChannel | null
): Promise<ControlState | null> {
  writeLocalRoom(roomId, { board });
  channel?.postMessage({
    kind: 'BOARD_UPDATE',
    roomId,
    board,
    ts: Date.now(),
  } satisfies SyncMessage);

  try {
    const res = await fetch(`/api/room/${encodeURIComponent(roomId)}/board`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(board),
    });
    if (res.ok) {
      const data = (await res.json()) as { control?: ControlState };
      if (data.control) {
        writeLocalRoom(roomId, { control: data.control });
        return data.control;
      }
    }
  } catch {
    // Backend unreachable; local BroadcastChannel/storage keeps same-browser tabs synced
  }
  return null;
}

export async function fetchRoomState(roomId: string): Promise<{
  board: BoardSnapshot | null;
  control: ControlState;
  serverConnected: boolean;
}> {
  try {
    const res = await fetch(`/api/room/${encodeURIComponent(roomId)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as {
        board: BoardSnapshot | null;
        control: ControlState;
      };
      const local = readLocalRoom(roomId);
      const mergedBoard =
        data.board && (!local.board || data.board.updatedAt >= local.board.updatedAt)
          ? data.board
          : local.board;
      const mergedControl =
        data.control && data.control.updatedAt >= local.control.updatedAt
          ? data.control
          : local.control;
      writeLocalRoom(roomId, { board: mergedBoard, control: mergedControl });
      return {
        board: mergedBoard,
        control: mergedControl,
        serverConnected: true,
      };
    }
  } catch {
    // Offline fallback
  }
  const local = readLocalRoom(roomId);
  return { ...local, serverConnected: false };
}

export async function sendControlUpdate(
  roomId: string,
  patch: {
    armedValue?: number | null;
    perPlayerArmed?: Partial<Record<PlayerColor, number | null>>;
    queue?: number[];
    settings?: ControlState['settings'];
    action?: 'ROLL_NOW';
    value?: number;
  },
  channel: BroadcastChannel | null
): Promise<ControlState> {
  // Optimistically update localStorage + BroadcastChannel immediately for 0ms same-browser sync
  const local = readLocalRoom(roomId);
  const optimistic: ControlState = {
    ...local.control,
    armedValue: patch.armedValue !== undefined ? patch.armedValue : local.control.armedValue,
    perPlayerArmed: patch.perPlayerArmed
      ? { ...local.control.perPlayerArmed, ...patch.perPlayerArmed }
      : local.control.perPlayerArmed,
    queue: patch.queue !== undefined ? patch.queue : local.control.queue,
    settings: patch.settings !== undefined ? patch.settings : local.control.settings,
    pendingCommand:
      patch.action === 'ROLL_NOW'
        ? {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: 'ROLL_NOW',
            value: patch.value,
            createdAt: Date.now(),
          }
        : local.control.pendingCommand,
    version: local.control.version + 1,
    updatedAt: Date.now(),
  };

  writeLocalRoom(roomId, { control: optimistic });
  channel?.postMessage({
    kind: 'CONTROL_UPDATE',
    roomId,
    control: optimistic,
    ts: Date.now(),
  } satisfies SyncMessage);

  try {
    const res = await fetch(`/api/room/${encodeURIComponent(roomId)}/control`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { control?: ControlState };
      if (data.control) {
        writeLocalRoom(roomId, { control: data.control });
        return data.control;
      }
    }
  } catch {
    // Same-browser sync already delivered
  }

  return optimistic;
}

export async function acknowledgeBoardConsumption(
  roomId: string,
  payload: {
    commandId?: string;
    consumedSource?: 'armed' | 'queue' | 'player';
    playerColor?: PlayerColor;
  },
  channel: BroadcastChannel | null
): Promise<void> {
  const local = readLocalRoom(roomId);
  const next: ControlState = { ...local.control };
  if (payload.commandId && next.pendingCommand?.id === payload.commandId) {
    next.pendingCommand = null;
  }
  if (payload.consumedSource === 'armed') {
    next.armedValue = null;
  } else if (payload.consumedSource === 'queue' && next.queue.length > 0) {
    next.queue = next.queue.slice(1);
  } else if (payload.consumedSource === 'player' && payload.playerColor) {
    next.perPlayerArmed = { ...next.perPlayerArmed, [payload.playerColor]: null };
  }
  next.version += 1;
  next.updatedAt = Date.now();

  writeLocalRoom(roomId, { control: next });
  channel?.postMessage({
    kind: 'CONTROL_UPDATE',
    roomId,
    control: next,
    ts: Date.now(),
  } satisfies SyncMessage);

  try {
    await fetch(`/api/room/${encodeURIComponent(roomId)}/ack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Ignore offline error
  }
}

export function subscribeRoomUpdates(
  roomId: string,
  channel: BroadcastChannel | null,
  onUpdate: (msg: SyncMessage) => void
): () => void {
  const handleBroadcast = (ev: MessageEvent) => {
    const data = ev.data as SyncMessage | undefined;
    if (data && data.roomId?.toUpperCase() === roomId.toUpperCase()) {
      onUpdate(data);
    }
  };

  const handleStorage = (ev: StorageEvent) => {
    if (ev.key === getStorageKey(roomId) && ev.newValue) {
      try {
        const parsed = JSON.parse(ev.newValue) as {
          board?: BoardSnapshot;
          control?: ControlState;
        };
        if (parsed.board) {
          onUpdate({ kind: 'BOARD_UPDATE', roomId, board: parsed.board, ts: Date.now() });
        }
        if (parsed.control) {
          onUpdate({ kind: 'CONTROL_UPDATE', roomId, control: parsed.control, ts: Date.now() });
        }
      } catch {
        // Ignore parse error
      }
    }
  };

  channel?.addEventListener('message', handleBroadcast);
  window.addEventListener('storage', handleStorage);

  return () => {
    channel?.removeEventListener('message', handleBroadcast);
    window.removeEventListener('storage', handleStorage);
  };
}
