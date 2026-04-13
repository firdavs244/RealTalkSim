/* ── Office Layout — 14×11 grid — Dense realistic office ── */

import { Direction, MapLayout, TileData } from '../types/game.types';

const _ = (): TileData => ({ type: 'floor', walkable: true });
const W = (dir: string): TileData => ({ type: `wall-${dir}`, walkable: false });
const G = (): TileData => ({ type: 'wall-window', walkable: false });
const F = (key: string, walk = false): TileData => ({ type: key, walkable: walk });

// 14 cols × 11 rows
// Dense office: boss area top-center, employee desk clusters, break area, decorations
const tiles: TileData[][] = [
  // row 0: north wall with windows
  [W('nw'), W('n'), G(),    G(),    G(),    W('n'), W('n'), W('n'), G(),    G(),    G(),    W('n'), W('n'), W('ne')],
  // row 1: boss area — bookshelf, boss desk (3 tiles), filing cabinet, plant
  [W('w'),  F('bookshelf'), _(),    F('picture'), _(),  F('boss-desk'), F('boss-desk'), F('boss-desk'), _(), F('picture'), _(), F('filing-cabinet'), F('plant'), W('e')],
  // row 2: boss chair area, whiteboard
  [W('w'),  F('filing-cabinet'), _(), _(),   _(),    _(),    F('chair'), _(),    _(),    _(),    F('whiteboard'), _(), _(), W('e')],
  // row 3: main corridor
  [W('w'),  F('plant'), _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    F('clock'), W('e')],
  // row 4: employee desk cluster left + right
  [W('w'),  _(),    F('desk'), F('desk'), _(),    _(),    F('plant'), _(),    _(),    F('desk'), F('desk'), _(),    _(), W('e')],
  // row 5: chairs for desk row above + more desks below
  [W('w'),  _(),    F('chair'), F('chair'), _(),  _(),    _(),    _(),    _(),    F('chair'), F('chair'), _(), F('filing-cabinet'), W('e')],
  // row 6: second desk row
  [W('w'),  F('bookshelf'), F('desk'), F('desk'), _(), _(),    _(),    _(),    _(),    F('desk'), F('desk'), _(), _(), W('e')],
  // row 7: chairs + break area
  [W('w'),  _(),    F('chair'), F('chair'), _(),  F('couch'), F('couch'), _(),  _(),    F('chair'), F('chair'), F('coffee-machine'), F('water-cooler'), W('e')],
  // row 8: open area + printer
  [W('w'),  F('plant'), _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    F('printer'), F('trash-bin'), W('e')],
  // row 9: near door — clear path
  [W('w'),  _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),    _(),  W('e')],
  // row 10: south wall with door
  [W('sw'), W('s'), W('s'), W('s'), W('s'), W('s'), F('door', true), F('door', true), W('s'), W('s'), W('s'), W('s'), W('s'), W('se')],
];

export const officeLayout: MapLayout = {
  cols: 14,
  rows: 11,
  tiles,
  playerSpawn: { col: 7, row: 8 },
  npcs: [
    { id: 'boss', name: 'Director Karimov', col: 6, row: 2, direction: Direction.South, role: 'boss', mood: 'neutral' },
    { id: 'colleague', name: 'Aziza', col: 3, row: 5, direction: Direction.East, role: 'colleague', mood: 'happy' },
  ],
  ambientParticles: ['particle-dust'],
};
