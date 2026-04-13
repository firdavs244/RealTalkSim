/* ── Camera Manager — smooth follow + dialog zoom ── */

import Phaser from 'phaser';
import { CAMERA_ZOOM, CAMERA_ZOOM_DIALOG, CAMERA_LERP } from '../config';

export class CameraManager {
  private cam: Phaser.Cameras.Scene2D.Camera;
  private targetX = 0;
  private targetY = 0;
  private dialogMode = false;

  constructor(camera: Phaser.Cameras.Scene2D.Camera) {
    this.cam = camera;
    this.cam.setZoom(CAMERA_ZOOM);
  }

  setTarget(x: number, y: number) {
    this.targetX = x;
    this.targetY = y;
  }

  setDialogMode(on: boolean) {
    this.dialogMode = on;
  }

  update() {
    const scrollX = this.targetX - this.cam.width / (2 * this.cam.zoom);
    const scrollY = this.targetY - this.cam.height / (2 * this.cam.zoom);
    this.cam.scrollX += (scrollX - this.cam.scrollX) * CAMERA_LERP;
    this.cam.scrollY += (scrollY - this.cam.scrollY) * CAMERA_LERP;

    const targetZoom = this.dialogMode ? CAMERA_ZOOM_DIALOG : CAMERA_ZOOM;
    this.cam.zoom += (targetZoom - this.cam.zoom) * 0.05;
  }
}
