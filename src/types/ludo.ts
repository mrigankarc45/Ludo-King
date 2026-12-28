export type PlayerColor = 'blue' | 'red' | 'green' | 'yellow';

export type ScreenState = 'LOBBY' | 'SETUP' | 'PLAYING' | 'VICTORY';

export type TurnPhase = 'WAIT_ROLL' | 'ROLLING' | 'WAIT_MOVE' | 'MOVING' | 'PASSING';

export interface Coord {
  row: number;
  col: number;
}

export interface TokenState {
  id: number; // 0..3
  color: PlayerColor;
  /** -1 = inside yard, 0..50 = outer loop steps from start, 51..55 = home column, 56 = finished home */
  progress: number;
}

export interface PlayerConfig {
  color: PlayerColor;
  name: string;
  active: boolean;
}

export interface PlayerRuntime extends PlayerConfig {
  tokens: TokenState[];
  finishedRank: number | null;
  captures: number;
  sixesRolled: number;
  consecutiveSixes: number;
}

export interface GameSettings {
  enforceThreeSixes: boolean;
  autoMoveSingle: boolean;
}

export interface ColorPalette {
  id: PlayerColor;
  label: string;
  primary: string;
  dark: string;
  deep: string;
  light: string;
  tint: string;
  ring: string;
}

/** Exact Ludo King colors matching the reference screenshot */
export const COLOR_PALETTES: Record<PlayerColor, ColorPalette> = {
  blue: {
    id: 'blue',
    label: 'Blue',
    primary: '#0086C9',
    dark: '#005F91',
    deep: '#003F61',
    light: '#59C7FF',
    tint: '#E3F5FD',
    ring: '#7AD4FF',
  },
  red: {
    id: 'red',
    label: 'Red',
    primary: '#EE1C24',
    dark: '#B50F16',
    deep: '#78080D',
    light: '#FF6E73',
    tint: '#FDE8E9',
    ring: '#FF9A9E',
  },
  green: {
    id: 'green',
    label: 'Green',
    primary: '#009E42',
    dark: '#007330',
    deep: '#004B1F',
    light: '#52E08A',
    tint: '#E6F8EE',
    ring: '#8CF0B5',
  },
  yellow: {
    id: 'yellow',
    label: 'Yellow',
    primary: '#FAD400',
    dark: '#C9A700',
    deep: '#826C00',
    light: '#FFF066',
    tint: '#FFFBE0',
    ring: '#FFF399',
  },
};

/** Exact clockwise turn order matching the screenshot: Player 1 Blue -> Player 2 Red -> Player 3 Green -> Player 4 Yellow */
export const CLOCKWISE_ORDER: PlayerColor[] = ['blue', 'red', 'green', 'yellow'];

/**
 * Exact 52-cell clockwise outer path in [row, col] on a 15x15 Ludo King board.
 * Quadrants (matching reference screenshot):
 *   Top-Left: Red (Player 2)      Top-Right: Green (Player 3)
 *   Bottom-Left: Blue (Player 1)  Bottom-Right: Yellow (Player 4)
 */
export const OUTER_PATH: Coord[] = [
  // Blue start (idx 0) moving UP col 6
  { row: 13, col: 6 },
  { row: 12, col: 6 },
  { row: 11, col: 6 },
  { row: 10, col: 6 },
  { row: 9, col: 6 },
  // Left arm bottom moving LEFT row 8
  { row: 8, col: 5 },
  { row: 8, col: 4 },
  { row: 8, col: 3 },
  { row: 8, col: 2 }, // Safe star (idx 8)
  { row: 8, col: 1 },
  { row: 8, col: 0 },
  // Left center edge (Red home entry turn idx 11)
  { row: 7, col: 0 },
  { row: 6, col: 0 },
  // Red start (idx 13) moving RIGHT row 6
  { row: 6, col: 1 },
  { row: 6, col: 2 },
  { row: 6, col: 3 },
  { row: 6, col: 4 },
  { row: 6, col: 5 },
  // Top arm left moving UP col 6
  { row: 5, col: 6 },
  { row: 4, col: 6 },
  { row: 3, col: 6 },
  { row: 2, col: 6 }, // Safe star (idx 21)
  { row: 1, col: 6 },
  { row: 0, col: 6 },
  // Top center edge (Green home entry turn idx 24)
  { row: 0, col: 7 },
  { row: 0, col: 8 },
  // Green start (idx 26) moving DOWN col 8
  { row: 1, col: 8 },
  { row: 2, col: 8 },
  { row: 3, col: 8 },
  { row: 4, col: 8 },
  { row: 5, col: 8 },
  // Right arm top moving RIGHT row 6
  { row: 6, col: 9 },
  { row: 6, col: 10 },
  { row: 6, col: 11 },
  { row: 6, col: 12 }, // Safe star (idx 34)
  { row: 6, col: 13 },
  { row: 6, col: 14 },
  // Right center edge (Yellow home entry turn idx 37)
  { row: 7, col: 14 },
  { row: 8, col: 14 },
  // Yellow start (idx 39) moving LEFT row 8
  { row: 8, col: 13 },
  { row: 8, col: 12 },
  { row: 8, col: 11 },
  { row: 8, col: 10 },
  { row: 8, col: 9 },
  // Bottom arm right moving DOWN col 8
  { row: 9, col: 8 },
  { row: 10, col: 8 },
  { row: 11, col: 8 },
  { row: 12, col: 8 }, // Safe star (idx 47)
  { row: 13, col: 8 },
  { row: 14, col: 8 },
  // Bottom center edge (Blue home entry turn idx 50)
  { row: 14, col: 7 },
  { row: 14, col: 6 },
];

export const START_INDEX: Record<PlayerColor, number> = {
  blue: 0,
  red: 13,
  green: 26,
  yellow: 39,
};

/** 5 home column cells corresponding to progress 51..55 */
export const HOME_PATHS: Record<PlayerColor, Coord[]> = {
  blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9, col: 7 },
  ],
  red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 },
  ],
  green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 },
  ],
  yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 },
  ],
};

/** Safe squares on outer path (start squares + star squares) */
export const SAFE_INDICES = new Set<number>([0, 8, 13, 21, 26, 34, 39, 47]);

/** Visible outlined star squares on outer path */
export const STAR_INDICES = new Set<number>([8, 21, 34, 47]);

/** Fractional center coordinates [0..15] for yard base circles matching screenshot */
export const YARD_SLOTS: Record<PlayerColor, Coord[]> = {
  red: [
    { row: 2.15, col: 2.15 },
    { row: 2.15, col: 3.85 },
    { row: 3.85, col: 2.15 },
    { row: 3.85, col: 3.85 },
  ],
  green: [
    { row: 2.15, col: 11.15 },
    { row: 2.15, col: 12.85 },
    { row: 3.85, col: 11.15 },
    { row: 3.85, col: 12.85 },
  ],
  blue: [
    { row: 11.15, col: 2.15 },
    { row: 11.15, col: 3.85 },
    { row: 12.85, col: 2.15 },
    { row: 12.85, col: 3.85 },
  ],
  yellow: [
    { row: 11.15, col: 11.15 },
    { row: 11.15, col: 12.85 },
    { row: 12.85, col: 11.15 },
    { row: 12.85, col: 12.85 },
  ],
};

/** Fractional coordinates inside the center Home triangle for finished tokens */
export const HOME_GOAL_SLOTS: Record<PlayerColor, Coord[]> = {
  blue: [
    { row: 8.65, col: 7.05 },
    { row: 8.65, col: 7.95 },
    { row: 8.22, col: 7.3 },
    { row: 8.22, col: 7.7 },
  ],
  red: [
    { row: 7.05, col: 6.35 },
    { row: 7.95, col: 6.35 },
    { row: 7.3, col: 6.78 },
    { row: 7.7, col: 6.78 },
  ],
  green: [
    { row: 6.35, col: 7.05 },
    { row: 6.35, col: 7.95 },
    { row: 6.78, col: 7.3 },
    { row: 6.78, col: 7.7 },
  ],
  yellow: [
    { row: 7.05, col: 8.65 },
    { row: 7.95, col: 8.65 },
    { row: 7.3, col: 8.22 },
    { row: 7.7, col: 8.22 },
  ],
};

export const HOME_PROGRESS = 56;
