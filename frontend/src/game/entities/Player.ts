/* ── Player Entity — Pixel art isometric character ── */

import Phaser from 'phaser';
import { Direction, GridPos, SubLayer } from '../types/game.types';
import { gridToScreen, isoDepth } from '../systems/IsoEngine';
import { CollisionMap } from '../systems/CollisionMap';
import { MOVE_SPEED, WALK_FRAME_MS } from '../config';
import { EventBridge } from '../EventBridge';

export class Player {
  private sprite: Phaser.GameObjects.Sprite;
  private shadow: Phaser.GameObjects.Sprite;
  private collision: CollisionMap;
  private offsetX: number;
  private offsetY: number;

  // Position (fractional grid coords for smooth movement)
  col: number;
  row: number;
  direction: Direction = Direction.South;

  // Animation
  private walkFrame = 0;
  private walkTimer = 0;
  private isMoving = false;
  private frozen = false;

  // Idle bob
  private idleTimer = 0;

  constructor(scene: Phaser.Scene, col: number, row: number, offsetX: number, offsetY: number, collision: CollisionMap) {
    this.collision = collision;
    this.col = col;
    this.row = row;
    this.offsetX = offsetX;
    this.offsetY = offsetY;

    const pos = gridToScreen(col, row, offsetX, offsetY);

    this.shadow = scene.add.sprite(pos.x, pos.y + 2, 'player-shadow');
    this.shadow.setDepth(isoDepth(col, row, SubLayer.Shadow));

    this.sprite = scene.add.sprite(pos.x, pos.y - 8, 'player-south-0');
    this.sprite.setDepth(isoDepth(col, row, SubLayer.Character));
  }

  freeze() { this.frozen = true; this.isMoving = false; this.walkFrame = 0; }
  unfreeze() { this.frozen = false; }

  getGridPos(): GridPos { return { col: Math.round(this.col), row: Math.round(this.row) }; }

  /** Expose sprite for camera startFollow */
  getSprite(): Phaser.GameObjects.Sprite { return this.sprite; }

  /** Called by BaseIsoScene with combined arrow+WASD input */
  updateWithInput(delta: number, up: boolean, down: boolean, left: boolean, right: boolean) {
    if (this.frozen) {
      this.updateIdle(delta);
      this.updateVisuals();
      return;
    }

    let dx = 0;
    let dy = 0;

    if (up) { dx = -1; dy = -1; this.direction = Direction.North; }
    else if (down) { dx = 1; dy = 1; this.direction = Direction.South; }
    else if (left) { dx = -1; dy = 1; this.direction = Direction.West; }
    else if (right) { dx = 1; dy = -1; this.direction = Direction.East; }

    if (dx !== 0 || dy !== 0) {
      const speed = MOVE_SPEED * (delta / 16.67); // normalize to ~60fps
      const newCol = this.col + dx * speed;
      const newRow = this.row + dy * speed;

      // Try full move, then axis-separated slide
      if (this.collision.canMoveTo(newCol, newRow)) {
        this.col = newCol;
        this.row = newRow;
      } else if (this.collision.canMoveTo(newCol, this.row)) {
        this.col = newCol;
      } else if (this.collision.canMoveTo(this.col, newRow)) {
        this.row = newRow;
      }

      this.isMoving = true;
      this.walkTimer += delta;
      if (this.walkTimer >= WALK_FRAME_MS) {
        this.walkTimer = 0;
        this.walkFrame = this.walkFrame === 1 ? 2 : 1;
      }

      EventBridge.emit('player:moved', { col: this.col, row: this.row });
    } else {
      this.isMoving = false;
      this.walkFrame = 0;
      this.walkTimer = 0;
      this.updateIdle(delta);
    }

    this.updateVisuals();
  }

  update(delta: number, cursors: Phaser.Types.Input.Keyboard.CursorKeys | null) {
    if (this.frozen || !cursors) {
      this.updateIdle(delta);
      this.updateVisuals();
      return;
    }

    this.updateWithInput(
      delta,
      cursors.up.isDown,
      cursors.down.isDown,
      cursors.left.isDown,
      cursors.right.isDown,
    );
  }

  /** Handle directional input from virtual joystick / external source */
  moveDirection(dx: number, dy: number, delta: number) {
    if (this.frozen) return;
    if (dx === 0 && dy === 0) {
      this.isMoving = false;
      this.walkFrame = 0;
      return;
    }

    // Map screen direction to iso direction
    if (Math.abs(dx) > Math.abs(dy)) {
      this.direction = dx > 0 ? Direction.East : Direction.West;
    } else {
      this.direction = dy > 0 ? Direction.South : Direction.North;
    }

    const speed = MOVE_SPEED * (delta / 16.67);
    const isoDx = dx - dy;  // screen → iso mapping
    const isoDy = dx + dy;
    const len = Math.sqrt(isoDx * isoDx + isoDy * isoDy) || 1;
    const newCol = this.col + (isoDx / len) * speed;
    const newRow = this.row + (isoDy / len) * speed;

    if (this.collision.canMoveTo(newCol, newRow)) {
      this.col = newCol;
      this.row = newRow;
    } else if (this.collision.canMoveTo(newCol, this.row)) {
      this.col = newCol;
    } else if (this.collision.canMoveTo(this.col, newRow)) {
      this.row = newRow;
    }

    this.isMoving = true;
    this.walkTimer += delta;
    if (this.walkTimer >= WALK_FRAME_MS) {
      this.walkTimer = 0;
      this.walkFrame = this.walkFrame === 1 ? 2 : 1;
    }

    EventBridge.emit('player:moved', { col: this.col, row: this.row });
    this.updateVisuals();
  }

  private updateIdle(delta: number) {
    this.idleTimer += delta;
    // gentle bob every 1.2s
  }

  private updateVisuals() {
    const pos = gridToScreen(this.col, this.row, this.offsetX, this.offsetY);
    const bobY = !this.isMoving ? Math.sin(this.idleTimer * 0.003) * 0.5 : 0;

    this.sprite.setPosition(pos.x, pos.y - 8 + bobY);
    this.sprite.setTexture(`player-${this.direction}-${this.walkFrame}`);
    this.sprite.setDepth(isoDepth(this.col, this.row, SubLayer.Character));

    this.shadow.setPosition(pos.x, pos.y + 2);
    this.shadow.setDepth(isoDepth(this.col, this.row, SubLayer.Shadow));
  }

  getWorldPos(): { x: number; y: number } {
    const pos = gridToScreen(this.col, this.row, this.offsetX, this.offsetY);
    return { x: pos.x, y: pos.y - 8 };
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}
