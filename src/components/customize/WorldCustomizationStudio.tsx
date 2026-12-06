import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CloudRain,
  Coffee,
  Eye,
  Flame,
  FlipHorizontal,
  Frame,
  Lamp,
  Layers,
  Lightbulb,
  Moon,
  Move,
  Palette,
  Plus,
  RotateCcw,
  Snowflake,
  Sparkles,
  Sun,
  Sunrise,
  Trash2,
  Trees,
} from 'lucide-react';
import {
  BookshelfDecorationId,
  CharacterPose,
  CompanionPet,
  EnvironmentThemeId,
  PlacedRoomItem,
  ReaderCharacter,
  RoomPropCategory,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import {
  BOOKSHELF_DECORATIONS,
  BOOKSHELF_TIMBER_STYLES,
  ENVIRONMENT_THEMES,
  FLOOR_STYLES,
  FURNITURE_STYLES,
  INITIAL_WORLD_CUSTOMIZATION,
  READING_CHAIR_STYLES,
  ROOM_PROP_CATALOG,
  RoomPropCatalogEntry,
  WALLPAPER_STYLES,
  getEnvironmentThemeMeta,
} from '../../data/worldCustomizationCatalog';
import {
  PixelBookshelfDecorStrip,
  PixelPropSprite,
  PixelReadingChairSprite,
} from './PixelPropSprite';
import { PixelPetSprite } from '../pets/PixelPetSprite';

interface WorldCustomizationStudioProps {
  customization: WorldCustomizationConfig;
  onUpdateCustomization: (next: WorldCustomizationConfig) => void;
  character: ReaderCharacter;
  onUpdateCharacterPose: (pose: CharacterPose) => void;
  onUpdateTea: (tea: string) => void;
  pets: CompanionPet[];
  onNavigateSection?: (section: 'library' | 'pets') => void;
}

type StudioTab =
  | 'themes'
  | 'rearrange-props'
  | 'surfaces-chairs'
  | 'bookshelves'
  | 'character-tea';

const SLOT_LABELS: { slot: number; zone: string; hint: string }[] = [
  { slot: 0, zone: 'Wall Left', hint: 'Painting / Hanging Plant' },
  { slot: 1, zone: 'Wall Mid-L', hint: 'Painting / Hanging Decor' },
  { slot: 2, zone: 'Wall Mid-R', hint: 'Painting / Scroll' },
  { slot: 3, zone: 'Wall Right', hint: 'Painting / Candelabra' },
  { slot: 4, zone: 'Study Left', hint: 'Lamp / Side Table' },
  { slot: 5, zone: 'Study Center-L', hint: 'Desk / Bonsai' },
  { slot: 6, zone: 'Study Center-R', hint: 'Banker Lamp / Chair Side' },
  { slot: 7, zone: 'Study Right', hint: 'Fireplace / Hearth' },
  { slot: 8, zone: 'Floor Left', hint: 'Monstera / Globe' },
  { slot: 9, zone: 'Floor Mid-L', hint: 'Floor Lantern / Plant' },
  { slot: 10, zone: 'Floor Mid-R', hint: 'Tea Trolley / Rug Corner' },
  { slot: 11, zone: 'Floor Right', hint: 'Fern Stand / Plant' },
];

export const WorldCustomizationStudio: React.FC<
  WorldCustomizationStudioProps
> = ({
  customization,
  onUpdateCustomization,
  character,
  onUpdateCharacterPose,
  onUpdateTea,
  pets,
  onNavigateSection,
}) => {
  const [activeTab, setActiveTab] = useState<StudioTab>('themes');
  const [propCategoryFilter, setPropCategoryFilter] = useState<
    'all' | RoomPropCategory
  >('all');
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(5);
  const [characterRoomSlot, setCharacterRoomSlot] = useState<number>(6);
  const [activePetSpotIndex, setActivePetSpotIndex] = useState<number>(7);
  const [interactionBanner, setInteractionBanner] = useState<string>(
    'Click any furniture, lamp, plant, painting, or empty slot in your pixel room to rearrange or interact with it!'
  );

  const themeMeta = getEnvironmentThemeMeta(customization.environmentTheme);
  const wallpaperMeta =
    WALLPAPER_STYLES.find((w) => w.id === customization.wallpaper) ||
    WALLPAPER_STYLES[0];
  const floorMeta =
    FLOOR_STYLES.find((f) => f.id === customization.floor) || FLOOR_STYLES[0];
  const chairMeta =
    READING_CHAIR_STYLES.find((c) => c.id === customization.readingChair) ||
    READING_CHAIR_STYLES[0];
  const furnitureMeta =
    FURNITURE_STYLES.find((f) => f.id === customization.furnitureStyle) ||
    FURNITURE_STYLES[0];
  const shelfTimberMeta =
    BOOKSHELF_TIMBER_STYLES.find(
      (b) => b.id === customization.bookshelfTimber
    ) || BOOKSHELF_TIMBER_STYLES[0];

  const selectedSlotItem = customization.placedItems.find(
    (item) => item.slotIndex === selectedSlotIndex
  );

  const handleSelectTheme = (themeId: EnvironmentThemeId) => {
    const nextMeta = getEnvironmentThemeMeta(themeId);
    onUpdateCustomization({
      ...customization,
      environmentTheme: themeId,
    });
    setInteractionBanner(
      `${nextMeta.numberLabel} active! ${nextMeta.characterReaction}`
    );
  };

  const handleToggleAmbientEffects = () => {
    onUpdateCustomization({
      ...customization,
      ambientEffectsEnabled: !customization.ambientEffectsEnabled,
    });
  };

  const handlePlaceOrReplaceProp = (
    catalogEntry: RoomPropCatalogEntry,
    targetSlot?: number
  ) => {
    const occupiedSlots = new Set(
      customization.placedItems.map((i) => i.slotIndex)
    );
    let slotToUse =
      typeof targetSlot === 'number' ? targetSlot : selectedSlotIndex;

    if (typeof targetSlot !== 'number' && occupiedSlots.has(slotToUse)) {
      if (!occupiedSlots.has(catalogEntry.defaultSlot)) {
        slotToUse = catalogEntry.defaultSlot;
      }
    }

    const filtered = customization.placedItems.filter(
      (item) => item.slotIndex !== slotToUse
    );

    const newItem: PlacedRoomItem = {
      id: `placed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      typeId: catalogEntry.typeId,
      category: catalogEntry.category,
      label: catalogEntry.name,
      slotIndex: slotToUse,
      isLit: catalogEntry.isLightSource ? true : undefined,
      flipped: false,
    };

    onUpdateCustomization({
      ...customization,
      placedItems: [...filtered, newItem],
    });
    setSelectedSlotIndex(slotToUse);
    setCharacterRoomSlot(slotToUse);
    setInteractionBanner(
      `Placed "${catalogEntry.name}" into Slot #${slotToUse + 1} (${SLOT_LABELS[slotToUse]?.zone}). ${catalogEntry.interactionLine}`
    );
  };

  const handleMoveItemToSlot = (item: PlacedRoomItem, targetSlot: number) => {
    if (targetSlot < 0 || targetSlot > 11 || targetSlot === item.slotIndex) {
      return;
    }

    const existingInTarget = customization.placedItems.find(
      (i) => i.slotIndex === targetSlot
    );

    const updated = customization.placedItems.map((entry) => {
      if (entry.id === item.id) {
        return { ...entry, slotIndex: targetSlot };
      }
      if (existingInTarget && entry.id === existingInTarget.id) {
        return { ...entry, slotIndex: item.slotIndex };
      }
      return entry;
    });

    onUpdateCustomization({
      ...customization,
      placedItems: updated,
    });
    setSelectedSlotIndex(targetSlot);
    setCharacterRoomSlot(targetSlot);
    setInteractionBanner(
      existingInTarget
        ? `Swapped "${item.label}" with "${existingInTarget.label}" (Slot #${targetSlot + 1})!`
        : `Moved "${item.label}" to Slot #${targetSlot + 1} (${SLOT_LABELS[targetSlot]?.zone}).`
    );
  };

  const handleToggleItemLight = (item: PlacedRoomItem) => {
    const nextLit = !item.isLit;
    const updated = customization.placedItems.map((entry) =>
      entry.id === item.id ? { ...entry, isLit: nextLit } : entry
    );
    onUpdateCustomization({
      ...customization,
      placedItems: updated,
    });
    setInteractionBanner(
      nextLit
        ? `Turned ON "${item.label}" — warm golden light fills the library corner.`
        : `Turned OFF "${item.label}" for a quieter mood.`
    );
  };

  const handleFlipItem = (item: PlacedRoomItem) => {
    const updated = customization.placedItems.map((entry) =>
      entry.id === item.id ? { ...entry, flipped: !entry.flipped } : entry
    );
    onUpdateCustomization({
      ...customization,
      placedItems: updated,
    });
  };

  const handleRemoveItem = (item: PlacedRoomItem) => {
    onUpdateCustomization({
      ...customization,
      placedItems: customization.placedItems.filter((i) => i.id !== item.id),
    });
    setInteractionBanner(
      `Stored "${item.label}" back in your Sanctuary Catalog.`
    );
  };

  const handleToggleBookshelfDecoration = (decorId: BookshelfDecorationId) => {
    const exists = customization.bookshelfDecorations.includes(decorId);
    const nextList = exists
      ? customization.bookshelfDecorations.filter((id) => id !== decorId)
      : [...customization.bookshelfDecorations, decorId];

    onUpdateCustomization({
      ...customization,
      bookshelfDecorations: nextList,
    });

    const meta = BOOKSHELF_DECORATIONS.find((d) => d.id === decorId);
    if (meta) {
      setInteractionBanner(
        exists
          ? `Removed "${meta.name}" from your bookshelves.`
          : `Decorated your library bookshelves with "${meta.name}"!`
      );
    }
  };

  const handleSlotClick = (slotIndex: number) => {
    setSelectedSlotIndex(slotIndex);
    setCharacterRoomSlot(slotIndex);
    const item = customization.placedItems.find(
      (i) => i.slotIndex === slotIndex
    );
    if (item) {
      const catEntry = ROOM_PROP_CATALOG.find((c) => c.typeId === item.typeId);
      const activePet = pets[0];
      const petNote = activePet
        ? ` ${activePet.name} trots over to inspect it too!`
        : '';
      setInteractionBanner(
        `${catEntry?.interactionLine || `Inspecting ${item.label}.`}${petNote}`
      );
    } else {
      setInteractionBanner(
        `Selected empty Slot #${slotIndex + 1} (${SLOT_LABELS[slotIndex]?.zone}). Click any Plant, Lamp, Painting, or Furniture item below to place it here!`
      );
    }
  };

  const filteredCatalog = ROOM_PROP_CATALOG.filter((entry) =>
    propCategoryFilter === 'all' ? true : entry.category === propCategoryFilter
  );

  const companionShowcasePets = pets.slice(0, 3);

  const getThemeIcon = (id: EnvironmentThemeId) => {
    switch (id) {
      case 'rainy-afternoon':
        return <CloudRain className="w-4 h-4" />;
      case 'cozy-nighttime':
        return <Moon className="w-4 h-4" />;
      case 'golden-sunset':
        return <Sunrise className="w-4 h-4" />;
      case 'peaceful-morning':
        return <Sun className="w-4 h-4" />;
      case 'winter-library':
        return <Snowflake className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Studio Header */}
      <div className="pixel-panel p-5 sm:p-6 bg-[#2A1A12] text-[#F6EFE0]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#1C110A] border-2 border-[#E8A44A] text-[#F4C47C] text-xs font-mono uppercase tracking-widest mb-2">
              <Palette className="w-3.5 h-3.5" />
              <span>Personal Pixel Library Architect • Auto-Saved</span>
            </div>
            <h2 className="font-pixel text-2xl sm:text-3xl text-[#FDF8EE] tracking-wide">
              Customize Anoin’s Reading space
            </h2>
            <p className="text-sm text-[#DCCBA8] mt-1 max-w-2xl">
              Transform the atmosphere with 5 environment themes, rearrange
              furniture, hang paintings, place plants & glowing lamps, change
              wallpapers, floors, reading chairs, and decorate your bookshelves.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleAmbientEffects}
              className={`px-3.5 py-2 border-2 text-xs font-pixel tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
                customization.ambientEffectsEnabled
                  ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                  : 'bg-[#1C110A] text-[#A89070] border-[#754E3B]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F4C47C]" />
              <span>
                Ambient Weather:{' '}
                {customization.ambientEffectsEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            {onNavigateSection && (
              <button
                type="button"
                onClick={() => onNavigateSection('library')}
                className="px-3.5 py-2 bg-[#5E2129] hover:bg-[#7A2E38] text-[#FDF8EE] border-2 border-[#E8A44A] text-xs font-pixel tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>View Bookshelves</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onUpdateCustomization(INITIAL_WORLD_CUSTOMIZATION);
                setInteractionBanner(
                  'Restored the classic Rainy Afternoon walnut sanctuary layout!'
                );
              }}
              className="px-3 py-2 bg-[#1C110A] hover:bg-[#3E271C] text-[#DCCBA8] border-2 border-[#754E3B] text-xs font-pixel tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
              title="Reset room customization to default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Default</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick 5 Environment Themes Bar (Always Accessible) */}
      <div className="pixel-panel p-4 sm:p-5 bg-[#F6EFE0]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D98A2B]" />
            <h3 className="font-pixel text-lg text-[#2A1A12]">
              Environment Themes & Atmospheric Lighting
            </h3>
          </div>
          <span className="text-xs font-mono text-[#5C4030]">
            Active: <strong>{themeMeta.numberLabel}</strong> •{' '}
            {themeMeta.weatherLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {ENVIRONMENT_THEMES.map((theme) => {
            const isSelected = customization.environmentTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => handleSelectTheme(theme.id)}
                className={`text-left p-3 border-2 transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A] shadow-[3px_3px_0px_#1C110A]'
                    : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                }`}
              >
                <div
                  className="h-2.5 w-full mb-2 border border-[#1C110A]"
                  style={{ background: theme.skyGradient }}
                />
                <div className="flex items-center justify-between gap-1">
                  <span className="font-pixel text-sm tracking-wide flex items-center gap-1.5">
                    {getThemeIcon(theme.id)}
                    {theme.numberLabel}
                  </span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#F4C47C] shrink-0" />
                  )}
                </div>
                <p
                  className={`text-[11px] mt-1 line-clamp-2 ${
                    isSelected ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                  }`}
                >
                  {theme.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* LIVE INTERACTIVE PIXEL LIBRARY ROOM STAGE */}
      <div className="pixel-panel overflow-hidden border-4 border-[#1C110A] shadow-[6px_6px_0px_#1C110A]">
        {/* Stage Header Bar */}
        <div className="bg-[#1C110A] text-[#F6EFE0] px-4 py-2.5 border-b-2 border-[#754E3B] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#40916C] border border-[#F4C47C]" />
            <span className="font-pixel text-sm tracking-wider text-[#F4C47C]">
              LIVE SANCTUARY ARCHITECT ROOM ({customization.placedItems.length}{' '}
              Items Placed)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#DCCBA8]">
            <span>Wallpaper: {wallpaperMeta.name}</span>
            <span>•</span>
            <span>Floor: {floorMeta.name}</span>
            <span>•</span>
            <span>Chair: {chairMeta.name}</span>
          </div>
        </div>

        {/* Room Canvas */}
        <div
          className="relative min-h-[430px] sm:min-h-[470px] flex flex-col justify-between overflow-hidden select-none"
          style={{
            backgroundColor: wallpaperMeta.bgColor,
            backgroundImage: wallpaperMeta.bgPattern,
            backgroundSize:
              customization.wallpaper === 'warm-cream-plaster' ||
              customization.wallpaper === 'starlit-botanical'
                ? '18px 18px'
                : undefined,
          }}
        >
          {/* Theme Atmospheric Lighting Overlay */}
          <div
            className="absolute inset-0 pointer-events-none z-10 transition-all duration-500"
            style={{ background: themeMeta.roomOverlayStyle }}
          />

          {/* Ambient Theme Particles (Indoor Dust Motes / Fireflies / Sunbeams) */}
          {customization.ambientEffectsEnabled && (
            <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
              {themeMeta.particleType === 'fireflies' &&
                Array.from({ length: 10 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="absolute w-2 h-2 bg-[#FDE047] shadow-[0_0_10px_#FDE047] animate-pulse"
                    style={{
                      left: `${10 + ((idx * 17) % 80)}%`,
                      top: `${15 + ((idx * 23) % 65)}%`,
                      animationDelay: `${idx * 250}ms`,
                    }}
                  />
                ))}

              {themeMeta.particleType === 'sunbeams' && (
                <div
                  className="absolute -top-10 right-12 w-72 h-[460px] rotate-[24deg] pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(251, 191, 36, 0.32) 0%, rgba(245, 158, 11, 0.12) 70%, transparent 100%)',
                  }}
                />
              )}

              {themeMeta.particleType === 'morning-motes' &&
                Array.from({ length: 12 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="absolute w-1.5 h-1.5 bg-[#FEF9C3] opacity-75 animate-bounce"
                    style={{
                      left: `${8 + ((idx * 15) % 84)}%`,
                      top: `${12 + ((idx * 19) % 65)}%`,
                      animationDuration: `${2.4 + (idx % 3)}s`,
                    }}
                  />
                ))}
            </div>
          )}

          {/* WALL SECTION (Upper & Middle Wall + Arched Window + Preview Bookshelf) */}
          <div className="relative z-20 p-4 sm:p-6 space-y-4">
            {/* Top Wall Row: Arched Theme Window + Mini Bookshelf Preview + Wall Slots 0–3 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              {/* Left: Arched Pixel Library Window showing Live Sky & Weather */}
              <div className="lg:col-span-4 flex items-center gap-3 bg-[#1C110A]/85 p-3 border-2 border-[#754E3B] text-[#F6EFE0]">
                <div
                  className="relative w-24 h-28 shrink-0 border-4 border-[#3E271C] overflow-hidden shadow-inner"
                  style={{
                    background: themeMeta.skyGradient,
                    borderTopLeftRadius: '44px',
                    borderTopRightRadius: '44px',
                  }}
                >
                  {/* Window Crossbars */}
                  <div className="absolute inset-x-0 top-1/2 h-1 bg-[#3E271C] z-20" />
                  <div className="absolute inset-y-0 left-1/2 w-1 bg-[#3E271C] z-20" />

                  {/* Moon or Sun inside window */}
                  {customization.environmentTheme === 'cozy-nighttime' && (
                    <div className="absolute top-3 left-4 w-4 h-4 bg-[#FEF08A] shadow-[0_0_8px_#FEF08A]" />
                  )}
                  {customization.environmentTheme === 'golden-sunset' && (
                    <div className="absolute bottom-3 right-4 w-6 h-6 bg-[#F59E0B] shadow-[0_0_10px_#F59E0B]" />
                  )}
                  {customization.environmentTheme === 'peaceful-morning' && (
                    <div className="absolute top-3 right-3 w-5 h-5 bg-[#FEF9C3] shadow-[0_0_10px_#FEF9C3]" />
                  )}

                  {/* Weather inside window */}
                  {customization.ambientEffectsEnabled &&
                    themeMeta.particleType === 'rain' && (
                      <div className="absolute inset-0 flex justify-around">
                        {Array.from({ length: 7 }).map((_, i) => (
                          <span
                            key={i}
                            className="w-0.5 h-5 bg-[#93C5FD]/80 animate-pulse"
                            style={{
                              marginTop: `${(i * 11) % 45}px`,
                              animationDelay: `${i * 120}ms`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                  {customization.ambientEffectsEnabled &&
                    themeMeta.particleType === 'snow' && (
                      <div className="absolute inset-0">
                        {Array.from({ length: 9 }).map((_, i) => (
                          <span
                            key={i}
                            className="absolute w-1.5 h-1.5 bg-white animate-bounce"
                            style={{
                              left: `${10 + ((i * 21) % 75)}%`,
                              top: `${10 + ((i * 19) % 75)}%`,
                              animationDelay: `${i * 160}ms`,
                            }}
                          />
                        ))}
                      </div>
                    )}
                </div>

                <div className="min-w-0">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#F4C47C]">
                    Arched Window View
                  </span>
                  <h4 className="font-pixel text-base text-[#FDF8EE] truncate">
                    {themeMeta.name}
                  </h4>
                  <p className="text-xs text-[#DCCBA8] mt-0.5">
                    {themeMeta.lightingDescription}
                  </p>
                </div>
              </div>

              {/* Center-Right: Upper Wall Slots (Slots 0, 1, 2, 3 for Paintings, Hanging Plants, Candelabras) */}
              <div className="lg:col-span-5 grid grid-cols-4 gap-2">
                {[0, 1, 2, 3].map((slotIdx) => {
                  const placed = customization.placedItems.find(
                    (i) => i.slotIndex === slotIdx
                  );
                  const isSelected = selectedSlotIndex === slotIdx;
                  return (
                    <button
                      key={slotIdx}
                      type="button"
                      onClick={() => handleSlotClick(slotIdx)}
                      className={`group relative h-24 p-1.5 border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#F4C47C] bg-[#1C110A]/75 shadow-[0_0_12px_rgba(244,196,124,0.45)]'
                          : 'border-dashed border-[#DCCBA8]/50 hover:border-[#F4C47C] bg-[#1C110A]/30'
                      }`}
                      title={`Slot #${slotIdx + 1}: ${SLOT_LABELS[slotIdx].zone}`}
                    >
                      <span className="absolute top-1 left-1 text-[9px] font-mono px-1 bg-[#1C110A]/80 text-[#F4C47C]">
                        #{slotIdx + 1}
                      </span>
                      {placed ? (
                        <>
                          <PixelPropSprite
                            typeId={placed.typeId}
                            size={52}
                            isLit={placed.isLit}
                            flipped={placed.flipped}
                            furnitureStyle={customization.furnitureStyle}
                          />
                          <span className="text-[10px] font-pixel text-[#FDF8EE] bg-[#1C110A]/85 px-1.5 truncate max-w-full">
                            {placed.label}
                          </span>
                        </>
                      ) : (
                        <div className="text-center text-[#DCCBA8]/80">
                          <Plus className="w-4 h-4 mx-auto mb-0.5 opacity-70" />
                          <span className="text-[9px] font-mono block">
                            Wall #{slotIdx + 1}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Right: Live Decorated Bookshelf Bay Preview */}
              <div
                className="lg:col-span-3 p-2.5 border-4 shadow-md relative"
                style={{
                  backgroundColor: shelfTimberMeta.outerBg,
                  borderColor: shelfTimberMeta.borderHex,
                }}
              >
                <PixelBookshelfDecorStrip
                  decorations={customization.bookshelfDecorations}
                />
                <div
                  className="p-2 border-2 flex items-end justify-between gap-1 h-16"
                  style={{
                    backgroundColor: shelfTimberMeta.recessBg,
                    borderColor: shelfTimberMeta.borderHex,
                  }}
                >
                  {/* Mini books + active shelf ornaments */}
                  <div className="flex items-end gap-1">
                    {customization.bookshelfDecorations.includes(
                      'crystal-geode-bookends'
                    ) && (
                      <span
                        className="w-2.5 h-5 bg-[#A855F7] border border-[#F3E8FF]"
                        title="Amethyst Geode Bookend"
                      />
                    )}
                    <span className="w-2.5 h-10 bg-[#7A2E38] border border-[#1C110A]" />
                    <span className="w-3 h-11 bg-[#2D6A4F] border border-[#1C110A]" />
                    <span className="w-2.5 h-9 bg-[#D98A2B] border border-[#1C110A]" />
                    <span className="w-3 h-11 bg-[#1E3A8A] border border-[#1C110A]" />
                  </div>

                  <div className="flex items-end gap-1.5">
                    {customization.bookshelfDecorations.includes(
                      'brass-telescope-globe'
                    ) && (
                      <span
                        className="w-4 h-4 rounded-none bg-[#E8A44A] border border-[#1C110A]"
                        title="Antique Brass Globe"
                      />
                    )}
                    {customization.bookshelfDecorations.includes(
                      'vintage-hourglass-clock'
                    ) && (
                      <span
                        className="w-3 h-5 bg-[#B45309] border border-[#FEF08A]"
                        title="Cedar Mantle Clock"
                      />
                    )}
                    {customization.bookshelfDecorations.includes(
                      'stacked-teacups'
                    ) && (
                      <span
                        className="w-3.5 h-3 bg-[#F6EFE0] border border-[#3E271C]"
                        title="Porcelain Teacup"
                      />
                    )}
                  </div>
                </div>
                <div
                  className="h-2 w-full mt-1"
                  style={{ backgroundColor: shelfTimberMeta.ledgeBg }}
                />
                <div className="flex items-center justify-between text-[10px] font-mono text-[#F4C47C] mt-1">
                  <span className="truncate">{shelfTimberMeta.name}</span>
                  <span>
                    {customization.bookshelfDecorations.length} Ornaments
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Study Row: Slots 4, 5, 6, 7 + Reading Chair + Character */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[4, 5, 6, 7].map((slotIdx) => {
                const placed = customization.placedItems.find(
                  (i) => i.slotIndex === slotIdx
                );
                const isSelected = selectedSlotIndex === slotIdx;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => handleSlotClick(slotIdx)}
                    className={`group relative h-28 p-2 border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#F4C47C] bg-[#1C110A]/80 shadow-[0_0_14px_rgba(244,196,124,0.45)]'
                        : 'border-dashed border-[#DCCBA8]/55 hover:border-[#F4C47C] bg-[#1C110A]/35'
                    }`}
                  >
                    <span className="absolute top-1 left-1.5 text-[10px] font-mono px-1 bg-[#1C110A]/85 text-[#F4C47C]">
                      #{slotIdx + 1} • {SLOT_LABELS[slotIdx].zone}
                    </span>

                    {placed ? (
                      <>
                        <PixelPropSprite
                          typeId={placed.typeId}
                          size={62}
                          isLit={placed.isLit}
                          flipped={placed.flipped}
                          furnitureStyle={customization.furnitureStyle}
                        />
                        <div className="flex items-center gap-1 mt-0.5">
                          {placed.isLit !== undefined && (
                            <span
                              className={`w-2 h-2 ${
                                placed.isLit ? 'bg-[#FDE047]' : 'bg-[#64748B]'
                              }`}
                            />
                          )}
                          <span className="text-[11px] font-pixel text-[#FDF8EE] bg-[#1C110A]/90 px-1.5 truncate max-w-[150px]">
                            {placed.label}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center text-[#DCCBA8]/85">
                        <Plus className="w-4 h-4 mx-auto mb-0.5" />
                        <span className="text-[10px] font-mono block">
                          {SLOT_LABELS[slotIdx].hint}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* FLOORBOARD & FOREGROUND SECTION (Reading Chair + Character + Pets + Foreground Slots 8–11) */}
          <div
            className="relative z-20 border-t-4 p-4 sm:p-6 space-y-4"
            style={{
              backgroundColor: floorMeta.bgColor,
              backgroundImage: floorMeta.bgPattern,
              borderColor: floorMeta.trimColor,
            }}
          >
            {/* Interactive Character, Reading Chair & Companion Pets Row */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1C110A]/75 p-3 border-2 border-[#E8A44A]/70">
              {/* Reading Chair + Character */}
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateCharacterPose('reading');
                    setInteractionBanner(
                      `Settled into your ${chairMeta.name} with a good chapter! (${themeMeta.characterReaction})`
                    );
                  }}
                  className="group relative flex items-center gap-2 bg-[#2A1A12] hover:bg-[#3E271C] px-3 py-2 border-2 border-[#E8A44A] cursor-pointer transition-all"
                  title="Click to have your character sit and read in your chosen Reading Chair"
                >
                  <PixelReadingChairSprite
                    chairStyle={customization.readingChair}
                    size={54}
                  />
                  <div className="text-left">
                    <span className="text-[10px] font-mono uppercase text-[#F4C47C] block">
                      Reading Chair
                    </span>
                    <span className="font-pixel text-sm text-[#FDF8EE]">
                      {chairMeta.name}
                    </span>
                    <span className="text-[10px] text-[#DCCBA8] block">
                      Click to sit & read
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateCharacterPose(
                      character.favoritePose === 'waving'
                        ? 'reading'
                        : 'waving'
                    );
                    setInteractionBanner(
                      `Your pixel character looks around the customized ${themeMeta.name} library (standing near Slot #${characterRoomSlot + 1}): "${themeMeta.characterReaction}"`
                    );
                  }}
                  className="flex items-center gap-3 bg-[#2A1A12] hover:bg-[#3E271C] px-3 py-1.5 border-2 border-[#754E3B] hover:border-[#F4C47C] cursor-pointer transition-all"
                  title="Click to interact with your pixel character in the customized room"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-11 h-11 shrink-0"
                    style={{ imageRendering: 'pixelated' }}
                  >
                    {/* Messy wavy dark hair */}
                    <rect x="6" y="2" width="12" height="4" fill="#141418" />
                    <rect x="5" y="4" width="14" height="3" fill="#141418" />
                    {/* Rounded warm face */}
                    <rect x="7" y="7" width="10" height="7" fill="#E2A97E" />
                    {/* Transparent glasses */}
                    <rect x="7" y="8" width="4" height="3" fill="#E8F1F8" fillOpacity="0.85" />
                    <rect x="13" y="8" width="4" height="3" fill="#E8F1F8" fillOpacity="0.85" />
                    <rect x="8" y="9" width="2" height="1" fill="#1C110A" />
                    <rect x="14" y="9" width="2" height="1" fill="#1C110A" />
                    {/* White smile */}
                    <rect x="9" y="12" width="6" height="1" fill="#FFFFFF" />
                    {/* White crew-neck shirt */}
                    <rect x="7" y="14" width="10" height="6" fill="#FAF8F5" />
                    {/* Dark trousers */}
                    <rect x="8" y="20" width="3" height="3" fill="#2A303C" />
                    <rect x="13" y="20" width="3" height="3" fill="#2A303C" />
                  </svg>
                  <div className="text-left">
                    <span className="text-[10px] font-mono text-[#F4C47C] block">
                      At Slot #{characterRoomSlot + 1} •{' '}
                      {character.currentBeverage}
                    </span>
                    <span className="font-pixel text-sm text-[#FDF8EE]">
                      {character.name} ({character.favoritePose})
                    </span>
                  </div>
                </button>
              </div>

              {/* Companion Pets interacting with the customized environment */}
              <div className="flex flex-wrap items-center gap-2">
                {companionShowcasePets.map((pet) => (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => {
                      setActivePetSpotIndex((prev) => (prev + 1) % 12);
                      setInteractionBanner(
                        `${pet.name} ${themeMeta.petReaction}`
                      );
                    }}
                    className="flex items-center gap-2 bg-[#2A1A12] hover:bg-[#3E271C] px-2.5 py-1.5 border-2 border-[#754E3B] hover:border-[#F4C47C] cursor-pointer transition-all"
                    title={`Click to see how ${pet.name} reacts to the ${themeMeta.name} environment`}
                  >
                    <PixelPetSprite
                      speciesId={pet.speciesId}
                      behaviorState={pet.behaviorState || 'happy'}
                      accessory={pet.accessory}
                      colorVariant={pet.colorVariant}
                      size="sm"
                    />
                    <div className="text-left">
                      <span className="font-pixel text-xs text-[#FDF8EE] block">
                        {pet.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#F4C47C] block">
                        Near Slot #{((activePetSpotIndex + 1) % 12) + 1}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Foreground Floor Row: Slots 8, 9, 10, 11 */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[8, 9, 10, 11].map((slotIdx) => {
                const placed = customization.placedItems.find(
                  (i) => i.slotIndex === slotIdx
                );
                const isSelected = selectedSlotIndex === slotIdx;
                return (
                  <button
                    key={slotIdx}
                    type="button"
                    onClick={() => handleSlotClick(slotIdx)}
                    className={`group relative h-28 p-2 border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#F4C47C] bg-[#1C110A]/85 shadow-[0_0_14px_rgba(244,196,124,0.5)]'
                        : 'border-dashed border-[#DCCBA8]/60 hover:border-[#F4C47C] bg-[#1C110A]/45'
                    }`}
                  >
                    <span className="absolute top-1 left-1.5 text-[10px] font-mono px-1 bg-[#1C110A]/85 text-[#F4C47C]">
                      #{slotIdx + 1} • {SLOT_LABELS[slotIdx].zone}
                    </span>

                    {placed ? (
                      <>
                        <PixelPropSprite
                          typeId={placed.typeId}
                          size={60}
                          isLit={placed.isLit}
                          flipped={placed.flipped}
                          furnitureStyle={customization.furnitureStyle}
                        />
                        <span className="text-[11px] font-pixel text-[#FDF8EE] bg-[#1C110A]/90 px-1.5 truncate max-w-[150px] mt-0.5">
                          {placed.label}
                        </span>
                      </>
                    ) : (
                      <div className="text-center text-[#DCCBA8]/85">
                        <Plus className="w-4 h-4 mx-auto mb-0.5" />
                        <span className="text-[10px] font-mono block">
                          {SLOT_LABELS[slotIdx].hint}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Interaction Speech & Selected Slot Rearrange Toolbar */}
        <div className="bg-[#2A1A12] text-[#F6EFE0] px-4 py-3 border-t-2 border-[#754E3B] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#F4C47C]">
            <Sparkles className="w-4 h-4 shrink-0 text-[#E8A44A]" />
            <span>{interactionBanner}</span>
          </div>

          {/* Rearrange Controls for Selected Slot Item */}
          {selectedSlotItem ? (
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <span className="text-xs font-mono text-[#DCCBA8] mr-1">
                Slot #{selectedSlotIndex + 1} ({selectedSlotItem.label}):
              </span>

              <button
                type="button"
                onClick={() =>
                  handleMoveItemToSlot(selectedSlotItem, selectedSlotIndex - 1)
                }
                disabled={selectedSlotIndex <= 0}
                className="px-2 py-1 bg-[#1C110A] hover:bg-[#3E271C] disabled:opacity-40 border border-[#754E3B] text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Move Left"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Left</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleMoveItemToSlot(selectedSlotItem, selectedSlotIndex + 1)
                }
                disabled={selectedSlotIndex >= 11}
                className="px-2 py-1 bg-[#1C110A] hover:bg-[#3E271C] disabled:opacity-40 border border-[#754E3B] text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Move Right"
              >
                <span>Right</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() =>
                  handleMoveItemToSlot(selectedSlotItem, selectedSlotIndex - 4)
                }
                disabled={selectedSlotIndex < 4}
                className="px-2 py-1 bg-[#1C110A] hover:bg-[#3E271C] disabled:opacity-40 border border-[#754E3B] text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Move Up a Row"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Row Up</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleMoveItemToSlot(selectedSlotItem, selectedSlotIndex + 4)
                }
                disabled={selectedSlotIndex > 7}
                className="px-2 py-1 bg-[#1C110A] hover:bg-[#3E271C] disabled:opacity-40 border border-[#754E3B] text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Move Down a Row"
              >
                <ArrowDown className="w-3.5 h-3.5" />
                <span>Row Down</span>
              </button>

              {(selectedSlotItem.category === 'lamp' ||
                selectedSlotItem.typeId === 'furniture-hearth-fireplace') && (
                <button
                  type="button"
                  onClick={() => handleToggleItemLight(selectedSlotItem)}
                  className="px-2.5 py-1 bg-[#D98A2B] hover:bg-[#E8A44A] text-[#1C110A] border border-[#1C110A] text-xs font-pixel flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>{selectedSlotItem.isLit ? 'Turn Off' : 'Light Up'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleFlipItem(selectedSlotItem)}
                className="px-2 py-1 bg-[#1C110A] hover:bg-[#3E271C] border border-[#754E3B] text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Flip Orientation"
              >
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span>Flip</span>
              </button>

              <button
                type="button"
                onClick={() => handleRemoveItem(selectedSlotItem)}
                className="px-2 py-1 bg-[#5E2129] hover:bg-[#7A2E38] text-[#FDF8EE] border border-[#E8A44A] text-xs font-mono flex items-center gap-1 cursor-pointer"
                title="Remove from Room"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            </div>
          ) : (
            <span className="text-xs font-mono text-[#DCCBA8]">
              Empty Slot #{selectedSlotIndex + 1} selected — pick any item below
              to place it here.
            </span>
          )}
        </div>
      </div>

      {/* STUDIO CATEGORY NAVIGATION TABS */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'rearrange-props' as StudioTab,
            label: 'Furniture, Plants, Lamps & Paintings',
            icon: <Move className="w-4 h-4" />,
          },
          {
            id: 'surfaces-chairs' as StudioTab,
            label: 'Wallpapers, Floors & Reading Chairs',
            icon: <Layers className="w-4 h-4" />,
          },
          {
            id: 'bookshelves' as StudioTab,
            label: 'Decorate Bookshelves',
            icon: <BookOpen className="w-4 h-4" />,
          },
          {
            id: 'themes' as StudioTab,
            label: '5 Environment Themes Detail',
            icon: <CloudRain className="w-4 h-4" />,
          },
          {
            id: 'character-tea' as StudioTab,
            label: 'Character Pose & Tea Blend',
            icon: <Coffee className="w-4 h-4" />,
          },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 border-2 font-pixel text-sm tracking-wide flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-[#2A1A12] text-[#F4C47C] border-[#E8A44A] shadow-[3px_3px_0px_#1C110A]'
                  : 'bg-[#F6EFE0] hover:bg-[#EDE1C8] text-[#2A1A12] border-[#8B5E3C]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: FURNITURE, PLANTS, LAMPS & PAINTINGS CATALOG + REARRANGER */}
      {activeTab === 'rearrange-props' && (
        <div className="pixel-panel p-5 sm:p-6 bg-[#F6EFE0] space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-2 border-[#DCCBA8] pb-4">
            <div>
              <h3 className="font-pixel text-xl text-[#2A1A12]">
                Add & Rearrange Plants, Lamps, Paintings & Furniture
              </h3>
              <p className="text-xs text-[#5C4030] mt-0.5">
                Currently targeting{' '}
                <strong>
                  Slot #{selectedSlotIndex + 1} (
                  {SLOT_LABELS[selectedSlotIndex]?.zone})
                </strong>
                . Click any item card below to place it into Slot #
                {selectedSlotIndex + 1} or its recommended spot.
              </p>
            </div>

            {/* Category Filter Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Props (16)', icon: <Sparkles className="w-3.5 h-3.5" /> },
                { id: 'plant', label: 'Plants (4)', icon: <Trees className="w-3.5 h-3.5" /> },
                { id: 'lamp', label: 'Lamps (4)', icon: <Lamp className="w-3.5 h-3.5" /> },
                { id: 'painting', label: 'Paintings (4)', icon: <Frame className="w-3.5 h-3.5" /> },
                { id: 'furniture', label: 'Furniture (4)', icon: <Flame className="w-3.5 h-3.5" /> },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setPropCategoryFilter(cat.id as 'all' | RoomPropCategory)
                  }
                  className={`px-3 py-1.5 border-2 text-xs font-pixel flex items-center gap-1.5 cursor-pointer ${
                    propCategoryFilter === cat.id
                      ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                      : 'bg-[#EDE1C8] text-[#2A1A12] border-[#8B5E3C]'
                  }`}
                >
                  {cat.icon}
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Furniture Wood & Trim Suite Selector */}
          <div className="p-4 bg-[#EDE1C8] border-2 border-[#8B5E3C]">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-pixel text-base text-[#2A1A12]">
                Library Furniture Timber & Brass Suite
              </span>
              <span className="text-xs font-mono text-[#5C4030]">
                Active: {furnitureMeta.name}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {FURNITURE_STYLES.map((style) => {
                const isSelected = customization.furnitureStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => {
                      onUpdateCustomization({
                        ...customization,
                        furnitureStyle: style.id,
                      });
                      setInteractionBanner(
                        `Refinished library desks, tables, and frames in "${style.name}"!`
                      );
                    }}
                    className={`p-3 text-left border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#F6EFE0] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="w-4 h-4 border border-[#1C110A]"
                        style={{ backgroundColor: style.deskColor }}
                      />
                      <span
                        className="w-3 h-4 border border-[#1C110A]"
                        style={{ backgroundColor: style.trimColor }}
                      />
                      <span className="font-pixel text-xs truncate">
                        {style.name}
                      </span>
                    </div>
                    <p
                      className={`text-[11px] line-clamp-2 ${
                        isSelected ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                      }`}
                    >
                      {style.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prop Catalog Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredCatalog.map((entry) => {
              const placedInstances = customization.placedItems.filter(
                (i) => i.typeId === entry.typeId
              );
              return (
                <div
                  key={entry.typeId}
                  className="p-3.5 bg-[#EDE1C8] border-2 border-[#8B5E3C] flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-[#2A1A12] border-2 border-[#754E3B] shrink-0">
                      <PixelPropSprite
                        typeId={entry.typeId}
                        size={48}
                        isLit={true}
                        furnitureStyle={customization.furnitureStyle}
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 bg-[#2A1A12] text-[#F4C47C]">
                        {entry.category}
                      </span>
                      <h4 className="font-pixel text-sm text-[#2A1A12] mt-1">
                        {entry.name}
                      </h4>
                      <p className="text-xs text-[#5C4030] mt-0.5">
                        {entry.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#C8B28E]">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#5C4030]">
                      <span>{entry.recommendedRow}</span>
                      {placedInstances.length > 0 && (
                        <span className="text-[#23422E] font-bold">
                          In Room ({placedInstances.length})
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handlePlaceOrReplaceProp(entry, selectedSlotIndex)
                        }
                        className="flex-1 px-2.5 py-1.5 bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-2 border-[#1C110A] text-xs font-pixel tracking-wider cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Place in Slot #{selectedSlotIndex + 1}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handlePlaceOrReplaceProp(entry, entry.defaultSlot)
                        }
                        className="px-2 py-1.5 bg-[#2A1A12] hover:bg-[#3E271C] text-[#F4C47C] border-2 border-[#1C110A] text-[11px] font-mono cursor-pointer"
                        title={`Place in default slot #${entry.defaultSlot + 1}`}
                      >
                        #{entry.defaultSlot + 1}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: WALLPAPERS, FLOORS & READING CHAIRS */}
      {activeTab === 'surfaces-chairs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Wallpapers */}
          <div className="pixel-panel p-5 bg-[#F6EFE0] space-y-3">
            <h3 className="font-pixel text-xl text-[#2A1A12]">
              1. Library Wallpapers
            </h3>
            <p className="text-xs text-[#5C4030]">
              Choose the backdrop texture for your sanctuary walls.
            </p>
            <div className="space-y-2.5">
              {WALLPAPER_STYLES.map((wall) => {
                const isSelected = customization.wallpaper === wall.id;
                return (
                  <button
                    key={wall.id}
                    type="button"
                    onClick={() => {
                      onUpdateCustomization({
                        ...customization,
                        wallpaper: wall.id,
                      });
                      setInteractionBanner(
                        `Hung "${wall.name}" across the library walls!`
                      );
                    }}
                    className={`w-full p-3 text-left border-2 flex items-center gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <div
                      className="w-11 h-11 shrink-0 border-2 border-[#1C110A]"
                      style={{
                        backgroundColor: wall.bgColor,
                        backgroundImage: wall.bgPattern,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-sm">{wall.name}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#F4C47C]" />
                        )}
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                        }`}
                      >
                        {wall.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Floors */}
          <div className="pixel-panel p-5 bg-[#F6EFE0] space-y-3">
            <h3 className="font-pixel text-xl text-[#2A1A12]">
              2. Library Floors & Rugs
            </h3>
            <p className="text-xs text-[#5C4030]">
              Select timber planks, parquet weave, conservatory tiles, or woven
              carpets.
            </p>
            <div className="space-y-2.5">
              {FLOOR_STYLES.map((fl) => {
                const isSelected = customization.floor === fl.id;
                return (
                  <button
                    key={fl.id}
                    type="button"
                    onClick={() => {
                      onUpdateCustomization({
                        ...customization,
                        floor: fl.id,
                      });
                      setInteractionBanner(
                        `Installed "${fl.name}" across the library floor!`
                      );
                    }}
                    className={`w-full p-3 text-left border-2 flex items-center gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <div
                      className="w-11 h-11 shrink-0 border-2 border-[#1C110A]"
                      style={{
                        backgroundColor: fl.bgColor,
                        backgroundImage: fl.bgPattern,
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-sm">{fl.name}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#F4C47C]" />
                        )}
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                        }`}
                      >
                        {fl.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading Chairs */}
          <div className="pixel-panel p-5 bg-[#F6EFE0] space-y-3">
            <h3 className="font-pixel text-xl text-[#2A1A12]">
              3. Reading Chairs
            </h3>
            <p className="text-xs text-[#5C4030]">
              Choose your personal armchair where your pixel character sits to
              read.
            </p>
            <div className="space-y-2.5">
              {READING_CHAIR_STYLES.map((chair) => {
                const isSelected = customization.readingChair === chair.id;
                return (
                  <button
                    key={chair.id}
                    type="button"
                    onClick={() => {
                      onUpdateCustomization({
                        ...customization,
                        readingChair: chair.id,
                      });
                      onUpdateCharacterPose('reading');
                      setInteractionBanner(
                        `Switched your reading seat to the "${chair.name}"!`
                      );
                    }}
                    className={`w-full p-3 text-left border-2 flex items-center gap-3 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <div className="p-1 bg-[#1C110A] border border-[#754E3B] shrink-0">
                      <PixelReadingChairSprite
                        chairStyle={chair.id}
                        size={42}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-pixel text-sm">{chair.name}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#F4C47C]" />
                        )}
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${
                          isSelected ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                        }`}
                      >
                        {chair.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DECORATE BOOKSHELVES */}
      {activeTab === 'bookshelves' && (
        <div className="pixel-panel p-5 sm:p-6 bg-[#F6EFE0] space-y-6">
          <div>
            <h3 className="font-pixel text-xl text-[#2A1A12]">
              Bookshelf Timber & Shelf Ornaments
            </h3>
            <p className="text-xs text-[#5C4030] mt-0.5">
              All changes here immediately decorate your 5 virtual bookshelves
              in the Library Room.
            </p>
          </div>

          {/* Bookshelf Timber Finish */}
          <div className="space-y-2.5">
            <h4 className="font-pixel text-base text-[#2A1A12]">
              Bookshelf Wood Finish
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {BOOKSHELF_TIMBER_STYLES.map((timber) => {
                const isSelected = customization.bookshelfTimber === timber.id;
                return (
                  <button
                    key={timber.id}
                    type="button"
                    onClick={() => {
                      onUpdateCustomization({
                        ...customization,
                        bookshelfTimber: timber.id,
                      });
                      setInteractionBanner(
                        `Crafted all 5 library bookshelves in "${timber.name}" timber!`
                      );
                    }}
                    className={`p-3.5 text-left border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="w-6 h-6 border-2 border-[#1C110A]"
                        style={{ backgroundColor: timber.outerBg }}
                      />
                      <span
                        className="w-6 h-6 border-2 border-[#1C110A]"
                        style={{ backgroundColor: timber.ledgeBg }}
                      />
                      {isSelected && (
                        <Check className="w-4 h-4 text-[#F4C47C] ml-auto" />
                      )}
                    </div>
                    <span className="font-pixel text-sm block">
                      {timber.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggleable Bookshelf Ornaments */}
          <div className="space-y-2.5">
            <h4 className="font-pixel text-base text-[#2A1A12]">
              Bookshelf Ornaments & Garlands (Toggle Any Combination)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {BOOKSHELF_DECORATIONS.map((decor) => {
                const isActive = customization.bookshelfDecorations.includes(
                  decor.id
                );
                return (
                  <button
                    key={decor.id}
                    type="button"
                    onClick={() => handleToggleBookshelfDecoration(decor.id)}
                    className={`p-4 text-left border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isActive
                        ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A] shadow-[3px_3px_0px_#1C110A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-pixel text-base">
                          {decor.name}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 ${
                          isActive ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                        }`}
                      >
                        {decor.description}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono uppercase border ${
                        isActive
                          ? 'bg-[#1C110A] text-[#F4C47C] border-[#F4C47C]'
                          : 'bg-[#F6EFE0] text-[#5C4030] border-[#8B5E3C]'
                      }`}
                    >
                      {isActive ? 'Active' : 'Add'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: 5 ENVIRONMENT THEMES DETAILED SHOWCASE */}
      {activeTab === 'themes' && (
        <div className="pixel-panel p-5 sm:p-6 bg-[#F6EFE0] space-y-4">
          <h3 className="font-pixel text-xl text-[#2A1A12]">
            5 Atmospheric Library Environment Themes
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ENVIRONMENT_THEMES.map((theme) => {
              const isSelected = customization.environmentTheme === theme.id;
              return (
                <div
                  key={theme.id}
                  className={`p-4 border-2 flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A] shadow-[4px_4px_0px_#1C110A]'
                      : 'bg-[#EDE1C8] text-[#2A1A12] border-[#8B5E3C]'
                  }`}
                >
                  <div>
                    <div
                      className="h-14 w-full border-2 border-[#1C110A] mb-3 flex items-center justify-between px-3"
                      style={{ background: theme.skyGradient }}
                    >
                      <span className="px-2 py-0.5 bg-[#1C110A]/80 text-[#F4C47C] font-pixel text-xs">
                        {theme.numberLabel}
                      </span>
                      <span className="text-[11px] font-mono text-white bg-[#1C110A]/75 px-2 py-0.5">
                        {theme.weatherLabel}
                      </span>
                    </div>
                    <h4 className="font-pixel text-lg">{theme.name}</h4>
                    <p
                      className={`text-xs mt-1 ${
                        isSelected ? 'text-[#DCCBA8]' : 'text-[#5C4030]'
                      }`}
                    >
                      {theme.subtitle}
                    </p>
                    <p
                      className={`text-xs mt-2 italic ${
                        isSelected ? 'text-[#F4C47C]' : 'text-[#3E271C]'
                      }`}
                    >
                      “{theme.characterReaction}”
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTheme(theme.id)}
                    className={`w-full py-2 border-2 font-pixel text-xs tracking-wider uppercase cursor-pointer ${
                      isSelected
                        ? 'bg-[#23422E] text-[#F4C47C] border-[#F4C47C]'
                        : 'bg-[#2A1A12] hover:bg-[#3E271C] text-[#FDF8EE] border-[#1C110A]'
                    }`}
                  >
                    {isSelected ? 'Active Theme' : `Activate ${theme.name}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 5: CHARACTER POSE & FAVORITE TEA BLEND */}
      {activeTab === 'character-tea' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="pixel-panel p-5 bg-[#F6EFE0] space-y-3">
            <h3 className="font-pixel text-xl text-[#2A1A12]">
              Evening Reading Tea Blend
            </h3>
            <p className="text-xs text-[#5C4030]">
              Choose the warm drink steaming on your walnut desk while you read.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[
                'Roasted Hojicha & Honey',
                'Earl Grey & Vanilla Cream',
                'Ceremonial Uji Matcha',
                'Spiced Cinnamon Chai',
                'Chamomile & Lavender',
                'Dark Roast Pour-Over Coffee',
              ].map((tea) => {
                const isSelected = character.currentBeverage === tea;
                return (
                  <button
                    key={tea}
                    type="button"
                    onClick={() => {
                      onUpdateTea(tea);
                      setInteractionBanner(
                        `Brewed a fresh cup of ${tea} for your reading session!`
                      );
                    }}
                    className={`p-3 text-left border-2 font-pixel text-sm cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#2A1A12] text-[#F4C47C] border-[#E8A44A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <span>{tea}</span>
                    {isSelected && <Check className="w-4 h-4 text-[#F4C47C]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pixel-panel p-5 bg-[#F6EFE0] space-y-3">
            <h3 className="font-pixel text-xl text-[#2A1A12]">
              Character Default Activity in Library
            </h3>
            <p className="text-xs text-[#5C4030]">
              Set how your pixel-art character spends time inside your customized
              room.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'reading', label: 'Sitting & Reading in Chair' },
                  { id: 'idle', label: 'Standing by Lantern' },
                  { id: 'waving', label: 'Friendly Waving' },
                  { id: 'walking', label: 'Strolling the Library' },
                ] as { id: CharacterPose; label: string }[]
              ).map((poseOption) => {
                const isSelected = character.favoritePose === poseOption.id;
                return (
                  <button
                    key={poseOption.id}
                    type="button"
                    onClick={() => onUpdateCharacterPose(poseOption.id)}
                    className={`p-3 text-left border-2 font-pixel text-sm cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#EDE1C8] hover:bg-[#E5D5B5] text-[#2A1A12] border-[#8B5E3C]'
                    }`}
                  >
                    <span>{poseOption.label}</span>
                    {isSelected && <Eye className="w-4 h-4 text-[#F4C47C]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
