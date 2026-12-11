export type BinCategory = 'pet' | 'hdpe' | 'metal_glass' | 'landfill';

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY' | 'GAME_OVER';

export interface RecyclableItemTemplate {
  id: string;
  name: string;
  category: BinCategory;
  resinOrType: string;
  tip: string;
  weightGrams: number;
  co2SavedGrams: number;
  visualKind:
    | 'water_bottle'
    | 'soda_bottle'
    | 'sports_bottle'
    | 'milk_jug'
    | 'detergent_jug'
    | 'shampoo_bottle'
    | 'aluminum_can'
    | 'glass_jar'
    | 'tin_can'
    | 'plastic_bag'
    | 'styrofoam_cup'
    | 'chip_bag';
}

export interface ConveyorItem {
  instanceId: string;
  template: RecyclableItemTemplate;
  xPercent: number;
  laneY: number;
  rotation: number;
  speedMultiplier: number;
}

export interface RecyclingMetrics {
  bottlesDiverted: number;
  totalItemsSorted: number;
  highScore: number;
  co2SavedKg: number;
  landfillVolumeSavedLiters: number;
  energySavedKwh: number;
  contaminationPrevented: number;
}

export interface BinDefinition {
  id: BinCategory;
  label: string;
  shortLabel: string;
  shortcut: string;
  examples: string;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  ringClass: string;
}
