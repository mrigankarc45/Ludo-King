import { GameSettings, PlayerColor, TurnPhase } from './ludo';

export interface RollHistoryEntry {
  id: string;
  color: PlayerColor;
  name: string;
  value: number;
  forced: boolean;
  timestamp: number;
}

export interface BoardSnapshot {
  roomId: string;
  activePlayerColor: PlayerColor;
  activePlayerName: string;
  phase: TurnPhase;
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

export interface RemoteCommand {
  id: string;
  type: 'ROLL_NOW';
  value?: number;
  createdAt: number;
}

export interface ControlState {
  armedValue: number | null;
  perPlayerArmed: Partial<Record<PlayerColor, number | null>>;
  queue: number[];
  settings: GameSettings;
  pendingCommand: RemoteCommand | null;
  version: number;
  updatedAt: number;
}

export function createDefaultControlState(): ControlState {
  return {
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
  };
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
