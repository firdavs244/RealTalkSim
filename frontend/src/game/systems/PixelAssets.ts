/* ── Pixel Art Asset Factory ──
 *  All textures generated via Phaser.Graphics + generateTexture().
 *  Every furniture piece uses 3-face isometric shading (top=light, left=mid, right=dark).
 */

import Phaser from 'phaser';
import { OFFICE, AIRPORT, CHAR, UI } from '../data/colors';
import { ISO_TILE_W, ISO_TILE_H, HALF_TILE_W, HALF_TILE_H } from '../config';

// ─── helpers ──────────────────────────────────────────────

function px(g: Phaser.GameObjects.Graphics, x: number, y: number, color: number, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, 1, 1);
}

function rect(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

function diamond(g: Phaser.GameObjects.Graphics, cx: number, cy: number, hw: number, hh: number, color: number, alpha = 1) {
  g.fillStyle(color, alpha);
  g.beginPath();
  g.moveTo(cx, cy - hh);
  g.lineTo(cx + hw, cy);
  g.lineTo(cx, cy + hh);
  g.lineTo(cx - hw, cy);
  g.closePath();
  g.fillPath();
}

/** Draw isometric box: top face, left face, right face with 3-shade lighting */
function isoBox(
  g: Phaser.GameObjects.Graphics,
  cx: number, topY: number,
  hw: number, hh: number, height: number,
  topColor: number, leftColor: number, rightColor: number,
) {
  // Top face (diamond)
  diamond(g, cx, topY, hw, hh, topColor);
  // Left face
  g.fillStyle(leftColor);
  g.beginPath();
  g.moveTo(cx, topY + hh);
  g.lineTo(cx - hw, topY);
  g.lineTo(cx - hw, topY + height);
  g.lineTo(cx, topY + hh + height);
  g.closePath();
  g.fillPath();
  // Right face
  g.fillStyle(rightColor);
  g.beginPath();
  g.moveTo(cx, topY + hh);
  g.lineTo(cx + hw, topY);
  g.lineTo(cx + hw, topY + height);
  g.lineTo(cx, topY + hh + height);
  g.closePath();
  g.fillPath();
}

function gen(scene: Phaser.Scene, key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) {
  if (scene.textures.exists(key)) return;
  const g = scene.add.graphics();
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

// ─── PUBLIC ───────────────────────────────────────────────

export function generateAllTextures(scene: Phaser.Scene, mapType: 'office' | 'airport') {
  generateFloorTiles(scene, mapType);
  generateWalls(scene, mapType);
  if (mapType === 'office') generateOfficeFurniture(scene);
  else generateAirportFurniture(scene);
  generateCharacters(scene);
  generateMoodIndicators(scene);
  generateUITextures(scene);
  generateParticleTextures(scene);
  generateShadowTexture(scene);
}

// ─── FLOOR TILES ──────────────────────────────────────────

function generateFloorTiles(scene: Phaser.Scene, mapType: 'office' | 'airport') {
  const pal = mapType === 'office' ? OFFICE : AIRPORT;

  // Main floor tile with subtle variation
  gen(scene, 'floor', ISO_TILE_W, ISO_TILE_H, (g) => {
    diamond(g, HALF_TILE_W, HALF_TILE_H, HALF_TILE_W, HALF_TILE_H, pal.floorBase);
    // 1px border between tiles
    g.lineStyle(1, pal.floorDark, 0.4);
    g.beginPath();
    g.moveTo(HALF_TILE_W, 0);
    g.lineTo(ISO_TILE_W, HALF_TILE_H);
    g.lineTo(HALF_TILE_W, ISO_TILE_H);
    g.lineTo(0, HALF_TILE_H);
    g.closePath();
    g.strokePath();
    // Noise for texture
    for (let i = 0; i < 24; i++) {
      const rx = HALF_TILE_W + Math.floor(Math.random() * 24 - 12);
      const ry = HALF_TILE_H + Math.floor(Math.random() * 8 - 4);
      px(g, rx, ry, Math.random() > 0.5 ? pal.floorLight : pal.floorDark, 0.25);
    }
  });

  // Alt floor (slight color shift for checkerboard feel)
  gen(scene, 'floor-alt', ISO_TILE_W, ISO_TILE_H, (g) => {
    diamond(g, HALF_TILE_W, HALF_TILE_H, HALF_TILE_W, HALF_TILE_H, pal.floorLight);
    g.lineStyle(1, pal.floorDark, 0.4);
    g.beginPath();
    g.moveTo(HALF_TILE_W, 0);
    g.lineTo(ISO_TILE_W, HALF_TILE_H);
    g.lineTo(HALF_TILE_W, ISO_TILE_H);
    g.lineTo(0, HALF_TILE_H);
    g.closePath();
    g.strokePath();
  });

  if (mapType === 'office') {
    gen(scene, 'floor-carpet', ISO_TILE_W, ISO_TILE_H, (g) => {
      diamond(g, HALF_TILE_W, HALF_TILE_H, HALF_TILE_W, HALF_TILE_H, OFFICE.carpet);
      for (let i = 0; i < 16; i++) {
        const rx = HALF_TILE_W + Math.floor(Math.random() * 16 - 8);
        const ry = HALF_TILE_H + Math.floor(Math.random() * 6 - 3);
        px(g, rx, ry, OFFICE.carpetDark, 0.3);
      }
    });
  }

  if (mapType === 'airport') {
    gen(scene, 'floor-tile-alt', ISO_TILE_W, ISO_TILE_H, (g) => {
      diamond(g, HALF_TILE_W, HALF_TILE_H, HALF_TILE_W, HALF_TILE_H, AIRPORT.floorTileAlt);
      g.lineStyle(1, AIRPORT.floorDark, 0.3);
      g.beginPath();
      g.moveTo(HALF_TILE_W, 0);
      g.lineTo(ISO_TILE_W, HALF_TILE_H);
      g.lineTo(HALF_TILE_W, ISO_TILE_H);
      g.lineTo(0, HALF_TILE_H);
      g.closePath();
      g.strokePath();
    });

    // Yellow guide lines on floor
    gen(scene, 'floor-guide', ISO_TILE_W, ISO_TILE_H, (g) => {
      diamond(g, HALF_TILE_W, HALF_TILE_H, HALF_TILE_W, HALF_TILE_H, pal.floorBase);
      // Yellow stripe through center
      g.lineStyle(3, AIRPORT.floorGuide, 0.8);
      g.beginPath();
      g.moveTo(HALF_TILE_W - 12, HALF_TILE_H + 2);
      g.lineTo(HALF_TILE_W + 12, HALF_TILE_H - 2);
      g.strokePath();
    });
  }
}

// ─── WALLS ────────────────────────────────────────────────

function generateWalls(scene: Phaser.Scene, mapType: 'office' | 'airport') {
  const pal = mapType === 'office' ? OFFICE : AIRPORT;
  const wallH = 32;

  // North wall
  gen(scene, 'wall-n', ISO_TILE_W, ISO_TILE_H + wallH, (g) => {
    // Top face
    diamond(g, HALF_TILE_W, wallH, HALF_TILE_W, HALF_TILE_H, pal.wallLight);
    // Right face (shadow side)
    g.fillStyle(pal.wallDark);
    g.beginPath();
    g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
    g.lineTo(ISO_TILE_W, wallH);
    g.lineTo(ISO_TILE_W, 0);
    g.lineTo(HALF_TILE_W, HALF_TILE_H);
    g.closePath();
    g.fillPath();
    // Left face
    g.fillStyle(pal.wallBase);
    g.beginPath();
    g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
    g.lineTo(0, wallH);
    g.lineTo(0, 0);
    g.lineTo(HALF_TILE_W, HALF_TILE_H);
    g.closePath();
    g.fillPath();
    // Baseboard
    rect(g, 0, wallH - 4, HALF_TILE_W, 4, pal.baseboard, 0.5);
  });

  // Corner variants (same as wall-n but mark for depth)
  for (const dir of ['nw', 'ne', 'sw', 'se']) {
    gen(scene, `wall-${dir}`, ISO_TILE_W, ISO_TILE_H + wallH, (g) => {
      diamond(g, HALF_TILE_W, wallH, HALF_TILE_W, HALF_TILE_H, pal.wallLight);
      g.fillStyle(pal.wallDark);
      g.beginPath();
      g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
      g.lineTo(ISO_TILE_W, wallH);
      g.lineTo(ISO_TILE_W, 0);
      g.lineTo(HALF_TILE_W, HALF_TILE_H);
      g.closePath();
      g.fillPath();
      g.fillStyle(pal.wallBase);
      g.beginPath();
      g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
      g.lineTo(0, wallH);
      g.lineTo(0, 0);
      g.lineTo(HALF_TILE_W, HALF_TILE_H);
      g.closePath();
      g.fillPath();
    });
  }

  // West/East wall
  for (const dir of ['w', 'e']) {
    gen(scene, `wall-${dir}`, ISO_TILE_W, ISO_TILE_H + wallH, (g) => {
      diamond(g, HALF_TILE_W, wallH, HALF_TILE_W, HALF_TILE_H, pal.wallLight);
      // Front face
      g.fillStyle(dir === 'w' ? pal.wallBase : pal.wallDark);
      g.beginPath();
      g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
      g.lineTo(ISO_TILE_W, wallH);
      g.lineTo(ISO_TILE_W, 0);
      g.lineTo(HALF_TILE_W, HALF_TILE_H);
      g.closePath();
      g.fillPath();
      // Side face
      g.fillStyle(dir === 'w' ? pal.wallDark : pal.wallBase);
      g.beginPath();
      g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
      g.lineTo(0, wallH);
      g.lineTo(0, 0);
      g.lineTo(HALF_TILE_W, HALF_TILE_H);
      g.closePath();
      g.fillPath();
      // Baseboard
      rect(g, 0, wallH - 4, ISO_TILE_W, 4, pal.baseboard, 0.4);
    });
  }

  // South wall
  gen(scene, 'wall-s', ISO_TILE_W, ISO_TILE_H + wallH, (g) => {
    diamond(g, HALF_TILE_W, wallH, HALF_TILE_W, HALF_TILE_H, pal.wallLight);
    g.fillStyle(pal.wallDark);
    g.beginPath();
    g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
    g.lineTo(ISO_TILE_W, wallH);
    g.lineTo(ISO_TILE_W, 0);
    g.lineTo(HALF_TILE_W, HALF_TILE_H);
    g.closePath();
    g.fillPath();
    g.fillStyle(pal.wallBase);
    g.beginPath();
    g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
    g.lineTo(0, wallH);
    g.lineTo(0, 0);
    g.lineTo(HALF_TILE_W, HALF_TILE_H);
    g.closePath();
    g.fillPath();
  });

  // Window wall
  gen(scene, 'wall-window', ISO_TILE_W, ISO_TILE_H + wallH, (g) => {
    diamond(g, HALF_TILE_W, wallH, HALF_TILE_W, HALF_TILE_H, pal.wallLight);
    // Right face
    g.fillStyle(pal.wallDark);
    g.beginPath();
    g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
    g.lineTo(ISO_TILE_W, wallH);
    g.lineTo(ISO_TILE_W, 0);
    g.lineTo(HALF_TILE_W, HALF_TILE_H);
    g.closePath();
    g.fillPath();
    // Left face
    g.fillStyle(pal.wallBase);
    g.beginPath();
    g.moveTo(HALF_TILE_W, wallH + HALF_TILE_H);
    g.lineTo(0, wallH);
    g.lineTo(0, 0);
    g.lineTo(HALF_TILE_W, HALF_TILE_H);
    g.closePath();
    g.fillPath();
    // Window pane (glass rectangle on front face)
    const winColor = mapType === 'office' ? OFFICE.window : AIRPORT.wallGlass;
    g.fillStyle(winColor, 0.7);
    g.fillRect(HALF_TILE_W - 2, 6, 22, 16);
    // Window frame
    g.lineStyle(1, mapType === 'office' ? OFFICE.windowFrame : AIRPORT.wallGlassFrame, 1);
    g.strokeRect(HALF_TILE_W - 2, 6, 22, 16);
    // Cross-bar
    g.lineBetween(HALF_TILE_W + 9, 6, HALF_TILE_W + 9, 22);
    // Glare
    px(g, HALF_TILE_W + 2, 8, 0xffffff, 0.4);
    px(g, HALF_TILE_W + 3, 8, 0xffffff, 0.3);
  });
}

// ─── OFFICE FURNITURE (3-face isometric) ──────────────────

function generateOfficeFurniture(scene: Phaser.Scene) {
  const TW = ISO_TILE_W;
  const TH = ISO_TILE_H;

  // ── Desk — 3-face box with monitor, keyboard, mug on top ──
  gen(scene, 'desk', TW, TH + 16, (g) => {
    const topY = 8;
    // 3-face desk body
    isoBox(g, HALF_TILE_W, topY, HALF_TILE_W - 6, HALF_TILE_H - 4, 10,
      OFFICE.deskTop, OFFICE.deskFront, OFFICE.deskSide);
    // Wood grain on top (thin horizontal lines)
    for (let i = 0; i < 3; i++) {
      g.lineStyle(1, OFFICE.deskSide, 0.2);
      g.lineBetween(HALF_TILE_W - 14 + i * 4, topY - 2 + i, HALF_TILE_W + 14 - i * 4, topY + 2 - i);
    }
    // Monitor on desk (tiny, 8×6px with dark bezel)
    rect(g, HALF_TILE_W - 4, topY - 10, 10, 7, OFFICE.monitorBezel);
    rect(g, HALF_TILE_W - 3, topY - 9, 8, 5, OFFICE.monitorScreen);
    px(g, HALF_TILE_W - 2, topY - 8, OFFICE.monitorScreenGlow, 0.6);
    // Monitor stand
    rect(g, HALF_TILE_W, topY - 3, 2, 3, OFFICE.monitor);
    rect(g, HALF_TILE_W - 2, topY - 1, 6, 1, OFFICE.monitor);
    // Keyboard (dark rect with dot grid)
    rect(g, HALF_TILE_W + 8, topY - 3, 7, 3, OFFICE.keyboard);
    for (let kx = 0; kx < 5; kx++) {
      for (let ky = 0; ky < 2; ky++) {
        px(g, HALF_TILE_W + 9 + kx, topY - 2 + ky, OFFICE.keyboardDots, 0.5);
      }
    }
    // Coffee mug (tiny cylinder 3×4px)
    rect(g, HALF_TILE_W - 13, topY - 5, 3, 4, OFFICE.coffeeMug);
    rect(g, HALF_TILE_W - 14, topY - 5, 1, 2, OFFICE.coffeeMugRim);
    // Desk legs (front visible)
    rect(g, HALF_TILE_W - 18, topY + HALF_TILE_H - 2, 2, 10, OFFICE.deskLeg);
    rect(g, HALF_TILE_W + 16, topY + HALF_TILE_H - 6, 2, 10, OFFICE.deskLeg);
  });

  // ── Boss desk — larger, darker wood ──
  gen(scene, 'boss-desk', TW, TH + 18, (g) => {
    const topY = 6;
    isoBox(g, HALF_TILE_W, topY, HALF_TILE_W - 4, HALF_TILE_H - 2, 12,
      OFFICE.bossDeskTop, OFFICE.bossDeskFront, OFFICE.bossDeskSide);
    // Monitor (larger)
    rect(g, HALF_TILE_W - 5, topY - 11, 12, 8, OFFICE.monitorBezel);
    rect(g, HALF_TILE_W - 4, topY - 10, 10, 6, OFFICE.monitorScreen);
    px(g, HALF_TILE_W - 3, topY - 9, OFFICE.monitorScreenGlow, 0.5);
    rect(g, HALF_TILE_W, topY - 3, 2, 3, OFFICE.monitor);
    // Nameplate
    rect(g, HALF_TILE_W + 10, topY - 3, 8, 2, 0xddaa44);
    // Phone
    rect(g, HALF_TILE_W - 16, topY - 4, 5, 3, 0x222222);
    rect(g, HALF_TILE_W - 18, topY - 6, 3, 3, 0x333333);
  });

  // ── Chair — rounded seat, backrest, chrome wheel base ──
  gen(scene, 'chair', 22, 26, (g) => {
    // Wheel base (chrome circles at bottom)
    g.fillStyle(OFFICE.chairWheel);
    g.fillCircle(7, 24, 2);
    g.fillCircle(15, 24, 2);
    g.fillCircle(11, 23, 2);
    // Stem
    rect(g, 10, 17, 2, 6, OFFICE.chairLeg);
    // Seat (rounded top)
    g.fillStyle(OFFICE.chairSeat);
    g.fillRoundedRect(3, 12, 16, 5, 2);
    // Backrest
    g.fillStyle(OFFICE.chairBack);
    g.fillRoundedRect(4, 3, 14, 10, 2);
    // Highlight on seat top
    g.fillStyle(0xffffff, 0.1);
    g.fillRect(5, 12, 12, 1);
  });

  // ── Monitor standalone (for wall-mounted) ──
  gen(scene, 'monitor', 18, 20, (g) => {
    rect(g, 1, 2, 16, 11, OFFICE.monitorBezel);
    rect(g, 2, 3, 14, 9, OFFICE.monitorScreen);
    px(g, 3, 4, OFFICE.monitorScreenGlow, 0.5);
    px(g, 4, 4, OFFICE.monitorScreenGlow, 0.3);
    rect(g, 8, 13, 2, 3, OFFICE.monitor);
    rect(g, 6, 16, 6, 2, OFFICE.monitor);
  });

  // ── Bookshelf — 3-face box with colorful book spines ──
  gen(scene, 'bookshelf', 28, 36, (g) => {
    // 3-face box body
    // Back panel
    rect(g, 2, 0, 24, 34, OFFICE.bookshelfDark);
    // Top face
    rect(g, 0, 0, 28, 3, OFFICE.bookshelfLight);
    // Left side
    rect(g, 0, 0, 2, 34, OFFICE.bookshelf);
    // Right side (shadow)
    rect(g, 26, 0, 2, 34, OFFICE.bookshelfDark);
    // Shelves (horizontal planes)
    rect(g, 1, 11, 26, 2, OFFICE.bookshelf);
    rect(g, 1, 22, 26, 2, OFFICE.bookshelf);
    // Books on shelf 1 — colored vertical rectangles varying heights
    const books1 = [OFFICE.book1, OFFICE.book2, OFFICE.book3, OFFICE.book4, OFFICE.book5, OFFICE.book6];
    for (let i = 0; i < 6; i++) {
      const h = 5 + Math.floor(Math.random() * 4);
      rect(g, 3 + i * 4, 11 - h, 3, h, books1[i]!);
    }
    // Books on shelf 2
    for (let i = 0; i < 5; i++) {
      const h = 4 + Math.floor(Math.random() * 5);
      rect(g, 3 + i * 5, 22 - h, 4, h, books1[(i + 2) % 6]!);
    }
    // Books on shelf 3
    for (let i = 0; i < 4; i++) {
      const h = 4 + Math.floor(Math.random() * 4);
      rect(g, 4 + i * 5, 33 - h, 3, h, books1[(i + 4) % 6]!);
    }
  });

  // ── Plant — terracotta pot with lush green foliage ──
  gen(scene, 'plant', 18, 28, (g) => {
    // Pot (isometric trapezoid, 3-face)
    rect(g, 5, 19, 8, 8, OFFICE.pot);
    rect(g, 4, 19, 2, 8, OFFICE.potLight);
    rect(g, 12, 19, 2, 8, OFFICE.potDark);
    rect(g, 5, 18, 8, 2, OFFICE.potLight);
    // Foliage (organic pixel shape, 3-4 greens)
    g.fillStyle(OFFICE.plantDark);
    g.fillCircle(9, 12, 6);
    g.fillStyle(OFFICE.plant);
    g.fillCircle(7, 10, 5);
    g.fillCircle(11, 11, 4);
    g.fillStyle(OFFICE.plantMid);
    g.fillCircle(9, 9, 4);
    g.fillStyle(OFFICE.plantLight);
    px(g, 6, 7, OFFICE.plantLight);
    px(g, 10, 8, OFFICE.plantLight);
    px(g, 8, 6, OFFICE.plantLight);
    // Stem hint
    rect(g, 8, 14, 2, 5, OFFICE.plantDark);
  });

  // ── Whiteboard — wall-mounted with scribbles ──
  gen(scene, 'whiteboard', 34, 30, (g) => {
    // Frame (3-face illusion)
    rect(g, 0, 0, 34, 26, OFFICE.whiteboardFrame);
    rect(g, 2, 2, 30, 20, OFFICE.whiteboard);
    // Right edge shadow
    rect(g, 32, 0, 2, 26, 0x666666);
    // Bottom shadow
    rect(g, 0, 24, 34, 2, 0x666666);
    // Scribbles
    g.lineStyle(1, 0x4466aa, 0.4);
    g.lineBetween(5, 6, 18, 6);
    g.lineBetween(5, 9, 22, 9);
    g.lineBetween(5, 12, 14, 12);
    g.lineStyle(1, 0xcc4444, 0.4);
    g.lineBetween(20, 12, 28, 12);
    // Marker tray
    rect(g, 6, 23, 22, 3, OFFICE.whiteboardFrame);
    // Markers
    rect(g, 8, 22, 4, 2, 0x4444cc);
    rect(g, 14, 22, 4, 2, 0xcc4444);
    rect(g, 20, 22, 4, 2, 0x44aa44);
  });

  // ── Coffee machine — 3-face box with details ──
  gen(scene, 'coffee-machine', 16, 24, (g) => {
    // Body (3-face)
    rect(g, 2, 4, 12, 16, OFFICE.coffeeMachine);
    rect(g, 1, 4, 2, 16, OFFICE.coffeeMachineLight);
    rect(g, 13, 4, 2, 16, 0x333333);
    // Top
    rect(g, 1, 2, 14, 3, OFFICE.coffeeMachineLight);
    // Display
    rect(g, 3, 6, 8, 4, OFFICE.coffeeAccent);
    // Drip area
    rect(g, 4, 12, 8, 2, 0x666666);
    // Cup
    rect(g, 5, 14, 5, 5, OFFICE.coffeeMug);
    rect(g, 5, 14, 5, 1, OFFICE.coffeeMugRim);
    // Buttons
    px(g, 12, 7, 0x44cc44);
    px(g, 12, 9, 0xcc4444);
  });

  // ── Water cooler — cylinder with bottle on top ──
  gen(scene, 'water-cooler', 14, 28, (g) => {
    // Body
    rect(g, 3, 10, 8, 16, OFFICE.waterCoolerBody);
    rect(g, 2, 10, 2, 16, OFFICE.waterCooler);
    rect(g, 10, 10, 2, 16, OFFICE.waterCoolerDark);
    // Bottle on top (transparent blue)
    g.fillStyle(OFFICE.waterCooler, 0.6);
    g.fillRect(4, 0, 6, 12);
    g.fillStyle(0xffffff, 0.15);
    g.fillRect(5, 1, 2, 10);
    // Taps
    rect(g, 4, 18, 2, 2, 0x4488cc);
    rect(g, 8, 18, 2, 2, 0xcc4444);
    // Drip tray
    rect(g, 3, 24, 8, 2, 0x888888);
  });

  // ── Printer — 3-face box ──
  gen(scene, 'printer', 22, 16, (g) => {
    // Body
    rect(g, 2, 4, 18, 12, OFFICE.printer);
    rect(g, 1, 4, 2, 12, OFFICE.waterCoolerBody);
    rect(g, 19, 4, 2, 12, OFFICE.printerDark);
    // Top
    rect(g, 1, 2, 20, 3, OFFICE.waterCoolerBody);
    // Paper slot
    rect(g, 6, 6, 10, 2, OFFICE.printerSlot);
    // Output tray
    rect(g, 4, 10, 14, 2, OFFICE.printerDark);
    // Paper coming out
    rect(g, 7, 1, 8, 3, 0xffffff);
    // LED
    px(g, 17, 5, 0x44cc44);
  });

  // ── Filing cabinet — 3-face box with drawer handles ──
  gen(scene, 'filing-cabinet', 18, 30, (g) => {
    // Body (3-face)
    rect(g, 2, 2, 14, 26, OFFICE.filingCabinet);
    rect(g, 0, 2, 3, 26, OFFICE.filingCabinetLight);
    rect(g, 15, 2, 3, 26, OFFICE.filingCabinetDark);
    // Top
    rect(g, 0, 0, 18, 3, OFFICE.filingCabinetLight);
    // Drawer lines
    g.lineStyle(1, OFFICE.filingCabinetDark, 0.6);
    g.lineBetween(3, 10, 15, 10);
    g.lineBetween(3, 18, 15, 18);
    // Handles
    rect(g, 7, 6, 4, 2, OFFICE.filingHandle);
    rect(g, 7, 14, 4, 2, OFFICE.filingHandle);
    rect(g, 7, 22, 4, 2, OFFICE.filingHandle);
  });

  // ── Couch — 3-face with cushion detail ──
  gen(scene, 'couch', TW, TH + 12, (g) => {
    const topY = 6;
    // Back rest
    isoBox(g, HALF_TILE_W, topY - 4, HALF_TILE_W - 6, HALF_TILE_H - 4, 6,
      OFFICE.couchLight, OFFICE.couch, OFFICE.couchDark);
    // Seat cushion (lower, wider)
    isoBox(g, HALF_TILE_W, topY + 4, HALF_TILE_W - 4, HALF_TILE_H - 3, 4,
      OFFICE.couchCushion, OFFICE.couch, OFFICE.couchDark);
    // Cushion line
    g.lineStyle(1, OFFICE.couchDark, 0.3);
    g.lineBetween(HALF_TILE_W, topY + 3, HALF_TILE_W, topY + 8);
  });

  // ── Clock ──
  gen(scene, 'clock', 12, 14, (g) => {
    g.fillStyle(OFFICE.clockFrame);
    g.fillCircle(6, 6, 6);
    g.fillStyle(OFFICE.clock);
    g.fillCircle(6, 6, 5);
    // Hour hand
    g.lineStyle(1, OFFICE.clockHand);
    g.lineBetween(6, 6, 6, 3);
    // Minute hand
    g.lineBetween(6, 6, 9, 5);
    // Center dot
    px(g, 6, 6, OFFICE.clockHand);
  });

  // ── Picture frame ──
  gen(scene, 'picture', 14, 12, (g) => {
    rect(g, 0, 0, 14, 12, OFFICE.pictureFrame);
    rect(g, 1, 1, 12, 10, OFFICE.picture);
    // Abstract art inside
    rect(g, 3, 3, 4, 3, 0x88aa44, 0.5);
    rect(g, 7, 5, 3, 4, 0xaa6644, 0.5);
  });

  // ── Trash bin ──
  gen(scene, 'trash-bin', 10, 14, (g) => {
    // Body (3-face cylinder)
    rect(g, 2, 3, 6, 10, OFFICE.trashBin);
    rect(g, 1, 3, 2, 10, OFFICE.trashBinRim);
    rect(g, 7, 3, 2, 10, OFFICE.trashBinDark);
    // Rim
    g.fillStyle(OFFICE.trashBinRim);
    g.fillEllipse(5, 3, 8, 4);
    // Inner dark
    g.fillStyle(0x222222, 0.4);
    g.fillEllipse(5, 3, 6, 3);
  });

  // ── Door ──
  gen(scene, 'door', TW, TH + 30, (g) => {
    const fY = 4;
    // Frame
    rect(g, HALF_TILE_W - 10, fY, 20, 30, OFFICE.doorFrame);
    // Door panel (3-face hint)
    rect(g, HALF_TILE_W - 8, fY + 2, 16, 26, OFFICE.door);
    rect(g, HALF_TILE_W + 6, fY + 2, 2, 26, OFFICE.doorDark);
    // Panels on door
    rect(g, HALF_TILE_W - 6, fY + 4, 12, 8, OFFICE.doorDark, 0.2);
    rect(g, HALF_TILE_W - 6, fY + 16, 12, 8, OFFICE.doorDark, 0.2);
    // Handle
    rect(g, HALF_TILE_W + 4, fY + 14, 2, 3, 0xddaa44);
  });
}

// ─── AIRPORT FURNITURE (3-face isometric) ─────────────────

function generateAirportFurniture(scene: Phaser.Scene) {
  const TW = ISO_TILE_W;
  const TH = ISO_TILE_H;

  // ── Check-in counter — 3-face ──
  gen(scene, 'counter', TW, TH + 20, (g) => {
    const topY = 10;
    isoBox(g, HALF_TILE_W, topY, HALF_TILE_W - 2, HALF_TILE_H - 1, 14,
      AIRPORT.counterTop, AIRPORT.counterSide, AIRPORT.counterFront);
    // Monitor on counter
    rect(g, HALF_TILE_W - 3, topY - 8, 8, 6, 0x222222);
    rect(g, HALF_TILE_W - 2, topY - 7, 6, 4, 0x4488cc);
  });

  // ── Departure board — screen with bracket ──
  gen(scene, 'departure-board', 36, 32, (g) => {
    // Frame
    rect(g, 2, 2, 32, 24, AIRPORT.screenFrame);
    rect(g, 4, 4, 28, 20, AIRPORT.screenBg);
    // Text rows (green and amber)
    for (let i = 0; i < 5; i++) {
      rect(g, 6, 5 + i * 4, 10, 2, AIRPORT.screenText, 0.8);
      rect(g, 18, 5 + i * 4, 6, 2, AIRPORT.screenTextAlt, 0.6);
      rect(g, 26, 5 + i * 4, 4, 2, 0x44aaff, 0.5);
    }
    // Bracket/stand
    rect(g, 16, 26, 4, 6, AIRPORT.screenFrame);
  });

  // ── Bench — 3-face seat ──
  gen(scene, 'bench', 34, 18, (g) => {
    // Seat (3-face)
    rect(g, 2, 6, 30, 4, AIRPORT.benchSeat);
    rect(g, 2, 10, 30, 2, AIRPORT.benchSeatDark);
    // Legs
    rect(g, 4, 12, 2, 6, AIRPORT.benchLeg);
    rect(g, 16, 12, 2, 6, AIRPORT.benchLeg);
    rect(g, 28, 12, 2, 6, AIRPORT.benchLeg);
    // Backrest
    rect(g, 2, 0, 30, 3, AIRPORT.benchSeat);
    rect(g, 2, 3, 30, 1, AIRPORT.benchSeatDark);
    rect(g, 4, 0, 2, 6, AIRPORT.benchLeg);
    rect(g, 28, 0, 2, 6, AIRPORT.benchLeg);
  });

  // ── Luggage belt — 3-face conveyor ──
  gen(scene, 'luggage-belt', TW, TH + 10, (g) => {
    isoBox(g, HALF_TILE_W, HALF_TILE_H - 2, HALF_TILE_W - 4, HALF_TILE_H - 2, 6,
      AIRPORT.luggageBelt, AIRPORT.luggageBeltDark, AIRPORT.luggageBeltDark);
    // Rollers on top
    for (let i = 0; i < 6; i++) {
      px(g, HALF_TILE_W - 12 + i * 5, HALF_TILE_H - 2, AIRPORT.luggageBeltRoller);
    }
    // Suitcase
    rect(g, HALF_TILE_W - 5, HALF_TILE_H - 10, 8, 6, AIRPORT.suitcase1);
    rect(g, HALF_TILE_W - 5, HALF_TILE_H - 10, 8, 1, 0xaa5533);
    // Second suitcase
    rect(g, HALF_TILE_W + 6, HALF_TILE_H - 8, 6, 5, AIRPORT.suitcase2);
  });

  // ── Sign board ──
  gen(scene, 'sign-board', 26, 26, (g) => {
    rect(g, 3, 2, 20, 12, AIRPORT.signBoard);
    rect(g, 5, 4, 16, 2, AIRPORT.signText, 0.9);
    rect(g, 5, 8, 10, 2, AIRPORT.signText, 0.6);
    // Arrow
    g.fillStyle(AIRPORT.signText, 0.7);
    g.fillTriangle(18, 9, 22, 7, 18, 5);
    // Posts
    rect(g, 6, 14, 2, 12, AIRPORT.barrierPost);
    rect(g, 18, 14, 2, 12, AIRPORT.barrierPost);
  });

  // ── Barrier post ──
  gen(scene, 'barrier', 14, 22, (g) => {
    // Post (3-face cylinder hint)
    rect(g, 5, 2, 4, 16, AIRPORT.barrierPost);
    rect(g, 4, 2, 2, 16, AIRPORT.barrierPostDark);
    // Top cap
    rect(g, 4, 0, 6, 3, AIRPORT.barrierPost);
    // Rope going left and right
    g.lineStyle(2, AIRPORT.barrierRope, 0.8);
    g.lineBetween(0, 6, 14, 6);
  });

  // ── Security gate — 3-face archway ──
  gen(scene, 'security-gate', 30, 30, (g) => {
    // Left pillar
    rect(g, 0, 0, 5, 30, AIRPORT.securityGate);
    rect(g, 0, 0, 2, 30, AIRPORT.securityGateDark);
    // Right pillar
    rect(g, 25, 0, 5, 30, AIRPORT.securityGate);
    rect(g, 28, 0, 2, 30, AIRPORT.securityGateDark);
    // Top beam
    rect(g, 5, 0, 20, 4, AIRPORT.securityGate);
    rect(g, 5, 3, 20, 1, AIRPORT.securityGateDark);
    // Screen
    rect(g, 10, 5, 10, 6, AIRPORT.securityScreen);
    rect(g, 11, 6, 8, 4, 0x44aa44, 0.6);
  });

  // ── Trash can ──
  gen(scene, 'trash-can', 12, 16, (g) => {
    rect(g, 2, 3, 8, 12, AIRPORT.trashCan);
    rect(g, 1, 3, 2, 12, AIRPORT.trashCanRim);
    rect(g, 9, 3, 2, 12, 0x555555);
    rect(g, 1, 1, 10, 3, AIRPORT.trashCanRim);
  });

  // ── Shop counter ──
  gen(scene, 'shop-counter', 26, 18, (g) => {
    rect(g, 0, 4, 26, 12, AIRPORT.counterFront);
    rect(g, 0, 2, 26, 4, AIRPORT.counterTop);
    rect(g, 24, 4, 2, 12, AIRPORT.counterSide);
    // Sign
    rect(g, 4, 0, 12, 3, AIRPORT.shopSign);
    rect(g, 6, 0, 8, 1, 0xffffff, 0.5);
  });

  // ── Pillar — structural column ──
  gen(scene, 'pillar', TW, TH + 36, (g) => {
    const topY = 4;
    isoBox(g, HALF_TILE_W, topY, 8, 4, 36,
      AIRPORT.pillarLight, AIRPORT.pillar, AIRPORT.pillarDark);
  });

  // ── Vending machine — 3-face box ──
  gen(scene, 'vending-machine', 18, 30, (g) => {
    rect(g, 2, 2, 14, 26, AIRPORT.vendingBody);
    rect(g, 0, 2, 3, 26, AIRPORT.vendingFront);
    rect(g, 15, 2, 3, 26, 0x223344);
    rect(g, 0, 0, 18, 3, AIRPORT.vendingFront);
    // Screen
    rect(g, 4, 5, 10, 8, AIRPORT.vendingScreen, 0.8);
    // Item slots
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        rect(g, 4 + c * 4, 15 + r * 4, 3, 3, 0x556677, 0.6);
      }
    }
    // Dispenser slot
    rect(g, 5, 24, 8, 3, 0x111111);
  });

  // ── Info desk ──
  gen(scene, 'info-desk', TW, TH + 16, (g) => {
    const topY = 10;
    isoBox(g, HALF_TILE_W, topY, HALF_TILE_W - 4, HALF_TILE_H - 2, 10,
      AIRPORT.infoDesk, AIRPORT.infoDeskFront, AIRPORT.infoDeskFront);
    // "i" sign
    g.fillStyle(0x2244aa);
    g.fillCircle(HALF_TILE_W, topY - 4, 5);
    g.fillStyle(0xffffff);
    g.fillRect(HALF_TILE_W - 1, topY - 6, 2, 1);
    g.fillRect(HALF_TILE_W - 1, topY - 4, 2, 3);
  });

  // ── Plant (airport version) ──
  gen(scene, 'plant', 16, 26, (g) => {
    // Pot
    rect(g, 4, 18, 8, 6, 0xaa8855);
    rect(g, 3, 18, 2, 6, 0xbb9966);
    rect(g, 11, 18, 2, 6, 0x997744);
    // Foliage
    g.fillStyle(0x226633);
    g.fillCircle(8, 12, 6);
    g.fillStyle(0x338844);
    g.fillCircle(6, 10, 4);
    g.fillCircle(10, 11, 4);
    g.fillStyle(0x44aa55);
    g.fillCircle(8, 9, 3);
    px(g, 7, 7, 0x55cc66);
  });

  // ── Door ──
  gen(scene, 'door', TW, TH + 30, (g) => {
    rect(g, HALF_TILE_W - 10, 4, 20, 30, 0x888888);
    rect(g, HALF_TILE_W - 8, 6, 16, 26, 0xaabbcc);
    rect(g, HALF_TILE_W - 1, 6, 2, 26, 0x888888);
    // Handle
    rect(g, HALF_TILE_W + 4, 18, 2, 3, 0xcccccc);
    rect(g, HALF_TILE_W - 6, 18, 2, 3, 0xcccccc);
  });
}

// ─── CHARACTERS ───────────────────────────────────────────

function generateCharacters(scene: Phaser.Scene) {
  const charDefs: {
    prefix: string; skin: number; skinS: number; hair: number;
    top: number; topS: number; bottom: number; bottomS: number;
    shoes: number;
    extra?: (g: Phaser.GameObjects.Graphics, dir: string, f: number) => void;
  }[] = [
    {
      prefix: 'player',
      skin: CHAR.playerSkin, skinS: CHAR.playerSkinShadow,
      hair: CHAR.playerHair,
      top: CHAR.playerShirt, topS: CHAR.playerShirtShadow,
      bottom: CHAR.playerPants, bottomS: CHAR.playerPantsShadow,
      shoes: CHAR.playerShoes,
      extra: (g) => { rect(g, 7, 7, 2, 5, CHAR.playerTie); },
    },
    {
      prefix: 'boss',
      skin: CHAR.bossSkin, skinS: CHAR.bossSkinShadow,
      hair: CHAR.bossHair,
      top: CHAR.bossSuit, topS: CHAR.bossSuitShadow,
      bottom: CHAR.bossSuit, bottomS: CHAR.bossSuitShadow,
      shoes: CHAR.bossShoes,
      extra: (g) => { rect(g, 7, 7, 2, 4, CHAR.bossTie); },
    },
    {
      prefix: 'colleague',
      skin: CHAR.colleagueSkin, skinS: CHAR.colleagueSkinShadow,
      hair: CHAR.colleagueHair,
      top: CHAR.colleagueShirt, topS: CHAR.colleagueShirtShadow,
      bottom: CHAR.colleaguePants, bottomS: CHAR.colleaguePantsShadow,
      shoes: CHAR.colleagueShoes,
    },
    {
      prefix: 'officer',
      skin: CHAR.officerSkin, skinS: CHAR.officerSkinShadow,
      hair: CHAR.officerHat,
      top: CHAR.officerUniform, topS: CHAR.officerUniformShadow,
      bottom: CHAR.officerPants, bottomS: CHAR.officerUniformShadow,
      shoes: CHAR.officerShoes,
      extra: (g) => { px(g, 9, 8, CHAR.officerBadge); },
    },
  ];

  const dirs = ['south', 'north', 'east', 'west'] as const;

  for (const def of charDefs) {
    for (const dir of dirs) {
      for (let frame = 0; frame < 3; frame++) {
        gen(scene, `${def.prefix}-${dir}-${frame}`, 16, 24, (g) => {
          drawPixelCharacter(g, def, dir, frame);
        });
      }
    }
    // Shadow
    gen(scene, `${def.prefix}-shadow`, 16, 8, (g) => {
      g.fillStyle(CHAR.shadow, CHAR.shadowAlpha);
      g.fillEllipse(8, 4, 14, 7);
    });
  }
}

function drawPixelCharacter(
  g: Phaser.GameObjects.Graphics,
  def: { skin: number; skinS: number; hair: number; top: number; topS: number; bottom: number; bottomS: number; shoes: number; extra?: (g: Phaser.GameObjects.Graphics, dir: string, f: number) => void },
  dir: string, frame: number,
) {
  const facing = dir === 'south' || dir === 'east';
  const side = dir === 'east' || dir === 'west';
  const walkOffset = frame === 0 ? 0 : frame === 1 ? -1 : 1;

  // Hair/head
  if (side) {
    rect(g, 5, 0, 7, 3, def.hair);
    rect(g, 5, 3, 7, 4, def.skin);
    px(g, facing ? 10 : 5, 4, 0x222222); // eye
    px(g, facing ? 10 : 5, 5, def.skinS); // cheek shadow
  } else {
    rect(g, 4, 0, 8, 3, def.hair);
    rect(g, 4, 3, 8, 4, def.skin);
    if (facing) {
      px(g, 6, 4, 0x222222);
      px(g, 9, 4, 0x222222);
      // Mouth hint
      px(g, 7, 6, def.skinS);
      px(g, 8, 6, def.skinS);
    }
  }

  // Ear shadow
  if (side) {
    px(g, facing ? 11 : 4, 4, def.skinS);
  }

  // Neck
  rect(g, 7, 7, 2, 1, def.skinS);

  // Torso
  rect(g, 4, 8, 8, 6, def.top);
  if (side) {
    rect(g, facing ? 4 : 10, 8, 2, 6, def.topS);
  } else {
    rect(g, 4, 8, 2, 6, def.topS);
  }

  // Extra (tie, badge, etc.)
  def.extra?.(g, dir, frame);

  // Arms
  const armY = 8;
  if (frame === 0) {
    rect(g, 2, armY, 2, 6, def.topS);
    rect(g, 12, armY, 2, 6, def.topS);
    px(g, 2, armY + 6, def.skin);
    px(g, 13, armY + 6, def.skin);
  } else {
    const swing = frame === 1 ? 1 : -1;
    rect(g, 2, armY + swing, 2, 6, def.topS);
    rect(g, 12, armY - swing, 2, 6, def.topS);
    px(g, 2, armY + 6 + swing, def.skin);
    px(g, 13, armY + 6 - swing, def.skin);
  }

  // Legs
  const legY = 14;
  if (frame === 0) {
    rect(g, 5, legY, 3, 6, def.bottom);
    rect(g, 8, legY, 3, 6, def.bottom);
    // Shadow on one leg
    rect(g, 8, legY, 3, 6, def.bottomS);
  } else {
    rect(g, 5, legY + walkOffset, 3, 6, def.bottom);
    rect(g, 8, legY - walkOffset, 3, 6, frame === 1 ? def.bottomS : def.bottom);
  }

  // Feet
  const footY = 20;
  if (frame === 0) {
    rect(g, 4, footY, 4, 3, def.shoes);
    rect(g, 8, footY, 4, 3, def.shoes);
  } else {
    rect(g, 4, footY + walkOffset, 4, 3, def.shoes);
    rect(g, 8, footY - walkOffset, 4, 3, def.shoes);
  }
}

// ─── MOOD INDICATORS ─────────────────────────────────────

function generateMoodIndicators(scene: Phaser.Scene) {
  const moods: [string, number][] = [
    ['mood-neutral', CHAR.moodNeutral],
    ['mood-happy', CHAR.moodHappy],
    ['mood-annoyed', CHAR.moodAnnoyed],
    ['mood-impressed', CHAR.moodImpressed],
  ];
  for (const [key, color] of moods) {
    gen(scene, key, 10, 10, (g) => {
      g.fillStyle(color);
      g.fillCircle(5, 5, 4);
      // Highlight
      g.fillStyle(0xffffff, 0.4);
      px(g, 3, 3, 0xffffff, 0.6);
      px(g, 4, 3, 0xffffff, 0.4);
    });
  }
}

// ─── UI TEXTURES ──────────────────────────────────────────

function generateUITextures(scene: Phaser.Scene) {
  // Interaction prompt bubble with "SPACE" text
  gen(scene, 'interact-bubble', 36, 22, (g) => {
    g.fillStyle(UI.interactBubbleBg, 0.85);
    g.fillRoundedRect(0, 0, 36, 16, 3);
    // "SPACE" text hint (simplified pixel letters)
    rect(g, 4, 4, 28, 2, UI.interactBubble, 0.8);
    rect(g, 8, 7, 20, 2, UI.interactBubble, 0.6);
    // Pointer triangle
    g.fillStyle(UI.interactBubbleBg, 0.85);
    g.fillTriangle(16, 16, 20, 16, 18, 20);
  });

  // Stress bar textures
  gen(scene, 'stress-bg', 184, 14, (g) => {
    g.fillStyle(UI.stressBgOuter);
    g.fillRoundedRect(0, 0, 184, 14, 4);
    g.fillStyle(UI.stressBgInner);
    g.fillRoundedRect(2, 2, 180, 10, 3);
  });
}

// ─── PARTICLES ────────────────────────────────────────────

function generateParticleTextures(scene: Phaser.Scene) {
  gen(scene, 'particle-dust', 4, 4, (g) => {
    g.fillStyle(0xddddcc, 0.5);
    g.fillRect(1, 1, 2, 2);
  });

  gen(scene, 'particle-steam', 4, 4, (g) => {
    g.fillStyle(0xffffff, 0.4);
    g.fillCircle(2, 2, 2);
  });

  gen(scene, 'particle-sparkle', 6, 6, (g) => {
    g.fillStyle(0xffdd88, 0.8);
    px(g, 3, 0, 0xffdd88);
    px(g, 3, 5, 0xffdd88);
    px(g, 0, 3, 0xffdd88);
    px(g, 5, 3, 0xffdd88);
    px(g, 3, 3, 0xffffff);
  });

  gen(scene, 'particle-mood', 4, 4, (g) => {
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(2, 2, 2);
  });
}

// ─── SHADOW TEXTURE ───────────────────────────────────────

function generateShadowTexture(scene: Phaser.Scene) {
  gen(scene, 'furniture-shadow', 24, 10, (g) => {
    g.fillStyle(0x000000, 0.18);
    g.fillEllipse(12, 5, 22, 8);
  });

  gen(scene, 'light-beam', 64, 32, (g) => {
    g.fillStyle(0xffeeaa, 0.06);
    g.fillRect(0, 0, 64, 32);
    g.fillStyle(0xffeeaa, 0.04);
    g.fillRect(8, 4, 48, 24);
  });
}
