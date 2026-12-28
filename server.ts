import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

interface RollHistoryEntry {
  id: string;
  color: PlayerColor;
  name: string;
  value: number;
  forced: boolean;
  timestamp: number;
}

interface BoardSnapshot {
  roomId: string;
  activePlayerColor: PlayerColor;
  activePlayerName: string;
  phase: 'WAIT_ROLL' | 'ROLLING' | 'WAIT_MOVE' | 'MOVING' | 'PASSING';
  lastDiceValue: number;
  players: {
    color: PlayerColor;
    name: string;
    active: boolean;
    homeCount: number;
    finishedRank: number | null;
  }[];
  history: RollHistoryEntry[];
  updatedAt: number;
}

interface ControlState {
  armedValue: number | null;
  perPlayerArmed: Partial<Record<PlayerColor, number | null>>;
  queue: number[];
  settings: {
    enforceThreeSixes: boolean;
    autoMoveSingle: boolean;
  };
  pendingCommand: {
    id: string;
    type: 'ROLL_NOW';
    value?: number;
    createdAt: number;
  } | null;
  version: number;
  updatedAt: number;
}

interface RoomRecord {
  board: BoardSnapshot | null;
  control: ControlState;
  lastTouched: number;
}

const VALID_COLORS = new Set<string>(['red', 'green', 'yellow', 'blue']);
const ROOM_ID_RE = /^[A-Z0-9]{3,12}$/;
const rooms = new Map<string, RoomRecord>();

function normalizeRoomId(raw: string): string | null {
  const cleaned = String(raw || '').trim().toUpperCase();
  if (!ROOM_ID_RE.test(cleaned)) return null;
  return cleaned;
}

function sanitizeDiceValue(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  if (Number.isInteger(num) && num >= 1 && num <= 6) return num;
  return null;
}

function getOrCreateRoom(roomId: string): RoomRecord {
  let rec = rooms.get(roomId);
  if (!rec) {
    rec = {
      board: null,
      control: {
        armedValue: null,
        perPlayerArmed: {},
        queue: [],
        settings: {
          enforceThreeSixes: true,
          autoMoveSingle: true,
        },
        pendingCommand: null,
        version: 1,
        updatedAt: Date.now(),
      },
      lastTouched: Date.now(),
    };
    rooms.set(roomId, rec);
  }
  rec.lastTouched = Date.now();
  return rec;
}

// Periodically prune stale rooms older than 6 hours
setInterval(() => {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  for (const [id, rec] of rooms.entries()) {
    if (rec.lastTouched < cutoff) {
      rooms.delete(id);
    }
  }
}, 30 * 60 * 1000).unref?.();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Read full room state (board snapshot + control state)
  app.get('/api/room/:roomId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) {
      res.status(400).json({ error: 'Invalid room code' });
      return;
    }
    const rec = getOrCreateRoom(roomId);
    res.json({
      roomId,
      board: rec.board,
      control: rec.control,
    });
  });

  // Game board pushes updated match state
  app.post('/api/room/:roomId/board', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) {
      res.status(400).json({ error: 'Invalid room code' });
      return;
    }
    const body = req.body as Partial<BoardSnapshot> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid payload' });
      return;
    }
    const rec = getOrCreateRoom(roomId);
    const activeColor = VALID_COLORS.has(String(body.activePlayerColor))
      ? (body.activePlayerColor as PlayerColor)
      : 'red';

    rec.board = {
      roomId,
      activePlayerColor: activeColor,
      activePlayerName: String(body.activePlayerName || 'Player').slice(0, 20),
      phase: ['WAIT_ROLL', 'ROLLING', 'WAIT_MOVE', 'MOVING', 'PASSING'].includes(String(body.phase))
        ? (body.phase as BoardSnapshot['phase'])
        : 'WAIT_ROLL',
      lastDiceValue: sanitizeDiceValue(body.lastDiceValue) ?? 6,
      players: Array.isArray(body.players)
        ? body.players.slice(0, 4).map((p) => ({
            color: VALID_COLORS.has(String(p.color)) ? p.color : 'red',
            name: String(p.name || 'Player').slice(0, 20),
            active: Boolean(p.active),
            homeCount: Math.max(0, Math.min(4, Number(p.homeCount) || 0)),
            finishedRank: typeof p.finishedRank === 'number' ? p.finishedRank : null,
          }))
        : [],
      history: Array.isArray(body.history)
        ? body.history.slice(0, 12).map((h) => ({
            id: String(h.id || '').slice(0, 24),
            color: VALID_COLORS.has(String(h.color)) ? h.color : 'red',
            name: String(h.name || 'Player').slice(0, 20),
            value: sanitizeDiceValue(h.value) ?? 1,
            forced: Boolean(h.forced),
            timestamp: Number(h.timestamp) || Date.now(),
          }))
        : [],
      updatedAt: Date.now(),
    };

    res.json({ ok: true, control: rec.control });
  });

  // Remote controller updates dice control state or triggers a roll
  app.post('/api/room/:roomId/control', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) {
      res.status(400).json({ error: 'Invalid room code' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid payload' });
      return;
    }
    const rec = getOrCreateRoom(roomId);
    const next = { ...rec.control };

    if ('armedValue' in body) {
      next.armedValue = sanitizeDiceValue(body.armedValue);
    }

    if ('perPlayerArmed' in body && body.perPlayerArmed && typeof body.perPlayerArmed === 'object') {
      const incoming = body.perPlayerArmed as Record<string, unknown>;
      const updatedMap: Partial<Record<PlayerColor, number | null>> = {};
      (['red', 'green', 'yellow', 'blue'] as PlayerColor[]).forEach((c) => {
        if (c in incoming) {
          updatedMap[c] = sanitizeDiceValue(incoming[c]);
        } else if (next.perPlayerArmed[c] !== undefined) {
          updatedMap[c] = next.perPlayerArmed[c];
        }
      });
      next.perPlayerArmed = updatedMap;
    }

    if ('queue' in body && Array.isArray(body.queue)) {
      next.queue = body.queue
        .map((v) => sanitizeDiceValue(v))
        .filter((v): v is number => v !== null)
        .slice(0, 12);
    }

    if ('settings' in body && body.settings && typeof body.settings === 'object') {
      const s = body.settings as Record<string, unknown>;
      next.settings = {
        enforceThreeSixes:
          typeof s.enforceThreeSixes === 'boolean'
            ? s.enforceThreeSixes
            : next.settings.enforceThreeSixes,
        autoMoveSingle:
          typeof s.autoMoveSingle === 'boolean'
            ? s.autoMoveSingle
            : next.settings.autoMoveSingle,
      };
    }

    if (body.action === 'ROLL_NOW') {
      const forced = sanitizeDiceValue(body.value);
      next.pendingCommand = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type: 'ROLL_NOW',
        value: forced ?? undefined,
        createdAt: Date.now(),
      };
    }

    next.version += 1;
    next.updatedAt = Date.now();
    rec.control = next;

    res.json({ ok: true, control: rec.control });
  });

  // Board acknowledges executing a remote command or consuming a forced value
  app.post('/api/room/:roomId/ack', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) {
      res.status(400).json({ error: 'Invalid room code' });
      return;
    }
    const body = req.body as {
      commandId?: string;
      consumedSource?: 'armed' | 'queue' | 'player';
      playerColor?: string;
    } | undefined;
    const rec = getOrCreateRoom(roomId);
    const next = { ...rec.control };

    if (body?.commandId && next.pendingCommand?.id === body.commandId) {
      next.pendingCommand = null;
    }
    if (body?.consumedSource === 'armed') {
      next.armedValue = null;
    } else if (body?.consumedSource === 'queue' && next.queue.length > 0) {
      next.queue = next.queue.slice(1);
    } else if (body?.consumedSource === 'player' && body.playerColor && VALID_COLORS.has(body.playerColor)) {
      const c = body.playerColor as PlayerColor;
      next.perPlayerArmed = { ...next.perPlayerArmed, [c]: null };
    }

    next.version += 1;
    next.updatedAt = Date.now();
    rec.control = next;

    res.json({ ok: true, control: rec.control });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
