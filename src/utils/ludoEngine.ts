import {
  CLOCKWISE_ORDER,
  Coord,
  HOME_GOAL_SLOTS,
  HOME_PATHS,
  HOME_PROGRESS,
  OUTER_PATH,
  PlayerColor,
  PlayerConfig,
  PlayerRuntime,
  SAFE_INDICES,
  START_INDEX,
  TokenState,
  YARD_SLOTS,
} from '../types/ludo';

export function createInitialPlayers(configs: PlayerConfig[]): PlayerRuntime[] {
  return CLOCKWISE_ORDER.map((color) => {
    const cfg = configs.find((c) => c.color === color) || {
      color,
      name: color.charAt(0).toUpperCase() + color.slice(1),
      active: false,
    };
    return {
      ...cfg,
      tokens: [0, 1, 2, 3].map((id) => ({ id, color, progress: -1 })),
      finishedRank: null,
      captures: 0,
      sixesRolled: 0,
      consecutiveSixes: 0,
    };
  });
}

export function getOuterIndex(color: PlayerColor, progress: number): number | null {
  if (progress < 0 || progress > 50) return null;
  return (START_INDEX[color] + progress) % 52;
}

export function isCellSafe(color: PlayerColor, progress: number): boolean {
  if (progress < 0 || progress >= 51) return true; // Yard, home column, and center are safe
  const outerIdx = getOuterIndex(color, progress);
  if (outerIdx === null) return true;
  return SAFE_INDICES.has(outerIdx);
}

/** Returns board center coordinate in [0..15] space for rendering a token */
export function getTokenCenterCoord(token: TokenState): Coord {
  if (token.progress === -1) {
    return YARD_SLOTS[token.color][token.id];
  }
  if (token.progress >= HOME_PROGRESS) {
    return HOME_GOAL_SLOTS[token.color][token.id];
  }
  if (token.progress >= 51) {
    const cell = HOME_PATHS[token.color][token.progress - 51];
    return { row: cell.row + 0.5, col: cell.col + 0.5 };
  }
  const outerIdx = getOuterIndex(token.color, token.progress)!;
  const cell = OUTER_PATH[outerIdx];
  return { row: cell.row + 0.5, col: cell.col + 0.5 };
}

export function canTokenMove(token: TokenState, dice: number): boolean {
  if (token.progress >= HOME_PROGRESS) return false;
  if (token.progress === -1) return dice === 6;
  return token.progress + dice <= HOME_PROGRESS;
}

export function getMovableTokenIds(player: PlayerRuntime, dice: number): number[] {
  return player.tokens.filter((t) => canTokenMove(t, dice)).map((t) => t.id);
}

/** Returns the target progress after moving `dice` with a token */
export function computeNextProgress(progress: number, dice: number): number {
  if (progress === -1) return 0;
  return progress + dice;
}

/** Checks if all movable tokens are indistinguishable (e.g. all in yard when rolling a 6) */
export function getDistinctMoveRepresentative(player: PlayerRuntime, movableIds: number[]): number | null {
  if (movableIds.length === 1) return movableIds[0];
  if (movableIds.length === 0) return null;
  // If every movable token sits at the exact same progress, moving any yields the same board state
  const firstProg = player.tokens[movableIds[0]].progress;
  const allSame = movableIds.every((id) => player.tokens[id].progress === firstProg);
  return allSame ? movableIds[0] : null;
}

/** Returns the index of the next active player who hasn't finished yet */
export function findNextPlayerIndex(players: PlayerRuntime[], currentIndex: number): number {
  const len = players.length;
  for (let offset = 1; offset <= len; offset++) {
    const idx = (currentIndex + offset) % len;
    if (players[idx].active && players[idx].finishedRank === null) {
      return idx;
    }
  }
  return currentIndex;
}

/** Find opponent tokens that get captured at the landing position */
export function findCapturedTokens(
  players: PlayerRuntime[],
  moverColor: PlayerColor,
  targetProgress: number
): { playerIndex: number; tokenId: number; color: PlayerColor }[] {
  if (isCellSafe(moverColor, targetProgress)) return [];
  const targetOuter = getOuterIndex(moverColor, targetProgress);
  if (targetOuter === null) return [];

  const captured: { playerIndex: number; tokenId: number; color: PlayerColor }[] = [];
  players.forEach((p, pIdx) => {
    if (!p.active || p.color === moverColor) return;
    p.tokens.forEach((t) => {
      if (t.progress >= 0 && t.progress <= 50) {
        const oppOuter = getOuterIndex(p.color, t.progress);
        if (oppOuter === targetOuter) {
          captured.push({ playerIndex: pIdx, tokenId: t.id, color: p.color });
        }
      }
    });
  });

  return captured;
}

export function getActivePlayerCount(players: PlayerRuntime[]): number {
  return players.filter((p) => p.active).length;
}

export function getUnfinishedCount(players: PlayerRuntime[]): number {
  return players.filter((p) => p.active && p.finishedRank === null).length;
}

/** Group key for tokens sharing the exact same track square so they stack cleanly */
export function getTokenStackKey(token: TokenState): string {
  if (token.progress === -1) return `yard-${token.color}-${token.id}`;
  if (token.progress >= HOME_PROGRESS) return `home-${token.color}-${token.id}`;
  if (token.progress >= 51) return `col-${token.color}-${token.progress}`;
  return `outer-${getOuterIndex(token.color, token.progress)}`;
}

/** Computes crisp visual offsets for stacked tokens sharing a square */
export function getStackOffset(indexInStack: number, stackSize: number): { dx: number; dy: number; scale: number } {
  if (stackSize <= 1) return { dx: 0, dy: 0, scale: 1 };
  if (stackSize === 2) {
    return {
      dx: indexInStack === 0 ? -0.17 : 0.17,
      dy: 0,
      scale: 0.78,
    };
  }
  if (stackSize === 3) {
    const positions = [
      { dx: -0.18, dy: 0.13 },
      { dx: 0.18, dy: 0.13 },
      { dx: 0, dy: -0.16 },
    ];
    return { ...positions[indexInStack % 3], scale: 0.7 };
  }
  if (stackSize === 4) {
    const positions = [
      { dx: -0.18, dy: -0.16 },
      { dx: 0.18, dy: -0.16 },
      { dx: -0.18, dy: 0.16 },
      { dx: 0.18, dy: 0.16 },
    ];
    return { ...positions[indexInStack % 4], scale: 0.64 };
  }
  // 5+ tokens arranged in a neat circular fan
  const angle = (indexInStack / stackSize) * Math.PI * 2;
  return {
    dx: Math.cos(angle) * 0.22,
    dy: Math.sin(angle) * 0.22,
    scale: 0.56,
  };
}
