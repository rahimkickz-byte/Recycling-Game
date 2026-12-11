import type { BinDefinition, RecyclableItemTemplate } from '../types/recycling';

export const BIN_DEFINITIONS: BinDefinition[] = [
  {
    id: 'pet',
    label: 'Clear Plastic (PET #1)',
    shortLabel: 'PET #1 Bottles',
    shortcut: '1',
    examples: 'Water & soda bottles',
    accentHex: '#0D7A4D',
    bgClass: 'bg-emerald-50 hover:bg-emerald-100/80',
    borderClass: 'border-emerald-300',
    textClass: 'text-emerald-900',
    ringClass: 'focus-visible:ring-emerald-600',
  },
  {
    id: 'hdpe',
    label: 'Rigid Plastic (HDPE #2)',
    shortLabel: 'HDPE #2 Jugs',
    shortcut: '2',
    examples: 'Milk & detergent jugs',
    accentHex: '#0284C7',
    bgClass: 'bg-sky-50 hover:bg-sky-100/80',
    borderClass: 'border-sky-300',
    textClass: 'text-sky-900',
    ringClass: 'focus-visible:ring-sky-600',
  },
  {
    id: 'metal_glass',
    label: 'Metal & Glass',
    shortLabel: 'Metal & Glass',
    shortcut: '3',
    examples: 'Cans & glass jars',
    accentHex: '#D97706',
    bgClass: 'bg-amber-50 hover:bg-amber-100/80',
    borderClass: 'border-amber-300',
    textClass: 'text-amber-900',
    ringClass: 'focus-visible:ring-amber-600',
  },
  {
    id: 'landfill',
    label: 'Non-Recyclable Waste',
    shortLabel: 'Landfill Waste',
    shortcut: '4',
    examples: 'Film bags, foam & foil',
    accentHex: '#475569',
    bgClass: 'bg-slate-100 hover:bg-slate-200/80',
    borderClass: 'border-slate-300',
    textClass: 'text-slate-900',
    ringClass: 'focus-visible:ring-slate-600',
  },
];

export const RECYCLABLE_ITEMS: RecyclableItemTemplate[] = [
  {
    id: 'pet-water-bottle',
    name: 'Clear Water Bottle',
    category: 'pet',
    resinOrType: 'PET #1',
    tip: 'Empty and replace the cap before recycling. Clear PET bottles become new bottles or fleece.',
    weightGrams: 18,
    co2SavedGrams: 42,
    visualKind: 'water_bottle',
  },
  {
    id: 'pet-soda-bottle',
    name: 'Sparkling Soda Bottle',
    category: 'pet',
    resinOrType: 'PET #1',
    tip: 'Optical scanners read clear PET resin in milliseconds so it can be shredded into clean flakes.',
    weightGrams: 26,
    co2SavedGrams: 58,
    visualKind: 'soda_bottle',
  },
  {
    id: 'pet-sports-bottle',
    name: 'Sports Drink Bottle',
    category: 'pet',
    resinOrType: 'PET #1',
    tip: 'Give sugary drink bottles a quick rinse so labels separate cleanly during hot washing.',
    weightGrams: 24,
    co2SavedGrams: 52,
    visualKind: 'sports_bottle',
  },
  {
    id: 'hdpe-milk-jug',
    name: 'Translucent Milk Jug',
    category: 'hdpe',
    resinOrType: 'HDPE #2',
    tip: 'HDPE #2 milk jugs are prized for making durable park benches, pipes, and decking.',
    weightGrams: 62,
    co2SavedGrams: 115,
    visualKind: 'milk_jug',
  },
  {
    id: 'hdpe-detergent-jug',
    name: 'Laundry Detergent Jug',
    category: 'hdpe',
    resinOrType: 'HDPE #2',
    tip: 'Thick colored HDPE #2 jugs melt into sturdy new utility containers and composite lumber.',
    weightGrams: 110,
    co2SavedGrams: 195,
    visualKind: 'detergent_jug',
  },
  {
    id: 'hdpe-shampoo-bottle',
    name: 'Shampoo Bottle',
    category: 'hdpe',
    resinOrType: 'HDPE #2',
    tip: 'Bathroom HDPE bottles are just as recyclable as kitchen jugs when emptied first.',
    weightGrams: 44,
    co2SavedGrams: 82,
    visualKind: 'shampoo_bottle',
  },
  {
    id: 'metal-aluminum-can',
    name: 'Aluminum Beverage Can',
    category: 'metal_glass',
    resinOrType: 'Aluminum',
    tip: 'Recycling aluminum uses 95% less energy than smelting virgin ore and returns to shelves in 60 days.',
    weightGrams: 14,
    co2SavedGrams: 130,
    visualKind: 'aluminum_can',
  },
  {
    id: 'glass-food-jar',
    name: 'Clear Glass Jar',
    category: 'metal_glass',
    resinOrType: 'Glass',
    tip: 'Glass can be melted and remade endlessly without losing clarity or structural strength.',
    weightGrams: 210,
    co2SavedGrams: 65,
    visualKind: 'glass_jar',
  },
  {
    id: 'metal-tin-can',
    name: 'Steel Food Can',
    category: 'metal_glass',
    resinOrType: 'Steel / Tin',
    tip: 'Overhead magnets pull steel cans off the sorting belt automatically in recovery facilities.',
    weightGrams: 48,
    co2SavedGrams: 88,
    visualKind: 'tin_can',
  },
  {
    id: 'waste-plastic-bag',
    name: 'Thin Plastic Shopping Bag',
    category: 'landfill',
    resinOrType: 'Film (Tangling Hazard)',
    tip: 'Thin film bags wrap around sorting rollers and shut down plant machinery. Keep them out of curbside bins.',
    weightGrams: 7,
    co2SavedGrams: 0,
    visualKind: 'plastic_bag',
  },
  {
    id: 'waste-styrofoam-cup',
    name: 'Expanded Foam Cup',
    category: 'landfill',
    resinOrType: 'PS #6 Foam',
    tip: 'Expanded polystyrene foam crumbles into micro-beads and cannot be processed on standard bottle lines.',
    weightGrams: 5,
    co2SavedGrams: 0,
    visualKind: 'styrofoam_cup',
  },
  {
    id: 'waste-chip-bag',
    name: 'Foil-Lined Snack Pouch',
    category: 'landfill',
    resinOrType: 'Multi-Layer Film',
    tip: 'Fused plastic-and-foil snack pouches cannot be separated by melting and must stay out of recycling.',
    weightGrams: 9,
    co2SavedGrams: 0,
    visualKind: 'chip_bag',
  },
];

export interface LifecycleStageInfo {
  id: string;
  stepNumber: number;
  title: string;
  shortDesc: string;
  detail: string;
  temperature: string;
  outputProduct: string;
}

export const LIFECYCLE_STAGES: LifecycleStageInfo[] = [
  {
    id: 'collection',
    stepNumber: 1,
    title: 'Curbside Collection & Baling',
    shortDesc: 'Bottles arrive from neighborhoods and are compressed into dense bales.',
    detail: 'Empty PET #1 and HDPE #2 bottles are collected from homes, compacted into 500 kg bales, and delivered to the recovery plant.',
    temperature: 'Ambient (20 °C)',
    outputProduct: 'Sorted Bales',
  },
  {
    id: 'optical-sort',
    stepNumber: 2,
    title: 'Optical & Air-Jet Sorting',
    shortDesc: 'Near-infrared sensors identify plastic resin types in milliseconds.',
    detail: 'High-speed infrared cameras inspect each bottle on the belt and trigger precision air jets to separate clear PET from colored HDPE and metals.',
    temperature: 'Ambient (20 °C)',
    outputProduct: 'Pure PET #1 Stream',
  },
  {
    id: 'shredding',
    stepNumber: 3,
    title: 'Granulation into Flakes',
    shortDesc: 'Rotating steel blades chop whole bottles into thumbnail-sized flakes.',
    detail: 'Whole bottles pass through a heavy-duty granulator, turning bulky hollow plastic into uniform 8 mm flakes that pack tightly.',
    temperature: 'Friction (45 °C)',
    outputProduct: 'Raw PET Flakes',
  },
  {
    id: 'float-wash',
    stepNumber: 4,
    title: 'Hot Wash & Sink-Float Bath',
    shortDesc: 'Heavy PET sinks while lighter bottle caps float off and labels wash away.',
    detail: 'Flakes are scrubbed in a caustic hot wash to remove glue and residue. Dense PET sinks while floating PP #5 caps are skimmed cleanly for separate reuse.',
    temperature: 'Hot Wash (85 °C)',
    outputProduct: 'Sanitized Clear Flakes',
  },
  {
    id: 'pelletize',
    stepNumber: 5,
    title: 'Melting & rPET Pelletizing',
    shortDesc: 'Clean flakes melt through fine filters and cool into uniform resin pellets.',
    detail: 'Molten recycled PET passes through microscopic screens and is sliced underwater into smooth rPET pellets ready for molding.',
    temperature: 'Extrusion (265 °C)',
    outputProduct: 'Food-Grade rPET Pellets',
  },
  {
    id: 'remanufacture',
    stepNumber: 6,
    title: 'New Bottles & Eco Goods',
    shortDesc: 'rPET pellets become new bottles, fleece jackets, and outdoor lumber.',
    detail: 'Manufacturers blow-mold pellets back into crystal-clear beverage bottles or spin them into durable polyester fibers—cutting virgin oil use by up to 79%.',
    temperature: 'Blow Molding (110 °C)',
    outputProduct: 'New Bottles & Textiles',
  },
];

export interface ResinGuideEntry {
  code: string;
  name: string;
  recyclable: 'Widely Recycled' | 'Check Local Rules' | 'Keep Out of Curbside';
  commonItems: string;
  secondLife: string;
  prepRule: string;
}

export const RESIN_GUIDE: ResinGuideEntry[] = [
  {
    code: '#1 PET',
    name: 'Polyethylene Terephthalate',
    recyclable: 'Widely Recycled',
    commonItems: 'Clear water bottles, soda bottles, salad clamshells, peanut butter jars',
    secondLife: 'New beverage bottles, fleece fabric, carpet fiber, strapping',
    prepRule: 'Empty liquids, keep labels on, and twist plastic caps back onto the bottle.',
  },
  {
    code: '#2 HDPE',
    name: 'High-Density Polyethylene',
    recyclable: 'Widely Recycled',
    commonItems: 'Milk jugs, laundry detergent bottles, shampoo bottles, bleach jugs',
    secondLife: 'Park benches, outdoor composite decking, storm pipes, recycling bins',
    prepRule: 'Rinse soap or milk residue quickly and drain upside down before binning.',
  },
  {
    code: '#5 PP',
    name: 'Polypropylene',
    recyclable: 'Check Local Rules',
    commonItems: 'Bottle caps, yogurt tubs, takeout containers, medicine bottles',
    secondLife: 'Automotive battery cases, brooms, reusable storage crates',
    prepRule: 'Leave bottle caps screwed onto #1 PET bottles so small caps do not fall through screens.',
  },
  {
    code: '#4 / #6 / Multi',
    name: 'Film Bags, Foam & Foil Pouches',
    recyclable: 'Keep Out of Curbside',
    commonItems: 'Grocery bags, bubble wrap, foam cups, foil chip bags',
    secondLife: 'Store drop-off bins only for clean dry plastic film; foam and foil belong in trash',
    prepRule: 'Never place loose or bagged plastic film in curbside carts—it jams sorting rollers.',
  },
];
