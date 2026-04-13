/* ── Boot Scene — Polished pixel art loading screen ── */

import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '../config';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  create() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    // Dark background
    this.cameras.main.setBackgroundColor(0x0d1117);

    // Title
    const title = this.add.text(cx, cy - 60, 'REALTALK', {
      fontFamily: 'monospace',
      fontSize: '28px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    title.setAlpha(0);
    this.tweens.add({
      targets: title,
      alpha: 1,
      duration: 600,
      ease: 'Sine.easeOut',
    });

    // Subtitle
    const sub = this.add.text(cx, cy - 32, 'S I M U L A T O R', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#888899',
    }).setOrigin(0.5);
    sub.setAlpha(0);
    this.tweens.add({
      targets: sub,
      alpha: 1,
      duration: 400,
      delay: 300,
    });

    // Progress bar background
    const barW = 240;
    const barH = 10;
    const barX = cx - barW / 2;
    const barY = cy + 20;

    const barBg = this.add.graphics();
    barBg.fillStyle(0x222233);
    barBg.fillRoundedRect(barX - 1, barY - 1, barW + 2, barH + 2, 4);

    const barFill = this.add.graphics();

    // Loading step text
    const steps = [
      'Generating textures...',
      'Building floor tiles...',
      'Rendering furniture...',
      'Spawning characters...',
      'Setting up camera...',
      'Almost ready...',
    ];

    const stepText = this.add.text(cx, barY + barH + 14, steps[0]!, {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#667788',
    }).setOrigin(0.5);

    // Animated progress bar
    let progress = 0;
    let stepIndex = 0;

    this.time.addEvent({
      delay: 25,
      repeat: 40,
      callback: () => {
        progress += 1 / 40;
        const clamped = Math.min(progress, 1);

        barFill.clear();
        // Green gradient fill
        const w = (barW - 2) * clamped;
        for (let i = 0; i < w; i++) {
          const t = i / barW;
          const r = Math.floor(0x44 - t * 0x10);
          const gr = Math.floor(0xcc - t * 0x44);
          const b = Math.floor(0x88 - t * 0x20);
          barFill.fillStyle((r << 16) | (gr << 8) | b);
          barFill.fillRect(barX + 1 + i, barY + 1, 1, barH - 2);
        }

        // Update step text
        const newStep = Math.min(Math.floor(clamped * steps.length), steps.length - 1);
        if (newStep !== stepIndex) {
          stepIndex = newStep;
          stepText.setText(steps[stepIndex]!);
        }
      },
    });

    // Transition after loading
    this.time.delayedCall(1400, () => {
      const targetScene = this.registry.get('targetScene') || 'OfficeScene';
      // Crossfade effect
      this.cameras.main.fadeOut(400, 0x0d, 0x11, 0x17);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start(targetScene);
      });
    });
  }
}
