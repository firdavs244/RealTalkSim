/* ── Airport Layout — 18×13 grid — Dense realistic airport terminal ── */

import { Direction, MapLayout, TileData } from '../types/game.types';

const _ = (): TileData => ({ type: 'floor', walkable: true });
const A = (): TileData => ({ type: 'floor-tile-alt', walkable: true });
const Y = (): TileData => ({ type: 'floor-guide', walkable: true });
const W = (dir: string): TileData => ({ type: `wall-${dir}`, walkable: false });
const G = (): TileData => ({ type: 'wall-window', walkable: false });
const F = (key: string, walk = false): TileData => ({ type: key, walkable: walk });

// 18 cols × 13 rows
const tiles: TileData[][] = [
  // row 0: north wall — large glass windows showing sky
  [W('nw'), G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    G(),    W('ne')],
  // row 1: behind counters — departure board, info area
  [W('w'),  _(),    _(),    F('departure-board'), _(), _(),  _(),    _(),    _(),    _(),    _(),    _(),    F('departure-board'), _(), _(), F('info-desk'), _(), W('e')],
  // row 2: check-in counters
  [W('w'),  _(),    _(),    F('counter'), F('counter'), F('counter'), F('counter'), F('counter'), F('counter'), _(), _(),  F('counter'), F('counter'), F('counter'), _(), _(), _(), W('e')],
  // row 3: open area in front of counters
  [W('w'),  _(),    _(),    _(),    _(),    Y(),    Y(),    Y(),    Y(),    _(),    _(),    _(),    _(),    _(),    _(),    F('pillar'), _(), W('e')],
  // row 4: barrier zone + sign boards
  [W('w'),  _(),    F('barrier'), _(), _(),  Y(),    _(),    _(),    Y(),    _(),    _(),    F('barrier'), _(), F('sign-board'), _(), _(), _(), W('e')],
  // row 5: waiting area with benches
  [W('w'),  _(),    _(),    F('bench'), F('bench'), _(), A(),   A(),   _(),    F('bench'), F('bench'), _(), _(), _(), F('trash-can'), _(), _(), W('e')],
  // row 6: main corridor with pillar
  [W('w'),  _(),    _(),    _(),    _(),    A(),    A(),    A(),    A(),    _(),    _(),    _(),    _(),    F('pillar'), _(), _(), _(), W('e')],
  // row 7: security zone
  [W('w'),  _(),    _(),    _(),    _(),    _(),    F('security-gate',true), _(), _(),  F('security-gate',true), _(), _(), _(), _(), F('vending-machine'), _(), _(), W('e')],
  // row 8: post-security corridor
  [W('w'),  _(),    _(),    _(),    F('pillar'), _(), _(),   _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(), W('e')],
  // row 9: luggage area + shops
  [W('w'),  _(),    _(),    F('luggage-belt'), F('luggage-belt'), F('luggage-belt'), _(), _(), _(), _(), _(), F('bench'), F('bench'), _(), F('shop-counter'), F('vending-machine'), _(), W('e')],
  // row 10: open area
  [W('w'),  _(),    _(),    _(),    _(),    _(),    _(),    Y(),    Y(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),     F('trash-can'), W('e')],
  // row 11: near exit
  [W('w'),  _(),    F('plant'), _(),  _(),    _(),    _(),    Y(),    Y(),    _(),    _(),    _(),    _(),    _(),    F('plant'), _(),    _(), W('e')],
  // row 12: south wall with exits
  [W('sw'), W('s'), W('s'), W('s'), W('s'), W('s'), W('s'), F('door',true), F('door',true), W('s'), W('s'), W('s'), W('s'), W('s'), W('s'), W('s'), W('s'), W('se')],
];

export const airportLayout: MapLayout = {
  cols: 18,
  rows: 13,
  tiles,
  playerSpawn: { col: 8, row: 10 },
  npcs: [
    { id: 'officer', name: 'Officer Rustam', col: 5, row: 2, direction: Direction.South, role: 'officer', mood: 'neutral' },
  ],
  ambientParticles: ['particle-dust', 'particle-steam'],
};
