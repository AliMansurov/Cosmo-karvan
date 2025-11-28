export enum TileType {
  Straight = 'STRAIGHT',
  Corner = 'CORNER',
  Tee = 'TEE',
  Cross = 'CROSS',
  Empty = 'EMPTY',
}

export interface TileData {
  id: string;
  type: TileType;
  rotation: number; // 0, 90, 180, 270
  row: number;
  col: number;
  isLit: boolean; // Is connected to source
  locked: boolean; // Start and End are locked
  isSource?: boolean;
  isSink?: boolean;
}

export interface GameState {
  level: number;
  gridSize: number;
  tiles: TileData[][];
  moves: number;
  status: 'intro' | 'playing' | 'won' | 'loading_next';
  lore: string;
}

// Connections for each tile type at 0 rotation (North, East, South, West)
// 1 = connects, 0 = no connection
export const TILE_CONNECTIONS: Record<TileType, [number, number, number, number]> = {
  [TileType.Straight]: [1, 0, 1, 0], // N-S
  [TileType.Corner]: [1, 1, 0, 0],   // N-E
  [TileType.Tee]: [1, 1, 1, 0],      // N-E-S
  [TileType.Cross]: [1, 1, 1, 1],    // All
  [TileType.Empty]: [0, 0, 0, 0],
};