/* ── Base Isometric Scene — shared logic for all map scenes ── */

import Phaser from 'phaser';
import { MapLayout, NpcMood, SubLayer } from '../types/game.types';
import { gridToScreen, isoDepth, calcMapOffset, gridDistance } from '../systems/IsoEngine';
import { CollisionMap } from '../systems/CollisionMap';
import { generateAllTextures } from '../systems/PixelAssets';
import { Player } from '../entities/Player';
import { NPC } from '../entities/NPC';
import { ParticleSystem } from '../systems/ParticleSystem';
import { EventBridge } from '../EventBridge';
import {
  CAMERA_ZOOM, CAMERA_ZOOM_DIALOG, CAMERA_LERP,
  GAME_WIDTH, GAME_HEIGHT, HALF_TILE_W, HALF_TILE_H,
  NPC_INTERACT_RADIUS, NPC_PROXIMITY_RADIUS,
} from '../config';

export abstract class BaseIsoScene extends Phaser.Scene {
  protected abstract mapType: 'office' | 'airport';
  protected abstract layout: MapLayout;

  protected player!: Player;
  protected npcs: NPC[] = [];
  protected collision!: CollisionMap;
  protected cursors!: Phaser.Types.Input.Keyboard.CursorKeys | null;
  protected offsetX = 0;
  protected offsetY = 0;
  protected paused = false;
  protected dialogZoom = false;

  // Proximity tracking
  private nearbyNpcId: string | null = null;

  // World bounds (pixel coords)
  private worldMinX = 0;
  private worldMinY = 0;
  private worldMaxX = 0;
  private worldMaxY = 0;

  // Keyboard keys
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  // Ambient systems
  private particles!: ParticleSystem;
  private furnitureShadows: Phaser.GameObjects.Sprite[] = [];

  // Monitor flicker timer
  private monitorFlickerTimer = 0;
  private monitorFlickerInterval = 10000;

  create() {
    // Generate all pixel art textures
    generateAllTextures(this, this.mapType);

    // Calculate map offset for centering
    const off = calcMapOffset(this.layout.cols, this.layout.rows, GAME_WIDTH, GAME_HEIGHT);
    this.offsetX = off.x;
    this.offsetY = off.y;

    // Compute world bounds
    this.computeWorldBounds();

    // Collision map
    this.collision = new CollisionMap(this.layout);

    // ── BUG FIX 1: Background fill matching floor color ──
    // Draw a large rectangle behind the map so edges blend seamlessly
    const bgColor = this.mapType === 'office' ? 0x7a6b5a : 0xcccccc;
    const bg = this.add.graphics();
    bg.fillStyle(bgColor);
    bg.fillRect(
      this.worldMinX - 100,
      this.worldMinY - 100,
      (this.worldMaxX - this.worldMinX) + 200,
      (this.worldMaxY - this.worldMinY) + 200,
    );
    bg.setDepth(-10);

    // Render the world
    this.renderFloor();
    this.renderWallsAndFurniture();
    this.renderLightBeams();

    // Spawn player
    const sp = this.layout.playerSpawn;
    this.player = new Player(this, sp.col, sp.row, this.offsetX, this.offsetY, this.collision);

    // Spawn NPCs
    for (const ns of this.layout.npcs) {
      const npc = new NPC(this, ns, this.offsetX, this.offsetY);
      this.npcs.push(npc);
    }

    // ── BUG FIX 3: Input — register keys with capture enabled ──
    this.cursors = this.input.keyboard?.createCursorKeys() ?? null;
    if (this.input.keyboard) {
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W, true, false);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A, true, false);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S, true, false);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D, true, false);
      this.keyE = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E, true, false);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, true, false);
    }

    // ── BUG FIX 1 & 2: Camera setup with strict bounds + follow ──
    const cam = this.cameras.main;
    cam.setZoom(CAMERA_ZOOM);
    cam.setBackgroundColor(bgColor);

    // Set strict camera bounds matching the rendered isometric map
    const pad = 8;
    cam.setBounds(
      this.worldMinX - pad,
      this.worldMinY - pad,
      (this.worldMaxX - this.worldMinX) + pad * 2,
      (this.worldMaxY - this.worldMinY) + pad * 2,
    );

    // ── BUG FIX 2: Camera follows player with lerp, bounds handle edge clamping ──
    const playerSprite = this.player.getSprite();
    cam.startFollow(playerSprite, true, CAMERA_LERP, CAMERA_LERP);
    cam.setDeadzone(0, 0); // No dead zone — follow every pixel

    // EventBridge listeners
    EventBridge.on('game:pause', this.onPause);
    EventBridge.on('game:resume', this.onResume);
    EventBridge.on('npc:mood:update', this.onMoodUpdate);
    EventBridge.on('game:destroy', this.onDestroy);

    // Launch UIScene in parallel
    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene');
    }

    // Ambient particles
    this.particles = new ParticleSystem(this);
    this.setupAmbientEffects();

    // Randomize first monitor flicker
    this.monitorFlickerInterval = 8000 + Math.random() * 7000;
  }

  /** Compute the bounding box of the isometric map in world-pixel coords */
  private computeWorldBounds() {
    const cols = this.layout.cols;
    const rows = this.layout.rows;
    const topCorner = gridToScreen(0, 0, this.offsetX, this.offsetY);
    const rightCorner = gridToScreen(cols - 1, 0, this.offsetX, this.offsetY);
    const bottomCorner = gridToScreen(cols - 1, rows - 1, this.offsetX, this.offsetY);
    const leftCorner = gridToScreen(0, rows - 1, this.offsetX, this.offsetY);

    this.worldMinX = leftCorner.x - HALF_TILE_W;
    this.worldMaxX = rightCorner.x + HALF_TILE_W;
    this.worldMinY = topCorner.y - HALF_TILE_H - 48; // Extra for wall height
    this.worldMaxY = bottomCorner.y + HALF_TILE_H + 16;
  }

  update(_time: number, delta: number) {
    if (this.paused) {
      for (const npc of this.npcs) npc.update(delta);
      return;
    }

    // Combined arrow + WASD input
    const up = (this.cursors?.up.isDown ?? false) || this.keyW?.isDown;
    const down = (this.cursors?.down.isDown ?? false) || this.keyS?.isDown;
    const left = (this.cursors?.left.isDown ?? false) || this.keyA?.isDown;
    const right = (this.cursors?.right.isDown ?? false) || this.keyD?.isDown;

    this.player.updateWithInput(delta, up, down, left, right);

    // NPC updates
    for (const npc of this.npcs) {
      npc.update(delta);
    }

    // Proximity checks
    this.checkNpcProximity();

    // ── BUG FIX 3: E or Space key to interact ──
    if (this.nearbyNpcId) {
      const justE = this.keyE && Phaser.Input.Keyboard.JustDown(this.keyE);
      const justSpace = this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace);
      if (justE || justSpace) {
        console.log('[RealTalk] SPACE/E pressed — interacting with NPC:', this.nearbyNpcId);
        const npc = this.npcs.find(n => n.id === this.nearbyNpcId);
        if (npc) {
          console.log('[RealTalk] Emitting npc:interact for', npc.name);
          EventBridge.emit('npc:interact', { npcId: npc.id, npcName: npc.name, role: npc.role });
        }
      }
    }

    // Dialog zoom transition
    this.updateZoom();

    // Monitor flicker effect
    this.updateMonitorFlicker(delta);
  }

  // ─── Rendering ─────────────────────────────────────────

  private renderFloor() {
    for (let r = 0; r < this.layout.rows; r++) {
      for (let c = 0; c < this.layout.cols; c++) {
        const tile = this.layout.tiles[r]?.[c];
        if (!tile) continue;
        const type = tile.type;
        if (type.startsWith('wall') || type === 'door') continue;

        // Determine floor texture
        let textureKey = 'floor';
        if (type === 'floor-carpet') textureKey = 'floor-carpet';
        else if (type === 'floor-tile-alt') textureKey = 'floor-tile-alt';
        else if (type === 'floor-guide') textureKey = 'floor-guide';
        else if (!type.startsWith('floor')) {
          // It's furniture — use alternating floor underneath
          textureKey = (c + r) % 2 === 0 ? 'floor' : (this.textures.exists('floor-alt') ? 'floor-alt' : 'floor');
        } else {
          textureKey = (c + r) % 2 === 0 ? 'floor' : (this.textures.exists('floor-alt') ? 'floor-alt' : 'floor');
        }

        const pos = gridToScreen(c, r, this.offsetX, this.offsetY);
        const sprite = this.add.sprite(pos.x, pos.y, textureKey);
        sprite.setDepth(isoDepth(c, r, SubLayer.Floor));
      }
    }
  }

  private renderWallsAndFurniture() {
    for (let r = 0; r < this.layout.rows; r++) {
      for (let c = 0; c < this.layout.cols; c++) {
        const tile = this.layout.tiles[r]?.[c];
        if (!tile) continue;
        const type = tile.type;
        if (type.startsWith('floor')) continue;

        const pos = gridToScreen(c, r, this.offsetX, this.offsetY);

        if (type.startsWith('wall') || type === 'door') {
          const key = this.textures.exists(type) ? type : 'wall-n';
          const wall = this.add.sprite(pos.x, pos.y - 16, key);
          wall.setDepth(isoDepth(c, r, SubLayer.Furniture));
        } else {
          // Furniture items — render floor underneath (already done in renderFloor)
          if (this.textures.exists(type)) {
            // Furniture shadow on floor
            if (this.textures.exists('furniture-shadow')) {
              const shadow = this.add.sprite(pos.x + 3, pos.y + 3, 'furniture-shadow');
              shadow.setDepth(isoDepth(c, r, SubLayer.Shadow));
              this.furnitureShadows.push(shadow);
            }
            // Furniture sprite (shifted up slightly for height)
            const furn = this.add.sprite(pos.x, pos.y - 8, type);
            furn.setDepth(isoDepth(c, r, SubLayer.Furniture));
          }
        }
      }
    }
  }

  /** Render light beams near windows */
  private renderLightBeams() {
    if (!this.textures.exists('light-beam')) return;
    for (let r = 0; r < this.layout.rows; r++) {
      for (let c = 0; c < this.layout.cols; c++) {
        const tile = this.layout.tiles[r]?.[c];
        if (!tile || tile.type !== 'wall-window') continue;
        // Place light beam on the floor tile diagonal to the window
        const floorR = r + 1;
        const floorC = c;
        if (floorR < this.layout.rows) {
          const pos = gridToScreen(floorC, floorR, this.offsetX, this.offsetY);
          const beam = this.add.sprite(pos.x, pos.y, 'light-beam');
          beam.setDepth(isoDepth(floorC, floorR, SubLayer.Floor) + 0.5);
          beam.setAlpha(0.3);
        }
      }
    }
  }

  /** Setup ambient dust, steam, etc. */
  private setupAmbientEffects() {
    const mapW = this.worldMaxX - this.worldMinX;
    const mapH = this.worldMaxY - this.worldMinY;

    // Dust particles near windows
    if (this.layout.ambientParticles?.includes('particle-dust')) {
      this.particles.addDust(mapW, mapH);
    }

    // Steam near coffee machine
    for (let r = 0; r < this.layout.rows; r++) {
      for (let c = 0; c < this.layout.cols; c++) {
        const tile = this.layout.tiles[r]?.[c];
        if (tile?.type === 'coffee-machine') {
          const pos = gridToScreen(c, r, this.offsetX, this.offsetY);
          this.particles.addSteamAt(pos.x, pos.y - 16);
        }
      }
    }
  }

  /** Monitor flicker: randomly pulse one monitor */
  private updateMonitorFlicker(delta: number) {
    this.monitorFlickerTimer += delta;
    if (this.monitorFlickerTimer >= this.monitorFlickerInterval) {
      this.monitorFlickerTimer = 0;
      this.monitorFlickerInterval = 8000 + Math.random() * 7000;
      // No standalone monitor sprites to flicker in current setup — effect is visual sugar
    }
  }

  // ─── NPC Proximity ─────────────────────────────────────

  private checkNpcProximity() {
    const pPos = this.player.getGridPos();
    let closestId: string | null = null;
    let closestDist = Infinity;

    for (const npc of this.npcs) {
      const dist = gridDistance(pPos, npc.getGridPos());
      if (dist <= NPC_PROXIMITY_RADIUS && dist < closestDist) {
        closestDist = dist;
        closestId = npc.id;
      }
    }

    // Enter/exit proximity
    if (closestId !== this.nearbyNpcId) {
      if (this.nearbyNpcId) {
        const oldNpc = this.npcs.find(n => n.id === this.nearbyNpcId);
        oldNpc?.setHighlight(false);
        EventBridge.emit('npc:proximity:exit', { npcId: this.nearbyNpcId });
      }
      if (closestId) {
        const newNpc = this.npcs.find(n => n.id === closestId);
        newNpc?.setHighlight(true);
        EventBridge.emit('npc:proximity:enter', { npcId: closestId, npcName: newNpc?.name });
        console.log('[RealTalk] Near NPC:', closestId, 'distance:', closestDist.toFixed(2));
      }
      this.nearbyNpcId = closestDist <= NPC_INTERACT_RADIUS ? closestId : null;
    } else if (closestId && closestDist > NPC_INTERACT_RADIUS) {
      // Still same NPC proximity but moved out of interact range
      this.nearbyNpcId = null;
    } else if (closestId && closestDist <= NPC_INTERACT_RADIUS) {
      this.nearbyNpcId = closestId;
    }
  }

  // ─── Camera ────────────────────────────────────────────

  private updateZoom() {
    const targetZoom = this.dialogZoom ? CAMERA_ZOOM_DIALOG : CAMERA_ZOOM;
    const cam = this.cameras.main;
    cam.zoom += (targetZoom - cam.zoom) * 0.05;
  }

  // ─── Event Handlers ────────────────────────────────────

  private onPause = () => {
    this.paused = true;
    this.dialogZoom = true;
    this.player.freeze();

    // Camera: stop follow, zoom toward NPC
    const cam = this.cameras.main;
    cam.stopFollow();

    if (this.nearbyNpcId) {
      const npc = this.npcs.find(n => n.id === this.nearbyNpcId);
      if (npc) {
        const pPos = this.player.getWorldPos();
        const nPos = gridToScreen(npc.col, npc.row, this.offsetX, this.offsetY);
        const midX = (pPos.x + nPos.x) / 2;
        const midY = (pPos.y + nPos.y) / 2;
        cam.pan(midX, midY, 500, 'Sine.easeInOut');
      }
    }
    cam.zoomTo(CAMERA_ZOOM_DIALOG, 500, 'Sine.easeInOut');
  };

  private onResume = () => {
    this.paused = false;
    this.dialogZoom = false;
    this.player.unfreeze();

    // Camera: resume follow, zoom back
    const cam = this.cameras.main;
    const playerSprite = this.player.getSprite();
    cam.startFollow(playerSprite, true, CAMERA_LERP, CAMERA_LERP);
    cam.setDeadzone(0, 0);
    cam.zoomTo(CAMERA_ZOOM, 400, 'Sine.easeInOut');
  };

  private onMoodUpdate = (data: unknown) => {
    const { npcId, mood } = data as { npcId: string; mood: NpcMood };
    const npc = this.npcs.find(n => n.id === npcId);
    npc?.setMood(mood);
  };

  private onDestroy = () => {
    EventBridge.off('game:pause', this.onPause);
    EventBridge.off('game:resume', this.onResume);
    EventBridge.off('npc:mood:update', this.onMoodUpdate);
    EventBridge.off('game:destroy', this.onDestroy);
  };

  shutdown() {
    this.onDestroy();
    this.particles?.destroy();
    for (const npc of this.npcs) npc.destroy();
    this.player.destroy();
  }
}
