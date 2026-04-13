/* ── NPC Entity — Pixel art character with mood + interaction ── */

import Phaser from 'phaser';
import { Direction, GridPos, NpcMood, NpcSpawn, SubLayer } from '../types/game.types';
import { gridToScreen, isoDepth } from '../systems/IsoEngine';

export class NPC {
  readonly id: string;
  readonly name: string;
  readonly role: string;
  col: number;
  row: number;
  direction: Direction;

  private scene: Phaser.Scene;
  private sprite: Phaser.GameObjects.Sprite;
  private shadow: Phaser.GameObjects.Sprite;
  private nameTag: Phaser.GameObjects.Text;
  private moodIcon: Phaser.GameObjects.Sprite | null = null;
  private highlightRing: Phaser.GameObjects.Graphics | null = null;
  private offsetX: number;
  private offsetY: number;
  private breathTimer = 0;
  private _mood: NpcMood = 'neutral';
  private _highlighted = false;

  constructor(scene: Phaser.Scene, spawn: NpcSpawn, offsetX: number, offsetY: number) {
    this.scene = scene;
    this.id = spawn.id;
    this.name = spawn.name;
    this.role = spawn.role;
    this.col = spawn.col;
    this.row = spawn.row;
    this.direction = spawn.direction;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
    this._mood = spawn.mood ?? 'neutral';

    const prefix = this.getSpritePrefix();
    const pos = gridToScreen(this.col, this.row, offsetX, offsetY);

    // Shadow
    this.shadow = scene.add.sprite(pos.x, pos.y + 2, `${prefix}-shadow`);
    this.shadow.setDepth(isoDepth(this.col, this.row, SubLayer.Shadow));

    // Character sprite
    this.sprite = scene.add.sprite(pos.x, pos.y - 8, `${prefix}-${this.direction}-0`);
    this.sprite.setDepth(isoDepth(this.col, this.row, SubLayer.Character));

    // Name tag
    this.nameTag = scene.add.text(pos.x, pos.y - 22, this.name, {
      fontFamily: 'monospace',
      fontSize: '7px',
      color: '#ffffff',
      backgroundColor: '#00000088',
      padding: { x: 2, y: 1 },
      align: 'center',
    });
    this.nameTag.setOrigin(0.5);
    this.nameTag.setDepth(isoDepth(this.col, this.row, SubLayer.Overhead));

    // Mood icon
    this.updateMoodIcon();
  }

  private getSpritePrefix(): string {
    switch (this.role) {
      case 'boss': return 'boss';
      case 'colleague': return 'colleague';
      case 'officer': return 'officer';
      default: return 'colleague';
    }
  }

  get mood(): NpcMood { return this._mood; }

  setMood(mood: NpcMood) {
    this._mood = mood;
    this.updateMoodIcon();
  }

  private updateMoodIcon() {
    this.moodIcon?.destroy();
    const pos = gridToScreen(this.col, this.row, this.offsetX, this.offsetY);
    this.moodIcon = this.scene.add.sprite(pos.x + 8, pos.y - 26, `mood-${this._mood}`);
    this.moodIcon.setDepth(isoDepth(this.col, this.row, SubLayer.Overhead) + 1);
  }

  setHighlight(on: boolean) {
    if (on === this._highlighted) return;
    this._highlighted = on;

    if (on && !this.highlightRing) {
      this.highlightRing = this.scene.add.graphics();
      this.drawHighlight();
    } else if (!on && this.highlightRing) {
      this.highlightRing.destroy();
      this.highlightRing = null;
    }
  }

  private drawHighlight() {
    if (!this.highlightRing) return;
    const pos = gridToScreen(this.col, this.row, this.offsetX, this.offsetY);
    this.highlightRing.clear();
    this.highlightRing.lineStyle(1, 0x44aaff, 0.7);
    this.highlightRing.strokeEllipse(pos.x, pos.y + 2, 20, 10);
    this.highlightRing.setDepth(isoDepth(this.col, this.row, SubLayer.Shadow) + 0.5);
  }

  getGridPos(): GridPos {
    return { col: this.col, row: this.row };
  }

  update(delta: number) {
    // Breathing animation (subtle Y bob)
    this.breathTimer += delta;
    const bobY = Math.sin(this.breathTimer * 0.002) * 0.8;

    const pos = gridToScreen(this.col, this.row, this.offsetX, this.offsetY);
    this.sprite.setPosition(pos.x, pos.y - 8 + bobY);
    this.shadow.setPosition(pos.x, pos.y + 2);
    this.nameTag.setPosition(pos.x, pos.y - 22 + bobY);
    if (this.moodIcon) {
      this.moodIcon.setPosition(pos.x + 8, pos.y - 26 + bobY);
    }
    if (this.highlightRing) {
      this.drawHighlight();
    }
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
    this.nameTag.destroy();
    this.moodIcon?.destroy();
    this.highlightRing?.destroy();
  }
}
