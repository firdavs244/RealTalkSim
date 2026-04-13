/* ── Isometric Engine — Coordinate conversion + depth ── */

import { HALF_TILE_W, HALF_TILE_H, DEPTH_MULTIPLIER } from '../config';
import { GridPos, IsoPoint, SubLayer } from '../types/game.types';

/**
 * Convert grid (col, row) → screen (x, y) for isometric 2:1 projection.
 * Adds the map-level offset so the result is in world-space coords.
 */
export function gridToScreen(col: number, row: number, offsetX: number, offsetY: number): IsoPoint {
  return {
    x: (col - row) * HALF_TILE_W + offsetX,
    y: (col + row) * HALF_TILE_H + offsetY,
  };
}

/**
 * Convert screen (x, y) → nearest grid (col, row). Inverse of gridToScreen.
 */
export function screenToGrid(sx: number, sy: number, offsetX: number, offsetY: number): GridPos {
  const rx = sx - offsetX;
  const ry = sy - offsetY;
  const col = (rx / HALF_TILE_W + ry / HALF_TILE_H) / 2;
  const row = (ry / HALF_TILE_H - rx / HALF_TILE_W) / 2;
  return { col: Math.round(col), row: Math.round(row) };
}

/**
 * Compute the isometric depth for sorting. Higher depth = drawn on top.
 * depth = (col + row) * DEPTH_MULTIPLIER + subLayer
 */
export function isoDepth(col: number, row: number, subLayer: SubLayer = SubLayer.Floor): number {
  return (col + row) * DEPTH_MULTIPLIER + subLayer;
}

/**
 * Compute map offset so the whole grid is centered on screen.
 */
export function calcMapOffset(cols: number, rows: number, canvasW: number, canvasH: number): IsoPoint {
  // Center of the isometric diamond
  const totalH = (cols + rows) * HALF_TILE_H;
  return {
    x: canvasW / 2,
    y: (canvasH - totalH) / 2 + rows * HALF_TILE_H,
  };
}

/**
 * Returns a diamond path for a floor tile (4 corner points).
 */
export function tileDiamond(cx: number, cy: number): { x: number; y: number }[] {
  return [
    { x: cx, y: cy - HALF_TILE_H },           // top
    { x: cx + HALF_TILE_W, y: cy },            // right
    { x: cx, y: cy + HALF_TILE_H },            // bottom
    { x: cx - HALF_TILE_W, y: cy },            // left
  ];
}

/**
 * Distance between two grid positions (Euclidean).
 */
export function gridDistance(a: GridPos, b: GridPos): number {
  const dc = a.col - b.col;
  const dr = a.row - b.row;
  return Math.sqrt(dc * dc + dr * dr);
}
