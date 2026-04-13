/* ── Airport Scene ── */

import { BaseIsoScene } from './BaseIsoScene';
import { airportLayout } from '../data/airportLayout';
import { MapLayout } from '../types/game.types';

export class AirportScene extends BaseIsoScene {
  protected mapType: 'office' | 'airport' = 'airport';
  protected layout: MapLayout = airportLayout;

  constructor() {
    super({ key: 'AirportScene' });
  }
}
