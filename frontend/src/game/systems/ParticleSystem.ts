/* ── Particle System — ambient dust, steam, sparkle effects ── */

import Phaser from 'phaser';

export class ParticleSystem {
  private emitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];

  constructor(private scene: Phaser.Scene) {}

  /** Create ambient dust particles across the scene */
  addDust(worldWidth: number, worldHeight: number) {
    if (!this.scene.textures.exists('particle-dust')) return;
    const emitter = this.scene.add.particles(0, 0, 'particle-dust', {
      x: { min: -worldWidth / 2, max: worldWidth / 2 },
      y: { min: -worldHeight / 2, max: worldHeight / 2 },
      lifespan: 4000,
      speed: { min: 2, max: 8 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.3, end: 0 },
      frequency: 800,
      quantity: 1,
    });
    emitter.setDepth(9999);
    this.emitters.push(emitter);
  }

  /** Create steam near coffee machine / kitchen area */
  addSteamAt(x: number, y: number) {
    if (!this.scene.textures.exists('particle-steam')) return;
    const emitter = this.scene.add.particles(x, y, 'particle-steam', {
      lifespan: 2000,
      speed: { min: 4, max: 10 },
      angle: { min: 250, max: 290 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.4, end: 0 },
      frequency: 600,
      quantity: 1,
    });
    emitter.setDepth(9998);
    this.emitters.push(emitter);
  }

  /** Sparkle burst at a specific point (e.g., for mood change) */
  burstAt(x: number, y: number, key = 'particle-sparkle', count = 8) {
    if (!this.scene.textures.exists(key)) return;
    const emitter = this.scene.add.particles(x, y, key, {
      lifespan: 600,
      speed: { min: 20, max: 50 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      quantity: count,
      emitting: false,
    });
    emitter.setDepth(9999);
    emitter.explode(count);
    this.scene.time.delayedCall(800, () => emitter.destroy());
  }

  destroy() {
    for (const e of this.emitters) e.destroy();
    this.emitters = [];
  }
}
