/* ── PhaserGame — Create / destroy game instance ── */

import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { OfficeScene } from './scenes/OfficeScene';
import { AirportScene } from './scenes/AirportScene';
import { UIScene } from './scenes/UIScene';
import { GAME_WIDTH, GAME_HEIGHT } from './config';

let game: Phaser.Game | null = null;

export const PhaserGame = {
  create(container: HTMLElement, scenarioType?: string) {
    if (game) return;

    const targetScene = scenarioType === 'airport' ? 'AirportScene' : 'OfficeScene';

    game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: GAME_WIDTH,
      height: GAME_HEIGHT,
      pixelArt: true,
      roundPixels: true,
      antialias: false,
      backgroundColor: '#1a1a2e',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      input: {
        keyboard: {
          target: window,
        },
      },
      physics: {
        default: 'arcade',
        arcade: { debug: false },
      },
      scene: [BootScene, OfficeScene, AirportScene, UIScene],
      callbacks: {
        postBoot: (g) => {
          g.registry.set('targetScene', targetScene);
          // Ensure canvas gets focus for keyboard events
          const canvas = g.canvas;
          canvas.setAttribute('tabindex', '1');
          canvas.focus();
          canvas.addEventListener('click', () => canvas.focus());
        },
      },
    });
  },

  destroy() {
    if (game) {
      game.destroy(true);
      game = null;
    }
  },

  isRunning(): boolean {
    return game !== null;
  },
};
