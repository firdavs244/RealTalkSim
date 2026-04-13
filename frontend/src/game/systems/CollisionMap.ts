/* ── Collision Map — walkability grid ── */

import { MapLayout } from '../types/game.types';

export class CollisionMap {
  private grid: boolean[][];
  readonly cols: number;
  readonly rows: number;

  constructor(layout: MapLayout) {
    this.cols = layout.cols;
    this.rows = layout.rows;
    this.grid = [];
    for (let r = 0; r < this.rows; r++) {
      this.grid[r] = [];
      for (let c = 0; c < this.cols; c++) {
        const tile = layout.tiles[r]?.[c];
        this.grid[r]![c] = tile?.walkable ?? false;
      }
    }
  }

  isWalkable(col: number, row: number): boolean {
    const c = Math.round(col);
    const r = Math.round(row);
    if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return false;
    return this.grid[r]![c] ?? false;
  }

  /** Check if fractional position is walkable (checks the cell the point occupies). */
  canMoveTo(col: number, row: number): boolean {
    return this.isWalkable(Math.floor(col + 0.5), Math.floor(row + 0.5));
  }
}
