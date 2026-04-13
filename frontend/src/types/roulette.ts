export interface RoulettePrize {
  id: string;
  name: string;
  prize_type: string;
  value: number;
  rarity: string;
  description_uz: string;
  icon: string;
}

export interface RouletteStatus {
  can_spin: boolean;
  spins_remaining: number;
  max_spins: number;
  prizes: RoulettePrize[];
}

export interface SpinResult {
  prize: RoulettePrize;
  applied: boolean;
  message: string;
}

export interface InventoryItem {
  item_type: string;
  quantity: number;
}
