/* ── Pixel-Art Isometric Game Types ── */

export interface IsoPoint {
  x: number;
  y: number;
}

export interface GridPos {
  col: number;
  row: number;
}

export enum Direction {
  South = 'south',
  North = 'north',
  East = 'east',
  West = 'west',
}

export enum SubLayer {
  Floor = 0,
  Shadow = 1,
  Furniture = 2,
  Character = 3,
  Overhead = 4,
}

export interface TileData {
  type: string;        // 'floor' | 'wall-n' | 'wall-w' | furniture key etc.
  walkable: boolean;
  interactable?: boolean;
  npcId?: string;
}

export interface MapLayout {
  cols: number;
  rows: number;
  tiles: TileData[][];           // [row][col]
  playerSpawn: GridPos;
  npcs: NpcSpawn[];
  ambientParticles?: string[];   // particle keys
}

export interface NpcSpawn {
  id: string;
  name: string;
  col: number;
  row: number;
  direction: Direction;
  role: string;
  mood?: NpcMood;
}

export type NpcMood = 'neutral' | 'happy' | 'annoyed' | 'impressed';

export interface CharacterFrame {
  key: string;           // texture key registered in Phaser
  direction: Direction;
  frame: number;         // 0=stand, 1=walk1, 2=walk2
}

export interface StressState {
  current: number;       // 0-100
  max: number;
}

export type GameEvent =
  | 'npc:interact'
  | 'npc:proximity:enter'
  | 'npc:proximity:exit'
  | 'player:moved'
  | 'game:pause'
  | 'game:resume'
  | 'game:destroy'
  | 'npc:mood:update'
  | 'stress:update';
