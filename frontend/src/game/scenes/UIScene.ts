/* ── UI Scene — Screen-space HUD running in parallel ── */

import Phaser from 'phaser';
import { EventBridge } from '../EventBridge';
import { GAME_WIDTH, GAME_HEIGHT, STRESS_BAR_W, STRESS_BAR_H } from '../config';
import { UI } from '../data/colors';
import { StressState } from '../types/game.types';

export class UIScene extends Phaser.Scene {
  private stressBar!: Phaser.GameObjects.Graphics;
  private stressBg!: Phaser.GameObjects.Graphics;
  private stressPulseTimer = 0;
  private interactPrompt!: Phaser.GameObjects.Container;
  private interactBubble!: Phaser.GameObjects.Container;
  private stress: StressState = { current: 0, max: 100 };

  // Mobile controls
  private isMobile = false;
  private joystickBase!: Phaser.GameObjects.Graphics;
  private joystickThumb!: Phaser.GameObjects.Graphics;
  private joystickActive = false;
  private joystickBaseX = 0;
  private joystickBaseY = 0;
  private readonly joystickRadius = 40;
  private mobileInteractBtn!: Phaser.GameObjects.Container;
  private mobileInteractVisible = false;

  constructor() {
    super({ key: 'UIScene' });
  }

  create() {
    this.cameras.main.setZoom(1);
    this.cameras.main.setScroll(0, 0);
    this.isMobile = !this.sys.game.device.os.desktop || this.scale.width < 768;

    this.createStressMeter();
    this.createInteractionPrompt();

    if (this.isMobile) {
      this.createMobileControls();
    }

    // Event listeners
    EventBridge.on('npc:proximity:enter', this.showPrompt);
    EventBridge.on('npc:proximity:exit', this.hidePrompt);
    EventBridge.on('stress:update', this.onStressUpdate);
    EventBridge.on('game:pause', this.hidePrompt);
    EventBridge.on('game:destroy', this.onDestroy);
  }

  update(_time: number, delta: number) {
    // Stress bar pulsing at > 75%
    const pct = this.stress.current / this.stress.max;
    if (pct > 0.75) {
      this.stressPulseTimer += delta;
      const pulseAlpha = 0.8 + Math.sin(this.stressPulseTimer * 0.004) * 0.2;
      this.stressBar.setAlpha(pulseAlpha);
    } else {
      this.stressBar.setAlpha(1);
    }

    // Interaction bubble pulse (scale 0.92 → 1.08)
    if (this.interactBubble.visible) {
      const scale = 1 + Math.sin(Date.now() * 0.005) * 0.08;
      this.interactBubble.setScale(scale);
    }
  }

  // ── Stress Meter ──

  private createStressMeter() {
    const barX = (GAME_WIDTH - STRESS_BAR_W) / 2;
    const barY = 14;

    // "STRESS" label
    this.add.text(GAME_WIDTH / 2, barY - 2, 'STRESS', {
      fontFamily: 'monospace',
      fontSize: '8px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5, 1);

    // Background
    this.stressBg = this.add.graphics();
    this.stressBg.fillStyle(UI.stressBgOuter);
    this.stressBg.fillRoundedRect(barX - 2, barY - 1, STRESS_BAR_W + 4, STRESS_BAR_H + 2, 4);
    this.stressBg.fillStyle(UI.stressBgInner);
    this.stressBg.fillRoundedRect(barX, barY, STRESS_BAR_W, STRESS_BAR_H, 3);

    // Fill bar
    this.stressBar = this.add.graphics();
    this.updateStressBar();
  }

  private updateStressBar() {
    const barX = (GAME_WIDTH - STRESS_BAR_W) / 2;
    const barY = 14;
    const pct = this.stress.current / this.stress.max;

    this.stressBar.clear();
    if (pct <= 0) return;

    const w = STRESS_BAR_W * pct;

    // Gradient fill: green → yellow → red
    const steps = Math.ceil(w);
    for (let i = 0; i < steps; i++) {
      const t = i / STRESS_BAR_W;
      let r: number, gr: number, b: number;
      if (t < 0.5) {
        // Green to yellow
        const lt = t * 2;
        r = Math.floor(0x2e + (0xf1 - 0x2e) * lt);
        gr = Math.floor(0xcc + (0xc4 - 0xcc) * lt);
        b = Math.floor(0x71 + (0x0f - 0x71) * lt);
      } else {
        // Yellow to red
        const lt = (t - 0.5) * 2;
        r = Math.floor(0xf1 + (0xe7 - 0xf1) * lt);
        gr = Math.floor(0xc4 + (0x4c - 0xc4) * lt);
        b = Math.floor(0x0f + (0x3c - 0x0f) * lt);
      }
      const color = (r << 16) | (gr << 8) | b;
      this.stressBar.fillStyle(color);
      this.stressBar.fillRect(barX + i, barY + 1, 1, STRESS_BAR_H - 2);
    }
  }

  // ── Interaction Prompt ──

  private createInteractionPrompt() {
    // Bottom-center text prompt
    this.interactPrompt = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT - 50);
    this.interactPrompt.setVisible(false);

    const promptBg = this.add.graphics();
    promptBg.fillStyle(UI.promptBg, 0.85);
    promptBg.fillRoundedRect(-90, -14, 180, 28, 6);
    promptBg.lineStyle(1, UI.promptBorder, 0.6);
    promptBg.strokeRoundedRect(-90, -14, 180, 28, 6);
    this.interactPrompt.add(promptBg);

    const promptText = this.add.text(0, 0, 'Press SPACE to talk', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#ffffff',
    }).setOrigin(0.5);
    this.interactPrompt.add(promptText);
    this.interactPrompt.setAlpha(0);

    // Floating bubble (shown above the scene area, center-top)
    this.interactBubble = this.add.container(GAME_WIDTH / 2, 60);
    this.interactBubble.setVisible(false);
    const bubbleBg = this.add.graphics();
    bubbleBg.fillStyle(UI.interactBubbleBg, 0.8);
    bubbleBg.fillRoundedRect(-24, -10, 48, 20, 4);
    this.interactBubble.add(bubbleBg);
    const bubbleText = this.add.text(0, 0, 'SPACE', {
      fontFamily: 'monospace',
      fontSize: '9px',
      color: '#ffffff',
      fontStyle: 'bold',
    }).setOrigin(0.5);
    this.interactBubble.add(bubbleText);
  }

  // ── Mobile Controls ──

  private createMobileControls() {
    // Virtual joystick — bottom-left
    this.joystickBaseX = 80;
    this.joystickBaseY = GAME_HEIGHT - 80;

    this.joystickBase = this.add.graphics();
    this.joystickBase.fillStyle(UI.touchButtonBg, 0.35);
    this.joystickBase.fillCircle(0, 0, this.joystickRadius);
    this.joystickBase.lineStyle(2, UI.touchButton, 0.3);
    this.joystickBase.strokeCircle(0, 0, this.joystickRadius);
    this.joystickBase.setPosition(this.joystickBaseX, this.joystickBaseY);
    this.joystickBase.setScrollFactor(0);
    this.joystickBase.setDepth(1000);

    this.joystickThumb = this.add.graphics();
    this.joystickThumb.fillStyle(UI.touchButton, 0.5);
    this.joystickThumb.fillCircle(0, 0, 14);
    this.joystickThumb.setPosition(this.joystickBaseX, this.joystickBaseY);
    this.joystickThumb.setScrollFactor(0);
    this.joystickThumb.setDepth(1001);

    // Interact button — bottom-right (only visible near NPC)
    const btnX = GAME_WIDTH - 80;
    const btnY = GAME_HEIGHT - 80;
    this.mobileInteractBtn = this.add.container(btnX, btnY);
    this.mobileInteractBtn.setVisible(false);
    this.mobileInteractBtn.setDepth(1000);

    const btnBg = this.add.graphics();
    btnBg.fillStyle(UI.touchButton, 0.5);
    btnBg.fillCircle(0, 0, 28);
    btnBg.lineStyle(2, 0xffffff, 0.3);
    btnBg.strokeCircle(0, 0, 28);
    this.mobileInteractBtn.add(btnBg);

    const btnIcon = this.add.text(0, 0, '💬', {
      fontSize: '20px',
    }).setOrigin(0.5);
    this.mobileInteractBtn.add(btnIcon);

    // Touch events
    this.input.on('pointerdown', this.onTouchDown, this);
    this.input.on('pointermove', this.onTouchMove, this);
    this.input.on('pointerup', this.onTouchUp, this);
  }

  private onTouchDown(pointer: Phaser.Input.Pointer) {
    // Check if near joystick
    const jDist = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.joystickBaseX, this.joystickBaseY);
    if (jDist <= this.joystickRadius * 2) {
      this.joystickActive = true;
      this.updateJoystick(pointer.x, pointer.y);
      return;
    }

    // Check interact button
    if (this.mobileInteractVisible) {
      const btnX = GAME_WIDTH - 80;
      const btnY = GAME_HEIGHT - 80;
      const bDist = Phaser.Math.Distance.Between(pointer.x, pointer.y, btnX, btnY);
      if (bDist <= 40) {
        // Trigger SPACE-equivalent
        EventBridge.emit('mobile:interact');
      }
    }
  }

  private onTouchMove(pointer: Phaser.Input.Pointer) {
    if (!this.joystickActive || !pointer.isDown) return;
    this.updateJoystick(pointer.x, pointer.y);
  }

  private onTouchUp() {
    this.joystickActive = false;
    this.joystickThumb?.setPosition(this.joystickBaseX, this.joystickBaseY);
    EventBridge.emit('mobile:joystick', { dx: 0, dy: 0 });
  }

  private updateJoystick(px: number, py: number) {
    let ox = px - this.joystickBaseX;
    let oy = py - this.joystickBaseY;
    const dist = Math.sqrt(ox * ox + oy * oy);
    if (dist > this.joystickRadius) {
      ox = (ox / dist) * this.joystickRadius;
      oy = (oy / dist) * this.joystickRadius;
    }
    this.joystickThumb?.setPosition(this.joystickBaseX + ox, this.joystickBaseY + oy);
    const dx = ox / this.joystickRadius;
    const dy = oy / this.joystickRadius;
    EventBridge.emit('mobile:joystick', { dx, dy });
  }

  // ── Event Handlers ──

  private showPrompt = (data?: unknown) => {
    const { npcName } = (data as { npcName?: string }) ?? {};
    const text = this.interactPrompt.getAt(1) as Phaser.GameObjects.Text;
    text.setText(npcName ? `Press SPACE to talk to ${npcName}` : 'Press SPACE to talk');

    // Slide up animation
    this.interactPrompt.setVisible(true);
    this.interactPrompt.y = GAME_HEIGHT - 30;
    this.tweens.add({
      targets: this.interactPrompt,
      y: GAME_HEIGHT - 50,
      alpha: 1,
      duration: 200,
      ease: 'Back.easeOut',
    });

    this.interactBubble.setVisible(true);

    if (this.isMobile) {
      this.mobileInteractBtn?.setVisible(true);
      this.mobileInteractVisible = true;
    }
  };

  private hidePrompt = () => {
    this.tweens.add({
      targets: this.interactPrompt,
      y: GAME_HEIGHT - 30,
      alpha: 0,
      duration: 150,
      ease: 'Sine.easeIn',
      onComplete: () => {
        this.interactPrompt.setVisible(false);
      },
    });
    this.interactBubble.setVisible(false);

    if (this.isMobile) {
      this.mobileInteractBtn?.setVisible(false);
      this.mobileInteractVisible = false;
    }
  };

  private onStressUpdate = (data?: unknown) => {
    const s = data as StressState;
    this.stress = s;
    this.updateStressBar();
  };

  private onDestroy = () => {
    EventBridge.off('npc:proximity:enter', this.showPrompt);
    EventBridge.off('npc:proximity:exit', this.hidePrompt);
    EventBridge.off('stress:update', this.onStressUpdate);
    EventBridge.off('game:pause', this.hidePrompt);
    EventBridge.off('game:destroy', this.onDestroy);
  };
}
