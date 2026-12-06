export type SectionId =
  | 'home'
  | 'library'
  | 'currently-reading'
  | 'journal'
  | 'history'
  | 'goals'
  | 'wishlist'
  | 'favorites'
  | 'pets'
  | 'customize'
  | 'profile'
  | 'settings';

export interface NavSectionItem {
  id: SectionId;
  label: string;
  shortLabel: string;
  group: 'sanctuary' | 'chronicles' | 'collections' | 'world';
  description: string;
}

export type BookStatus = 'reading' | 'completed' | 'wishlist' | 'on-hold';

export type BookSpineColor =
  | 'forest'
  | 'burgundy'
  | 'chocolate'
  | 'gold'
  | 'navy'
  | 'plum'
  | 'terracotta'
  | 'sage';

export interface BookItem {
  id: string;
  title: string;
  author: string;
  genre: string;
  totalPages: number;
  currentPage: number;
  status: BookStatus;
  rating?: number;
  completedDate?: string;
  startedDate?: string;
  isFavorite?: boolean;
  coverImage?: string;
  spineColor: BookSpineColor;
  notesPreview?: string;
  personalReview?: string;
  isFaceOut?: boolean;
  wishlistPriority?: 'high' | 'medium' | 'cozy-someday';
  wishlistReason?: string;
  favoriteMemory?: string;
  createdAt?: number;
}

export type JournalNoteCategory =
  | 'chapter-note'
  | 'favorite-quote'
  | 'important-passage'
  | 'personal-reflection'
  | 'character-observation'
  | 'plot-theory'
  | 'lesson-learned';

export interface JournalEntryPreview {
  id: string;
  bookId: string;
  bookTitle: string;
  title: string;
  category: JournalNoteCategory;
  date: string;
  pageOrChapter: string;
  content: string;
  chapterLabel?: string;
  excerpt?: string;
  mood?: string;
  createdAt?: number;
}

export type PetSpeciesId =
  | 'hello-kitty'
  | 'pikachu'
  | 'orange-cat'
  | 'charmander'
  | 'black-cat'
  | 'squirtle'
  | 'white-cat'
  | 'bulbasaur'
  | 'bunny'
  | 'german-shepherd'
  | 'baby-king-ghidorah'
  | 'fantasy-creature'
  | 'baby-godzilla'
  | 'baby-destroyah'
  | 'baby-shimo'
  | 'rocky-hail-mary'
  | 'baby-king-kong'
  | 'turtle'
  | 'golden-retriever'
  | 'dobermann'
  | 'british-shorthair'
  | 'persian-cat'
  | 'baby-dragon'
  | 'baby-spacegodzilla'
  | 'baby-gundam'
  | 'snoopy';

export type PetAccessoryId =
  | 'none'
  | 'red-bow'
  | 'wizard-hat'
  | 'brass-collar'
  | 'cozy-scarf'
  | 'reading-glasses'
  | 'flower-crown'
  | 'star-charm';

export type PetColorVariantId =
  | 'classic'
  | 'warm-gold'
  | 'midnight-star'
  | 'sakura-bloom'
  | 'emerald-moss';

export type PetSleepingLocationId =
  | 'shelf-reading'
  | 'shelf-completed'
  | 'shelf-wishlist'
  | 'shelf-on-hold'
  | 'shelf-favorites'
  | 'hearth-rug'
  | 'window-ledge'
  | 'reading-desk';

export type PetBehaviorState =
  | 'walking'
  | 'following'
  | 'sleeping'
  | 'playing'
  | 'eating'
  | 'happy';

export interface CompanionPet {
  id: string;
  name: string;
  speciesId?: PetSpeciesId;
  species: string;
  title: string;
  mood: string;
  personality?: string;
  favoriteSpot: string;
  sleepingLocation?: PetSleepingLocationId;
  behaviorState?: PetBehaviorState;
  accessory?: PetAccessoryId;
  colorVariant?: PetColorVariantId;
  isFollowingCharacter?: boolean;
  affectionLevel: number;
  avatarUrl?: string;
  adoptedAt?: number;
}

export type CharacterPose =
  | 'idle'
  | 'waving'
  | 'reading'
  | 'walking'
  | 'celebrating';

export interface ReaderCharacter {
  name: string;
  title: string;
  level: number;
  outfit: string;
  hairStyle: string;
  glassesStyle: string;
  currentBeverage: string;
  companionName: string;
  sanctuaryLighting: 'candlelight' | 'golden-afternoon' | 'rainy-hearth';
  avatarUrl: string;
  favoritePose: CharacterPose;
}

export interface ReadingSession {
  id: string;
  bookId: string;
  bookTitle: string;
  date: string; // YYYY-MM-DD
  pagesRead: number;
  durationMinutes: number;
  startPage: number;
  endPage: number;
  note?: string;
  timestamp: number;
}

export interface ReadingAchievement {
  id: string;
  title: string;
  description: string;
  category: 'books' | 'pages' | 'streak' | 'sessions' | 'library';
  unlocked: boolean;
  progressText: string;
  progressPercent: number;
}

export interface ReadingStatistics {
  booksCompletedThisYear: number;
  totalBooksCompleted: number;
  yearlyBookGoal: number;
  yearlyPageGoal: number;
  totalPagesRead: number;
  pagesReadThisMonth: number;
  currentStreakDays: number;
  totalSessionsLogged: number;
  favoriteGenre: string;
  cozyHoursLogged: number;
}

export type EnvironmentThemeId =
  | 'rainy-afternoon'
  | 'cozy-nighttime'
  | 'golden-sunset'
  | 'peaceful-morning'
  | 'winter-library';

export type WallpaperStyleId =
  | 'warm-cream-plaster'
  | 'forest-damask'
  | 'walnut-paneling'
  | 'burgundy-velvet'
  | 'starlit-botanical';

export type FloorStyleId =
  | 'aged-walnut-planks'
  | 'herringbone-oak'
  | 'moss-checkered-tile'
  | 'mahogany-carpeted'
  | 'honey-pine-timber';

export type ReadingChairStyleId =
  | 'emerald-velvet-armchair'
  | 'burgundy-wingback'
  | 'carved-walnut-rocker'
  | 'golden-cushion-daybed'
  | 'scholar-leather-club';

export type FurnitureStyleId =
  | 'classic-walnut-study'
  | 'victorian-brass-oak'
  | 'japanese-kissaten-timber'
  | 'enchanted-apothecary'
  | 'winter-hearthstone';

export type BookshelfTimberStyleId =
  | 'dark-walnut'
  | 'warm-mahogany'
  | 'forest-painted-oak'
  | 'gilded-ebony';

export type BookshelfDecorationId =
  | 'ivy-garland'
  | 'fairy-lantern-lights'
  | 'brass-telescope-globe'
  | 'crystal-geode-bookends'
  | 'vintage-hourglass-clock'
  | 'stacked-teacups';

export type RoomPropCategory =
  | 'plant'
  | 'lamp'
  | 'painting'
  | 'chair'
  | 'furniture';

export type RoomPropTypeId =
  | 'plant-monstera'
  | 'plant-hanging-ivy'
  | 'plant-bonsai'
  | 'plant-fern-stand'
  | 'lamp-brass-banker'
  | 'lamp-stained-glass'
  | 'lamp-tall-lantern'
  | 'lamp-candelabra'
  | 'painting-starry-mountain'
  | 'painting-botanical-chart'
  | 'painting-rainy-cafe'
  | 'painting-great-wave'
  | 'furniture-oak-desk'
  | 'furniture-hearth-fireplace'
  | 'furniture-tea-trolley'
  | 'furniture-Victorian-globe';

export interface PlacedRoomItem {
  id: string;
  typeId: RoomPropTypeId;
  category: RoomPropCategory;
  label: string;
  slotIndex: number; // 0 to 11 (4 columns x 3 rows: Wall Row 0-3, Mid Row 4-7, Floor Foreground Row 8-11)
  isLit?: boolean;
  flipped?: boolean;
}

export interface WorldCustomizationConfig {
  environmentTheme: EnvironmentThemeId;
  wallpaper: WallpaperStyleId;
  floor: FloorStyleId;
  readingChair: ReadingChairStyleId;
  furnitureStyle: FurnitureStyleId;
  bookshelfTimber: BookshelfTimberStyleId;
  bookshelfDecorations: BookshelfDecorationId[];
  placedItems: PlacedRoomItem[];
  ambientEffectsEnabled: boolean;
}

export interface PersonalQuoteItem {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  quoteText: string;
  speakerOrCharacter?: string;
  pageOrChapter?: string;
  personalNote?: string;
  tag?: string;
  isFavorite: boolean;
  dateAdded: string;
  createdAt: number;
}

export type CustomGoalCategory =
  | 'books'
  | 'pages'
  | 'streak'
  | 'genre'
  | 'habit';

export interface CustomReadingGoal {
  id: string;
  title: string;
  category: CustomGoalCategory;
  targetValue: number;
  currentValue: number;
  unitLabel: string;
  linkedBookId?: string;
  deadlineDate?: string;
  notes?: string;
  completed: boolean;
  createdAt: number;
}

export type AchievementBadgeStyle =
  | 'gold-chalice'
  | 'emerald-tome'
  | 'crimson-lantern'
  | 'starlight-quill';

export interface CustomAchievementItem {
  id: string;
  title: string;
  description: string;
  badgeStyle: AchievementBadgeStyle;
  linkedBookId?: string;
  unlocked: boolean;
  unlockedDate?: string;
  progressPercent: number;
  createdAt: number;
}


