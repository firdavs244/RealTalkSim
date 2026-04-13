/* ── Game Configuration ── */

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

// Isometric tile dimensions (2:1 ratio)
export const ISO_TILE_W = 64;
export const ISO_TILE_H = 32;
export const HALF_TILE_W = 32;
export const HALF_TILE_H = 16;

// Camera
export const CAMERA_ZOOM = 2.0;
export const CAMERA_ZOOM_DIALOG = 2.3;
export const CAMERA_LERP = 0.1;

// Character movement
export const MOVE_SPEED = 0.04;          // grid cells per frame (~60fps)
export const WALK_FRAME_MS = 200;        // ms between walk frames

// NPC interaction radius (grid distance)
export const NPC_INTERACT_RADIUS = 2.0;
export const NPC_PROXIMITY_RADIUS = 2.5;

// Pixel art sprite sizes
export const CHAR_SPRITE_W = 16;
export const CHAR_SPRITE_H = 24;
export const TILE_SPRITE_SIZE = 32;      // source texture size before iso project

// Stress meter
export const STRESS_BAR_W = 180;
export const STRESS_BAR_H = 10;

// Wall height in pixels
export const WALL_HEIGHT = 48;

// Depth helpers
export const DEPTH_MULTIPLIER = 10;
