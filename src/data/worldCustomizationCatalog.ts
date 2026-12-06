import {
  BookshelfDecorationId,
  BookshelfTimberStyleId,
  EnvironmentThemeId,
  FloorStyleId,
  FurnitureStyleId,
  PlacedRoomItem,
  ReadingChairStyleId,
  RoomPropCategory,
  RoomPropTypeId,
  WallpaperStyleId,
  WorldCustomizationConfig,
} from '../types/readingWorld';

export interface EnvironmentThemeMeta {
  id: EnvironmentThemeId;
  numberLabel: string;
  name: string;
  subtitle: string;
  weatherLabel: string;
  lightingDescription: string;
  skyGradient: string;
  windowTint: string;
  roomOverlayStyle: string;
  particleType: 'rain' | 'fireflies' | 'sunbeams' | 'morning-motes' | 'snow';
  badgeBg: string;
  characterReaction: string;
  petReaction: string;
}

export const ENVIRONMENT_THEMES: EnvironmentThemeMeta[] = [
  {
    id: 'rainy-afternoon',
    numberLabel: '1. Rainy Afternoon',
    name: 'Rainy Afternoon',
    subtitle: 'Soft rainfall streaking down the arched library windows with warm indoor lantern light',
    weatherLabel: 'Gentle Rainfall & Distant Thunder Hush',
    lightingDescription: 'Cool slate window light balanced by amber desk lanterns',
    skyGradient: 'linear-gradient(180deg, #1E293B 0%, #334155 60%, #475569 100%)',
    windowTint: 'rgba(51, 65, 85, 0.35)',
    roomOverlayStyle:
      'radial-gradient(circle at 75% 25%, rgba(244, 196, 124, 0.25) 0%, rgba(30, 41, 59, 0.16) 75%)',
    particleType: 'rain',
    badgeBg: 'bg-[#1E2D3D] text-[#F4C47C]',
    characterReaction:
      'Listening to the rain tap against the glass while sipping warm tea—my favorite reading weather!',
    petReaction: 'watches the raindrops racing down the arched windowpanes.',
  },
  {
    id: 'cozy-nighttime',
    numberLabel: '2. Cozy Nighttime',
    name: 'Cozy Nighttime',
    subtitle: 'Deep midnight sky, glowing crescent moon, crackling hearth, and floating golden embers',
    weatherLabel: 'Starlit Midnight & Crackling Hearth',
    lightingDescription: 'Rich candlelight amber pools across dark mahogany shadows',
    skyGradient: 'linear-gradient(180deg, #090D16 0%, #17153B 55%, #2E236C 100%)',
    windowTint: 'rgba(15, 23, 42, 0.45)',
    roomOverlayStyle:
      'radial-gradient(circle at 70% 30%, rgba(232, 164, 74, 0.32) 0%, rgba(12, 10, 24, 0.28) 80%)',
    particleType: 'fireflies',
    badgeBg: 'bg-[#1C110A] text-[#F4C47C]',
    characterReaction:
      'The whole world is asleep outside, and the candlelight makes every chapter feel magical.',
    petReaction: 'curls up tightly in the warm golden circle of the nighttime lantern.',
  },
  {
    id: 'golden-sunset',
    numberLabel: '3. Golden Sunset',
    name: 'Golden Sunset',
    subtitle: 'Long amber and rose-gold sunbeams slanting across the wooden bookshelves at dusk',
    weatherLabel: 'Amber Dusk & Rose-Gold Horizon',
    lightingDescription: 'Honey-gold and warm crimson sunset glow illuminating the floor',
    skyGradient: 'linear-gradient(180deg, #4A154B 0%, #9A3412 50%, #F59E0B 100%)',
    windowTint: 'rgba(217, 119, 6, 0.28)',
    roomOverlayStyle:
      'radial-gradient(circle at 80% 20%, rgba(251, 191, 36, 0.34) 0%, rgba(154, 52, 18, 0.15) 75%)',
    particleType: 'sunbeams',
    badgeBg: 'bg-[#7C3A27] text-[#FDF8EE]',
    characterReaction:
      'Look at that golden sunset beam hitting the Favorites shelf! Everything is glowing amber.',
    petReaction: 'stretches out right inside the warm golden sunset beam on the floorboards.',
  },
  {
    id: 'peaceful-morning',
    numberLabel: '4. Peaceful Morning',
    name: 'Peaceful Morning',
    subtitle: 'Crisp cream daylight, floating dust motes, fresh coffee aroma, and dewy conservatory greens',
    weatherLabel: 'Clear Morning Sun & Dewy Breeze',
    lightingDescription: 'Airy cream sunlight and soft botanical sage reflections',
    skyGradient: 'linear-gradient(180deg, #38BDF8 0%, #BAE6FD 60%, #FEF3C7 100%)',
    windowTint: 'rgba(254, 243, 199, 0.25)',
    roomOverlayStyle:
      'radial-gradient(circle at 75% 15%, rgba(254, 249, 195, 0.36) 0%, rgba(45, 106, 79, 0.06) 75%)',
    particleType: 'morning-motes',
    badgeBg: 'bg-[#23422E] text-[#FDF8EE]',
    characterReaction:
      'A peaceful morning with fresh tea and an open book—what a wonderful start to the day!',
    petReaction: 'chases the bright morning dust motes dancing through the sunbeams.',
  },
  {
    id: 'winter-library',
    numberLabel: '5. Winter Library',
    name: 'Winter Library',
    subtitle: 'Soft snowflakes drifting past frosted windowpanes while the indoor fireplace roars warmly',
    weatherLabel: 'Gentle Snowfall & Frosted Glass',
    lightingDescription: 'Frosted twilight blue outside contrasting with extra-toasty hearth fire',
    skyGradient: 'linear-gradient(180deg, #1E3A8A 0%, #475569 55%, #E2E8F0 100%)',
    windowTint: 'rgba(186, 230, 253, 0.3)',
    roomOverlayStyle:
      'radial-gradient(circle at 65% 40%, rgba(234, 88, 12, 0.24) 0%, rgba(186, 230, 253, 0.14) 80%)',
    particleType: 'snow',
    badgeBg: 'bg-[#1E3A8A] text-[#FDF8EE]',
    characterReaction:
      'It’s snowing outside the library window! Good thing our hearth fire is roaring and warm.',
    petReaction: 'watches the white snowflakes drifting past the frosted windowpane.',
  },
];

export const WALLPAPER_STYLES: {
  id: WallpaperStyleId;
  name: string;
  description: string;
  bgColor: string;
  bgPattern: string;
  borderAccent: string;
}[] = [
  {
    id: 'warm-cream-plaster',
    name: 'Warm Cream Parchment Plaster',
    description: 'Hand-troweled ivory plaster with subtle vintage speckling',
    bgColor: '#F6EFE0',
    bgPattern: 'radial-gradient(#DCCBA8 1px, transparent 1px)',
    borderAccent: '#DCCBA8',
  },
  {
    id: 'forest-damask',
    name: 'Forest Green Botanical Damask',
    description: 'Deep woodland green wallpaper patterned with subtle gold fern motifs',
    bgColor: '#1E3828',
    bgPattern:
      'repeating-linear-gradient(45deg, rgba(244,196,124,0.08) 0px, rgba(244,196,124,0.08) 4px, transparent 4px, transparent 12px)',
    borderAccent: '#2D5A3C',
  },
  {
    id: 'walnut-paneling',
    name: 'Carved Walnut Wainscoting',
    description: 'Traditional floor-to-ceiling chocolate walnut timber library paneling',
    bgColor: '#2E1C13',
    bgPattern:
      'repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 3px, transparent 3px, transparent 22px)',
    borderAccent: '#754E3B',
  },
  {
    id: 'burgundy-velvet',
    name: 'Muted Burgundy Stripe',
    description: 'Nostalgic RPG manor wallpaper in wine-red and antique brass',
    bgColor: '#4A1B22',
    bgPattern:
      'repeating-linear-gradient(90deg, rgba(244,196,124,0.09) 0px, rgba(244,196,124,0.09) 2px, transparent 2px, transparent 16px)',
    borderAccent: '#7A2E38',
  },
  {
    id: 'starlit-botanical',
    name: 'Midnight Observatory Mural',
    description: 'Indigo study wall dusted with golden constellations and pressed leaves',
    bgColor: '#1D2238',
    bgPattern: 'radial-gradient(rgba(244, 196, 124, 0.25) 1.5px, transparent 1.5px)',
    borderAccent: '#E8A44A',
  },
];

export const FLOOR_STYLES: {
  id: FloorStyleId;
  name: string;
  description: string;
  bgColor: string;
  bgPattern: string;
  trimColor: string;
}[] = [
  {
    id: 'aged-walnut-planks',
    name: 'Aged Walnut Timber Planks',
    description: 'Hand-planed dark chocolate walnut floorboards',
    bgColor: '#3E271C',
    bgPattern:
      'repeating-linear-gradient(90deg, #2A1A12 0px, #2A1A12 2px, transparent 2px, transparent 32px)',
    trimColor: '#754E3B',
  },
  {
    id: 'herringbone-oak',
    name: 'Golden Herringbone Oak',
    description: 'Warm honey-oak parquet arranged in a classic library weave',
    bgColor: '#69442E',
    bgPattern:
      'repeating-linear-gradient(45deg, rgba(28,17,10,0.22) 0px, rgba(28,17,10,0.22) 4px, transparent 4px, transparent 14px)',
    trimColor: '#D98A2B',
  },
  {
    id: 'moss-checkered-tile',
    name: 'Conservatory Moss & Cream Tile',
    description: 'Botanical glasshouse stone tiles in forest green and warm cream',
    bgColor: '#23422E',
    bgPattern:
      'repeating-linear-gradient(90deg, rgba(246,239,224,0.15) 0px, rgba(246,239,224,0.15) 12px, transparent 12px, transparent 24px)',
    trimColor: '#E8A44A',
  },
  {
    id: 'mahogany-carpeted',
    name: 'Burgundy Woven Persian Rug',
    description: 'Plush crimson-and-gold woven carpet runner over mahogany boards',
    bgColor: '#5E2129',
    bgPattern:
      'repeating-linear-gradient(0deg, rgba(244,196,124,0.14) 0px, rgba(244,196,124,0.14) 3px, transparent 3px, transparent 10px)',
    trimColor: '#F4C47C',
  },
  {
    id: 'honey-pine-timber',
    name: 'Sunlit Honey Pine',
    description: 'Light Nordic pine boards that brighten up the entire study',
    bgColor: '#8C5E3C',
    bgPattern:
      'repeating-linear-gradient(90deg, rgba(42,26,18,0.2) 0px, rgba(42,26,18,0.2) 2px, transparent 2px, transparent 28px)',
    trimColor: '#F4C47C',
  },
];

export const READING_CHAIR_STYLES: {
  id: ReadingChairStyleId;
  name: string;
  description: string;
  primaryHex: string;
  accentHex: string;
  woodHex: string;
}[] = [
  {
    id: 'emerald-velvet-armchair',
    name: 'Emerald Velvet Tufted Armchair',
    description: 'Deep forest green velvet cushion with brass studs and walnut legs',
    primaryHex: '#23422E',
    accentHex: '#3D734F',
    woodHex: '#3E271C',
  },
  {
    id: 'burgundy-wingback',
    name: 'Burgundy Fireside Wingback',
    description: 'High-backed wine-red wing chair crafted for rainy evening novels',
    primaryHex: '#5E2129',
    accentHex: '#963E4A',
    woodHex: '#2A1A12',
  },
  {
    id: 'carved-walnut-rocker',
    name: 'Carved Walnut Rocking Chair',
    description: 'Heirloom wooden rocker with a quilted cream parchment throw pillow',
    primaryHex: '#754E3B',
    accentHex: '#F6EFE0',
    woodHex: '#2A1A12',
  },
  {
    id: 'golden-cushion-daybed',
    name: 'Amber Lantern Window Daybed',
    description: 'Plush golden-ochre reading bench with bolstered velvet pillows',
    primaryHex: '#B45309',
    accentHex: '#F4C47C',
    woodHex: '#3E271C',
  },
  {
    id: 'scholar-leather-club',
    name: 'Espresso Leather Club Chair',
    description: 'Aged chocolate-brown saddle leather chair that gets cozier with every book',
    primaryHex: '#3E271C',
    accentHex: '#754E3B',
    woodHex: '#1C110A',
  },
];

export const FURNITURE_STYLES: {
  id: FurnitureStyleId;
  name: string;
  description: string;
  deskColor: string;
  trimColor: string;
}[] = [
  {
    id: 'classic-walnut-study',
    name: 'Classic Walnut Study Suite',
    description: 'Hand-rubbed dark walnut writing desk, brass inkwell, and carved bookstands',
    deskColor: '#3E271C',
    trimColor: '#E8A44A',
  },
  {
    id: 'victorian-brass-oak',
    name: 'Victorian Brass & Mahogany',
    description: 'Ornate reddish-mahogany tables with gleaming filigreed brass corners',
    deskColor: '#5E2129',
    trimColor: '#F4C47C',
  },
  {
    id: 'japanese-kissaten-timber',
    name: 'Japanese Kissaten Cedar & Tea Table',
    description: 'Warm cedarwood coffee counter inspired by Tokyo retro reading cafés',
    deskColor: '#69442E',
    trimColor: '#D98A2B',
  },
  {
    id: 'enchanted-apothecary',
    name: 'Botanical Apothecary Workbench',
    description: 'Forest-stained apothecary drawers filled with pressed herbs and scrolls',
    deskColor: '#23422E',
    trimColor: '#E8A44A',
  },
  {
    id: 'winter-hearthstone',
    name: 'Carved Stone & Oak Hearth Suite',
    description: 'Rustic timber tables paired with a warm stone mantlepiece',
    deskColor: '#475569',
    trimColor: '#F4C47C',
  },
];

export const BOOKSHELF_TIMBER_STYLES: {
  id: BookshelfTimberStyleId;
  name: string;
  outerBg: string;
  recessBg: string;
  ledgeBg: string;
  borderHex: string;
}[] = [
  {
    id: 'dark-walnut',
    name: 'Aged Chocolate Walnut',
    outerBg: '#3E271C',
    recessBg: '#22140D',
    ledgeBg: '#593A2B',
    borderHex: '#1C110A',
  },
  {
    id: 'warm-mahogany',
    name: 'Royal Burgundy Mahogany',
    outerBg: '#4A1B22',
    recessBg: '#2B0E13',
    ledgeBg: '#7A2E38',
    borderHex: '#1C110A',
  },
  {
    id: 'forest-painted-oak',
    name: 'Woodland Painted Oak',
    outerBg: '#1E3828',
    recessBg: '#122419',
    ledgeBg: '#2D5A3C',
    borderHex: '#14291B',
  },
  {
    id: 'gilded-ebony',
    name: 'Starlight Ebony & Brass',
    outerBg: '#1F2028',
    recessBg: '#121318',
    ledgeBg: '#323544',
    borderHex: '#E8A44A',
  },
];

export const BOOKSHELF_DECORATIONS: {
  id: BookshelfDecorationId;
  name: string;
  description: string;
}[] = [
  {
    id: 'ivy-garland',
    name: 'Trailing English Ivy Vines',
    description: 'Lush pixel-art green ivy leaves draping down from the shelf cornices',
  },
  {
    id: 'fairy-lantern-lights',
    name: 'Warm Golden Fairy String Lights',
    description: 'Tiny glowing amber bulbs strung across the top of every bookshelf bay',
  },
  {
    id: 'brass-telescope-globe',
    name: 'Antique Brass Globe & Telescope',
    description: 'Miniature cartographer globe and star-gazing spyglass on the shelf ledge',
  },
  {
    id: 'crystal-geode-bookends',
    name: 'Amethyst & Quartz Geode Bookends',
    description: 'Sparkling crystalline minerals supporting your book rows',
  },
  {
    id: 'vintage-hourglass-clock',
    name: 'Cedar Mantle Clock & Hourglass',
    description: 'Golden sand timer and ticking pendulum clock beside your spines',
  },
  {
    id: 'stacked-teacups',
    name: 'Porcelain Teacup & Teapot Collection',
    description: 'Cozy ceramic teaware resting on embroidered linen coasters',
  },
];

export interface RoomPropCatalogEntry {
  typeId: RoomPropTypeId;
  category: RoomPropCategory;
  name: string;
  description: string;
  recommendedRow: 'Wall / Upper (Slots 1–4)' | 'Middle Study (Slots 5–8)' | 'Foreground Floor (Slots 9–12)';
  defaultSlot: number;
  isLightSource?: boolean;
  interactionLine: string;
}

export const ROOM_PROP_CATALOG: RoomPropCatalogEntry[] = [
  // Plants
  {
    typeId: 'plant-monstera',
    category: 'plant',
    name: 'Terracotta Monstera Deliciosa',
    description: 'Broad fenestrated tropical leaves in a hand-thrown clay pot',
    recommendedRow: 'Foreground Floor (Slots 9–12)',
    defaultSlot: 8,
    interactionLine: 'The Monstera leaves glisten in the lantern glow—fresh oxygen for late-night chapters!',
  },
  {
    typeId: 'plant-hanging-ivy',
    category: 'plant',
    name: 'Hanging Macramé Pothos Basket',
    description: 'Trailing emerald vines suspended from the library rafters',
    recommendedRow: 'Wall / Upper (Slots 1–4)',
    defaultSlot: 0,
    interactionLine: 'Gentle cascading vines sway slightly whenever a page turns.',
  },
  {
    typeId: 'plant-bonsai',
    category: 'plant',
    name: 'Ancient Pine Bonsai Tree',
    description: 'Sculpted miniature Japanese red pine in a glazed ceramic tray',
    recommendedRow: 'Middle Study (Slots 5–8)',
    defaultSlot: 5,
    interactionLine: 'Trimming the bonsai brings the same quiet focus as reading a classic novel.',
  },
  {
    typeId: 'plant-fern-stand',
    category: 'plant',
    name: 'Walnut Pedestal Boston Fern',
    description: 'Feathery conservatory fern perched atop a tall carved plant stand',
    recommendedRow: 'Foreground Floor (Slots 9–12)',
    defaultSlot: 11,
    interactionLine: 'Straight from the Glass Hollow conservatory!',
  },

  // Lamps
  {
    typeId: 'lamp-brass-banker',
    category: 'lamp',
    name: 'Emerald Shade Banker’s Lamp',
    description: 'Classic brass reading lamp with a glowing green glass shade (Click to toggle light)',
    recommendedRow: 'Middle Study (Slots 5–8)',
    defaultSlot: 6,
    isLightSource: true,
    interactionLine: 'Click! The emerald glass shade casts a focused pool of warm light over your pages.',
  },
  {
    typeId: 'lamp-stained-glass',
    category: 'lamp',
    name: 'Tiffany Stained-Glass Table Lamp',
    description: 'Hand-soldered amber and ruby stained glass casting jewel-toned light',
    recommendedRow: 'Middle Study (Slots 5–8)',
    defaultSlot: 4,
    isLightSource: true,
    interactionLine: 'Amber and ruby glass facets dance across the walnut woodwork!',
  },
  {
    typeId: 'lamp-tall-lantern',
    category: 'lamp',
    name: 'Wrought-Iron Floor Lantern',
    description: 'Tall standing RPG street-style brass lantern with a flickering warm bulb',
    recommendedRow: 'Foreground Floor (Slots 9–12)',
    defaultSlot: 9,
    isLightSource: true,
    interactionLine: 'The tall lantern hums with cozy golden warmth beside your reading chair.',
  },
  {
    typeId: 'lamp-candelabra',
    category: 'lamp',
    name: 'Three-Branch Brass Candelabra',
    description: 'Beeswax candles dripping gently into a polished brass holder',
    recommendedRow: 'Wall / Upper (Slots 1–4)',
    defaultSlot: 3,
    isLightSource: true,
    interactionLine: 'Three flickering beeswax flames scent the air with warm honey.',
  },

  // Paintings
  {
    typeId: 'painting-starry-mountain',
    category: 'painting',
    name: 'Starlit Alpine Observatory Oil Painting',
    description: 'Gilded frame depicting a crescent moon above pine-covered peaks',
    recommendedRow: 'Wall / Upper (Slots 1–4)',
    defaultSlot: 1,
    interactionLine: 'A hand-painted pixel canvas of the Autumn Observatory under a starry sky.',
  },
  {
    typeId: 'painting-botanical-chart',
    category: 'painting',
    name: 'Vintage Botanical Fern Scroll',
    description: '19th-century illustrated parchment chart hung on oak dowels',
    recommendedRow: 'Wall / Upper (Slots 1–4)',
    defaultSlot: 2,
    interactionLine: 'Detailed pixel illustrations of nocturnal ferns and woodland flora.',
  },
  {
    typeId: 'painting-rainy-cafe',
    category: 'painting',
    name: 'Tokyo Rainy Bookshop Woodblock Print',
    description: 'Warm lantern light spilling onto wet cobblestones at dusk',
    recommendedRow: 'Wall / Upper (Slots 1–4)',
    defaultSlot: 0,
    interactionLine: 'Reminds me of the cover art from The Bookstore & Lantern Shop!',
  },
  {
    typeId: 'painting-great-wave',
    category: 'painting',
    name: 'Indigo Ocean Wave Pixel Tapestry',
    description: 'Framed woodblock print in deep Prussian blue and cream foam',
    recommendedRow: 'Wall / Upper (Slots 1–4)',
    defaultSlot: 3,
    interactionLine: 'Crisp pixel waves framed in dark walnut moulding.',
  },

  // Additional Furniture
  {
    typeId: 'furniture-hearth-fireplace',
    category: 'furniture',
    name: 'Crackling Brick & Timber Fireplace',
    description: 'Roaring sanctuary hearth with a carved oak mantlepiece',
    recommendedRow: 'Middle Study (Slots 5–8)',
    defaultSlot: 7,
    isLightSource: true,
    interactionLine: 'The hearth fire crackles softly—your pets love curling up right in front of it!',
  },
  {
    typeId: 'furniture-oak-desk',
    category: 'furniture',
    name: 'Scholar’s Walnut Writing Desk',
    description: 'Desk stacked with open leather tomes, brass inkwell, and steaming tea',
    recommendedRow: 'Middle Study (Slots 5–8)',
    defaultSlot: 5,
    interactionLine: 'Your walnut reading desk where active stories and your journal rest.',
  },
  {
    typeId: 'furniture-tea-trolley',
    category: 'furniture',
    name: 'Rolling Brass Tea & Pastry Cart',
    description: 'Two-tier wooden trolley carrying a copper kettle, teacup, and scones',
    recommendedRow: 'Foreground Floor (Slots 9–12)',
    defaultSlot: 10,
    interactionLine: 'Freshly brewed tea and warm pastries right within arm’s reach!',
  },
  {
    typeId: 'furniture-Victorian-globe',
    category: 'furniture',
    name: 'Floor-Standing Celestial Globe',
    description: 'Rotating parchment world globe mounted in a carved meridian cradle',
    recommendedRow: 'Foreground Floor (Slots 9–12)',
    defaultSlot: 8,
    interactionLine: 'Spinning the globe to chart the settings of our favorite adventure novels.',
  },
];

export const INITIAL_PLACED_ROOM_ITEMS: PlacedRoomItem[] = [
  {
    id: 'placed-1',
    typeId: 'painting-starry-mountain',
    category: 'painting',
    label: 'Starlit Alpine Observatory Oil Painting',
    slotIndex: 1,
  },
  {
    id: 'placed-2',
    typeId: 'painting-botanical-chart',
    category: 'painting',
    label: 'Vintage Botanical Fern Scroll',
    slotIndex: 2,
  },
  {
    id: 'placed-3',
    typeId: 'lamp-stained-glass',
    category: 'lamp',
    label: 'Tiffany Stained-Glass Table Lamp',
    slotIndex: 4,
    isLit: true,
  },
  {
    id: 'placed-4',
    typeId: 'furniture-oak-desk',
    category: 'furniture',
    label: 'Scholar’s Walnut Writing Desk',
    slotIndex: 5,
  },
  {
    id: 'placed-5',
    typeId: 'furniture-hearth-fireplace',
    category: 'furniture',
    label: 'Crackling Brick & Timber Fireplace',
    slotIndex: 7,
    isLit: true,
  },
  {
    id: 'placed-6',
    typeId: 'plant-monstera',
    category: 'plant',
    label: 'Terracotta Monstera Deliciosa',
    slotIndex: 8,
  },
  {
    id: 'placed-7',
    typeId: 'furniture-tea-trolley',
    category: 'furniture',
    label: 'Rolling Brass Tea & Pastry Cart',
    slotIndex: 10,
  },
  {
    id: 'placed-8',
    typeId: 'plant-fern-stand',
    category: 'plant',
    label: 'Walnut Pedestal Boston Fern',
    slotIndex: 11,
  },
];

export const INITIAL_WORLD_CUSTOMIZATION: WorldCustomizationConfig = {
  environmentTheme: 'rainy-afternoon',
  wallpaper: 'warm-cream-plaster',
  floor: 'aged-walnut-planks',
  readingChair: 'emerald-velvet-armchair',
  furnitureStyle: 'classic-walnut-study',
  bookshelfTimber: 'dark-walnut',
  bookshelfDecorations: [
    'ivy-garland',
    'fairy-lantern-lights',
    'brass-telescope-globe',
    'stacked-teacups',
  ],
  placedItems: INITIAL_PLACED_ROOM_ITEMS,
  ambientEffectsEnabled: true,
};

export function getEnvironmentThemeMeta(
  themeId?: EnvironmentThemeId
): EnvironmentThemeMeta {
  return (
    ENVIRONMENT_THEMES.find((t) => t.id === themeId) || ENVIRONMENT_THEMES[0]
  );
}
