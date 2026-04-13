/* ── Input Manager — Mobile virtual joystick ── */

import Phaser from 'phaser';

export class InputManager {
  private scene: Phaser.Scene;
  private joystickBase: Phaser.GameObjects.Graphics | null = null;
  private joystickThumb: Phaser.GameObjects.Graphics | null = null;
  private joystickActive = false;
  private baseX = 0;
  private baseY = 0;
  private readonly radius = 40;
  readonly isMobile: boolean;

  // Normalized direction (-1 to 1)
  dx = 0;
  dy = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.isMobile = !scene.sys.game.device.os.desktop;

    if (this.isMobile) {
      this.createJoystick();
    }
  }

  private createJoystick() {
    // Position bottom-left
    this.baseX = 80;
    this.baseY = this.scene.scale.height - 80;

    this.joystickBase = this.scene.add.graphics();
    this.joystickBase.fillStyle(0x222233, 0.4);
    this.joystickBase.fillCircle(0, 0, this.radius);
    this.joystickBase.lineStyle(2, 0x4488cc, 0.3);
    this.joystickBase.strokeCircle(0, 0, this.radius);
    this.joystickBase.setPosition(this.baseX, this.baseY);
    this.joystickBase.setScrollFactor(0);
    this.joystickBase.setDepth(1000);

    this.joystickThumb = this.scene.add.graphics();
    this.joystickThumb.fillStyle(0x4488cc, 0.6);
    this.joystickThumb.fillCircle(0, 0, 14);
    this.joystickThumb.setPosition(this.baseX, this.baseY);
    this.joystickThumb.setScrollFactor(0);
    this.joystickThumb.setDepth(1001);

    this.scene.input.on('pointerdown', this.onDown, this);
    this.scene.input.on('pointermove', this.onMove, this);
    this.scene.input.on('pointerup', this.onUp, this);
  }

  private onDown(pointer: Phaser.Input.Pointer) {
    const dist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.baseX, this.baseY);
    if (dist <= this.radius * 2) {
      this.joystickActive = true;
      this.updateJoystick(pointer.x, pointer.y);
    }
  }

  private onMove(pointer: Phaser.Input.Pointer) {
    if (!this.joystickActive || !pointer.isDown) return;
    this.updateJoystick(pointer.x, pointer.y);
  }

  private onUp() {
    this.joystickActive = false;
    this.dx = 0;
    this.dy = 0;
    this.joystickThumb?.setPosition(this.baseX, this.baseY);
  }

  private updateJoystick(px: number, py: number) {
    let ox = px - this.baseX;
    let oy = py - this.baseY;
    const dist = Math.sqrt(ox * ox + oy * oy);
    if (dist > this.radius) {
      ox = (ox / dist) * this.radius;
      oy = (oy / dist) * this.radius;
    }
    this.joystickThumb?.setPosition(this.baseX + ox, this.baseY + oy);
    this.dx = ox / this.radius;
    this.dy = oy / this.radius;
  }

  destroy() {
    this.scene.input.off('pointerdown', this.onDown, this);
    this.scene.input.off('pointermove', this.onMove, this);
    this.scene.input.off('pointerup', this.onUp, this);
    this.joystickBase?.destroy();
    this.joystickThumb?.destroy();
  }
}
