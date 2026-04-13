/* ── Office Scene ── */

import { BaseIsoScene } from './BaseIsoScene';
import { officeLayout } from '../data/officeLayout';
import { MapLayout } from '../types/game.types';

export class OfficeScene extends BaseIsoScene {
  protected mapType: 'office' | 'airport' = 'office';
  protected layout: MapLayout = officeLayout;

  constructor() {
    super({ key: 'OfficeScene' });
  }
}
