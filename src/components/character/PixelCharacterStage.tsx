import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  Hand,
  BookOpen,
  Footprints,
  Eye,
  Trophy,
  Palette,
  Layers,
} from 'lucide-react';
import {
  CharacterPose,
  CompanionPet,
  PlacedRoomItem,
  ReaderCharacter,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { getPetSpeciesMeta } from '../../data/petSpeciesCatalog';
import {
  BOOKSHELF_DECORATIONS,
  BOOKSHELF_TIMBER_STYLES,
  FLOOR_STYLES,
  FURNITURE_STYLES,
  INITIAL_WORLD_CUSTOMIZATION,
  READING_CHAIR_STYLES,
  ROOM_PROP_CATALOG,
  WALLPAPER_STYLES,
  getEnvironmentThemeMeta,
} from '../../data/worldCustomizationCatalog';
import { PixelImage } from '../ui/PixelImage';
import { PixelPetSprite } from '../pets/PixelPetSprite';
import {
  PixelBookshelfDecorStrip,
  PixelPropSprite,
  PixelReadingChairSprite,
} from '../customize/PixelPropSprite';

interface PixelCharacterStageProps {
  character: ReaderCharacter;
  followingPets?: CompanionPet[];
  onPetClick?: (pet: CompanionPet) => void;
  currentBookTitle?: string;
  celebrationBookTitle?: string | null;
  sceneVariant?: 'study-corner' | 'library-aisle' | 'wardrobe-preview';
  defaultPose?: CharacterPose;
  onPoseChange?: (pose: CharacterPose) => void;
  showPortraitCard?: boolean;
  onCustomizeClick?: () => void;
  worldCustomization?: WorldCustomizationConfig;
}

const CHARACTER_SPEECH_LINES: Record<CharacterPose, string[]> = {
  idle: [
    'Welcome back to Anoin’s Reading space!',
    'The golden lanterns make every page feel warm tonight.',
    'Nothing beats a quiet evening in a white tee with a great book.',
    'Our library companions are keeping watch by the shelves!',
  ],
  waving: [
    'Hey there! Ready for another chapter together?',
    'Good to see you! I saved your favorite spot by the lantern.',
    'Hello! Let’s pick out something wonderful from the shelves!',
  ],
  reading: [
    'Just one more chapter... this part is way too good to put down!',
    'Wait until you read the description on this page!',
    'Sipping warm tea and losing track of time in this story.',
  ],
  walking: [
    'Browsing the walnut shelves for our next adventure...',
    'Strolling down the folklore aisle—so many good spines here!',
    'Checking the upper mahogany shelf for hidden treasures.',
  ],
  celebrating: [
    'Hooray!! We just finished another incredible book together!',
    '100% Complete! Let’s place this volume onto the Completed shelf!',
    'Another story cherished from cover to cover!',
  ],
};

export const PixelCharacterStage: React.FC<PixelCharacterStageProps> = ({
  character,
  followingPets = [],
  onPetClick,
  currentBookTitle = 'The Botanist of Glass Hollow',
  celebrationBookTitle = null,
  sceneVariant = 'study-corner',
  defaultPose = 'idle',
  onPoseChange,
  showPortraitCard = false,
  onCustomizeClick,
  worldCustomization,
}) => {
  const activeCustomization =
    worldCustomization || INITIAL_WORLD_CUSTOMIZATION;

  const activeThemeMeta = getEnvironmentThemeMeta(
    activeCustomization.environmentTheme
  );
  const activeWallpaperMeta =
    WALLPAPER_STYLES.find((w) => w.id === activeCustomization.wallpaper) ||
    WALLPAPER_STYLES[0];
  const activeChairMeta =
    READING_CHAIR_STYLES.find(
      (c) => c.id === activeCustomization.readingChair
    ) || READING_CHAIR_STYLES[0];
  const activeFloorMeta =
    FLOOR_STYLES.find((f) => f.id === activeCustomization.floor) ||
    FLOOR_STYLES[0];
  const activeFurnitureMeta =
    FURNITURE_STYLES.find(
      (f) => f.id === activeCustomization.furnitureStyle
    ) || FURNITURE_STYLES[0];
  const activeTimberMeta =
    BOOKSHELF_TIMBER_STYLES.find(
      (b) => b.id === activeCustomization.bookshelfTimber
    ) || BOOKSHELF_TIMBER_STYLES[0];

  const placedItems = activeCustomization.placedItems || [];
  const wallPlacedItems = placedItems
    .filter((item) => item.slotIndex >= 0 && item.slotIndex <= 3)
    .sort((a, b) => a.slotIndex - b.slotIndex);
  const studyPlacedItems = placedItems
    .filter((item) => item.slotIndex >= 4 && item.slotIndex <= 7)
    .sort((a, b) => a.slotIndex - b.slotIndex);
  const floorPlacedItems = placedItems
    .filter((item) => item.slotIndex >= 8 && item.slotIndex <= 11)
    .sort((a, b) => a.slotIndex - b.slotIndex);

  const [pose, setPose] = useState<CharacterPose>(defaultPose);
  const [isBlinking, setIsBlinking] = useState<boolean>(false);
  const [animTick, setAnimTick] = useState<number>(0);
  const [walkOffset, setWalkOffset] = useState<number>(0);
  const [walkDirection, setWalkDirection] = useState<1 | -1>(1);
  const [speechText, setSpeechText] = useState<string>(
    CHARACTER_SPEECH_LINES[defaultPose]?.[0] ||
      CHARACTER_SPEECH_LINES.idle[0]
  );
  const [speechVisible, setSpeechVisible] = useState<boolean>(true);
  const [interactionCount, setInteractionCount] = useState<number>(0);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(
    null
  );

  // Sync if parent updates defaultPose
  useEffect(() => {
    setPose(defaultPose);
    if (defaultPose === 'celebrating') {
      setSpeechText(
        celebrationBookTitle
          ? `Hooray! We finished "${celebrationBookTitle}"! Another volume on our trophy shelf!`
          : CHARACTER_SPEECH_LINES.celebrating[0]
      );
      setSpeechVisible(true);
    }
  }, [defaultPose, celebrationBookTitle]);

  // Trigger celebration automatically whenever celebrationBookTitle changes to a truthy string
  useEffect(() => {
    if (celebrationBookTitle) {
      setPose('celebrating');
      setSpeechText(
        `Hooray!! We finished "${celebrationBookTitle}"! 100% Complete!`
      );
      setSpeechVisible(true);
    }
  }, [celebrationBookTitle]);

  // Natural automatic blinking loop
  useEffect(() => {
    let blinkTimeout: number;
    const scheduleBlink = () => {
      const nextDelay = 2600 + Math.random() * 1800;
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 170);
      }, nextDelay);
    };
    scheduleBlink();
    return () => window.clearTimeout(blinkTimeout);
  }, []);

  // Sprite frame tick for idle breathing, waving hand, page turning, walking, and celebrating jump
  useEffect(() => {
    const intervalMs =
      pose === 'celebrating'
        ? 200
        : pose === 'walking'
        ? 240
        : pose === 'waving'
        ? 260
        : 550;
    const timer = window.setInterval(() => {
      setAnimTick((prev) => (prev + 1) % 4);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [pose]);

  // Horizontal patrolling motion when walking
  useEffect(() => {
    if (pose !== 'walking') {
      setWalkOffset(0);
      return;
    }
    const walkTimer = window.setInterval(() => {
      setWalkOffset((prev) => {
        const next = prev + walkDirection * 6;
        if (next >= 22) {
          setWalkDirection(-1);
          return 22;
        }
        if (next <= -22) {
          setWalkDirection(1);
          return -22;
        }
        return next;
      });
    }, 180);
    return () => window.clearInterval(walkTimer);
  }, [pose, walkDirection]);

  const triggerSpeech = useCallback(
    (targetPose: CharacterPose, customLine?: string) => {
      const pool = CHARACTER_SPEECH_LINES[targetPose];
      const line =
        customLine || pool[Math.floor(Math.random() * pool.length)];
      setSpeechText(line);
      setSpeechVisible(true);
    },
    []
  );

  const handleSelectPose = (nextPose: CharacterPose) => {
    setPose(nextPose);
    onPoseChange?.(nextPose);
    if (nextPose === 'reading' && currentBookTitle) {
      triggerSpeech(
        'reading',
        `Deep into "${currentBookTitle}" in my ${activeChairMeta.name}!`
      );
    } else if (nextPose === 'celebrating' && celebrationBookTitle) {
      triggerSpeech(
        'celebrating',
        `Hooray! Finished "${celebrationBookTitle}"!`
      );
    } else {
      triggerSpeech(nextPose);
    }
  };

  // Clicking or tapping the character cycles through interactive reactions + speech bubble
  const handleCharacterClick = () => {
    const cycleOrder: CharacterPose[] = [
      'waving',
      'reading',
      'walking',
      'celebrating',
      'idle',
    ];
    const nextPose = cycleOrder[interactionCount % cycleOrder.length];
    setInteractionCount((prev) => prev + 1);

    setIsBlinking(true);
    window.setTimeout(() => setIsBlinking(false), 160);

    handleSelectPose(nextPose);
  };

  const handleManualBlink = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsBlinking(true);
    setSpeechText(
      '*Blinks behind transparent glasses* The lantern light is so soothing!'
    );
    setSpeechVisible(true);
    window.setTimeout(() => setIsBlinking(false), 260);
  };

  const handlePlacedItemInteract = (
    e: React.MouseEvent,
    item: PlacedRoomItem
  ) => {
    e.stopPropagation();
    const catMeta = ROOM_PROP_CATALOG.find((c) => c.typeId === item.typeId);
    setHighlightedItemId(item.id);
    setSpeechText(
      catMeta?.interactionLine ||
        `Loving how "${item.label}" looks in our reading room!`
    );
    setSpeechVisible(true);
  };

  const isBreathingUp = animTick % 2 === 1;
  const isCelebrationJump = pose === 'celebrating' && animTick % 2 === 1;
  const waveHandFrame = animTick % 2 === 0 ? -1 : 1;
  const walkLegFrame =
    pose === 'walking' ? (animTick % 2 === 0 ? 1 : -1) : 0;

  return (
    <div className="bg-[#2A1A12]/95 border-2 border-[#E8A44A] p-3.5 sm:p-4 shadow-[4px_4px_0px_#1C110A] text-[#FDF8EE] select-none">
      {/* Top RPG Character & Room Design Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#593A2B]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-pixel text-[10px] text-[#F4C47C] tracking-wider uppercase truncate">
            MY PIXEL CHARACTER · LVL {character.level} ·{' '}
            {activeThemeMeta.name.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-[#DCCBA8]">
            Tap character or room items
          </span>
          {onCustomizeClick && (
            <button
              type="button"
              onClick={onCustomizeClick}
              className="text-[11px] text-[#F4C47C] underline hover:text-[#FDF8EE] whitespace-nowrap shrink-0"
            >
              Customize Room
            </button>
          )}
        </div>
      </div>

      {/* Main Interactive Character Box Screen + Optional Portrait Lockup */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        {/* Interactive Pixel-Art Room & Character Box Screen (Shows ALL Chosen Items & Room Designs) */}
        <div
          className={`${
            showPortraitCard ? 'sm:col-span-7' : 'sm:col-span-12'
          } relative flex flex-col justify-between min-h-[275px] sm:min-h-[295px] p-2.5 sm:p-3 border-2 ${
            pose === 'celebrating' ? 'border-[#F4C47C]' : 'border-[#754E3B]'
          } overflow-hidden cursor-pointer group`}
          style={{
            backgroundColor: activeWallpaperMeta.bgColor,
            backgroundImage: activeWallpaperMeta.bgPattern,
            backgroundSize:
              activeCustomization.wallpaper === 'warm-cream-plaster' ||
              activeCustomization.wallpaper === 'starlit-botanical'
                ? '16px 16px'
                : undefined,
          }}
          onClick={handleCharacterClick}
          role="button"
          tabIndex={0}
          aria-label="Interact with your pixel character and customized room items"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleCharacterClick();
            }
          }}
        >
          {/* Active Environment Theme Lighting Overlay inside Box Screen */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-0 transition-all duration-500"
            style={{
              background: activeThemeMeta.roomOverlayStyle,
            }}
          />

          {/* Ambient Theme Weather & Lighting Particles inside Box Screen */}
          {activeCustomization.ambientEffectsEnabled && (
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none z-10 overflow-hidden"
            >
              {activeThemeMeta.particleType === 'fireflies' &&
                Array.from({ length: 6 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="absolute w-1.5 h-1.5 bg-[#FDE047] shadow-[0_0_8px_#FDE047] animate-pulse"
                    style={{
                      left: `${12 + ((idx * 17) % 76)}%`,
                      top: `${16 + ((idx * 21) % 58)}%`,
                      animationDelay: `${idx * 220}ms`,
                    }}
                  />
                ))}

              {activeThemeMeta.particleType === 'sunbeams' && (
                <div
                  className="absolute -top-6 right-8 w-36 h-64 rotate-[24deg] pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(251, 191, 36, 0.30) 0%, rgba(245, 158, 11, 0.10) 70%, transparent 100%)',
                  }}
                />
              )}

              {activeThemeMeta.particleType === 'morning-motes' &&
                Array.from({ length: 7 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="absolute w-1 h-1 bg-[#FEF9C3] opacity-80 animate-bounce"
                    style={{
                      left: `${10 + ((idx * 15) % 80)}%`,
                      top: `${14 + ((idx * 19) % 58)}%`,
                      animationDuration: `${2.2 + (idx % 3)}s`,
                    }}
                  />
                ))}
            </div>
          )}

          {/* Patterned Floor Deck (Chosen Floor Style) at Bottom of Box Screen */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-14 border-t-2 z-0"
            style={{
              backgroundColor: activeFloorMeta.bgColor,
              backgroundImage: activeFloorMeta.bgPattern,
              borderColor: activeFloorMeta.trimColor,
            }}
          />

          {/* TOP ROOM ROW ON BOX SCREEN: Arched Theme Window + Upper Wall Chosen Items (Slots 0–3) + Chosen Bookshelf Timber & Ornaments */}
          <div className="relative z-20 flex items-start justify-between gap-1.5 w-full">
            {/* Left: Arched Theme Window with Live Sky & Rain/Snow/Moon/Sun */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                setSpeechText(
                  `${activeThemeMeta.name}: ${activeThemeMeta.characterReaction}`
                );
                setSpeechVisible(true);
              }}
              title={`Theme: ${activeThemeMeta.name} (${activeThemeMeta.weatherLabel}) — Tap to react`}
              className="relative w-12 h-14 sm:w-14 sm:h-16 shrink-0 border-2 border-[#3E271C] overflow-hidden shadow-[2px_2px_0px_#1C110A] cursor-pointer hover:border-[#F4C47C]"
              style={{
                background: activeThemeMeta.skyGradient,
                borderTopLeftRadius: '26px',
                borderTopRightRadius: '26px',
              }}
            >
              <div className="absolute inset-x-0 top-1/2 h-0.5 bg-[#3E271C] z-20" />
              <div className="absolute inset-y-0 left-1/2 w-0.5 bg-[#3E271C] z-20" />

              {activeCustomization.environmentTheme === 'cozy-nighttime' && (
                <div className="absolute top-1.5 left-2 w-2.5 h-2.5 bg-[#FEF08A] shadow-[0_0_6px_#FEF08A]" />
              )}
              {activeCustomization.environmentTheme === 'golden-sunset' && (
                <div className="absolute bottom-1.5 right-2 w-3 h-3 bg-[#F59E0B] shadow-[0_0_6px_#F59E0B]" />
              )}
              {activeCustomization.environmentTheme === 'peaceful-morning' && (
                <div className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-[#FEF9C3] shadow-[0_0_6px_#FEF9C3]" />
              )}

              {activeCustomization.ambientEffectsEnabled &&
                activeThemeMeta.particleType === 'rain' && (
                  <div className="absolute inset-0 flex justify-around">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <span
                        key={i}
                        className="w-0.5 h-3 bg-[#93C5FD]/85 animate-pulse"
                        style={{
                          marginTop: `${(i * 7) % 24}px`,
                          animationDelay: `${i * 120}ms`,
                        }}
                      />
                    ))}
                  </div>
                )}

              {activeCustomization.ambientEffectsEnabled &&
                activeThemeMeta.particleType === 'snow' && (
                  <div className="absolute inset-0">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="absolute w-1 h-1 bg-white animate-bounce"
                        style={{
                          left: `${12 + ((i * 21) % 70)}%`,
                          top: `${12 + ((i * 19) % 70)}%`,
                          animationDelay: `${i * 150}ms`,
                        }}
                      />
                    ))}
                  </div>
                )}
            </div>

            {/* Center Upper Wall: Chosen Paintings, Hanging Plants & Candelabras (Slots 0–3) */}
            <div className="flex-1 flex items-center justify-center gap-1 sm:gap-2 px-1 min-w-0 flex-wrap">
              {wallPlacedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={(e) => handlePlacedItemInteract(e, item)}
                  title={`${item.label} (Wall Slot #${item.slotIndex + 1}) — Tap to inspect`}
                  className={`p-0.5 transition-transform hover:scale-110 focus:outline-none ${
                    highlightedItemId === item.id
                      ? 'ring-1 ring-[#F4C47C] bg-[#1C110A]/70'
                      : ''
                  }`}
                >
                  <PixelPropSprite
                    typeId={item.typeId}
                    size={30}
                    isLit={item.isLit}
                    flipped={item.flipped}
                    furnitureStyle={activeCustomization.furnitureStyle}
                  />
                </button>
              ))}
            </div>

            {/* Right: Chosen Bookshelf Timber & Active Bookshelf Decorations Mini Bay */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                const decorNames = activeCustomization.bookshelfDecorations
                  .map(
                    (id) =>
                      BOOKSHELF_DECORATIONS.find((d) => d.id === id)?.name || id
                  )
                  .join(', ');
                setSpeechText(
                  `Our ${activeTimberMeta.name} shelves are decorated with ${
                    decorNames || 'classic brass trim'
                  }!`
                );
                setSpeechVisible(true);
              }}
              title={`Bookshelf: ${activeTimberMeta.name} (${activeCustomization.bookshelfDecorations.length} ornaments) — Tap to inspect`}
              className="w-20 sm:w-24 shrink-0 p-1 border-2 shadow-[2px_2px_0px_#1C110A] cursor-pointer hover:border-[#F4C47C]"
              style={{
                backgroundColor: activeTimberMeta.outerBg,
                borderColor: activeTimberMeta.borderHex,
              }}
            >
              <PixelBookshelfDecorStrip
                decorations={activeCustomization.bookshelfDecorations}
              />
              <div
                className="px-1 pt-1 pb-0.5 border flex items-end justify-between gap-0.5 h-8"
                style={{
                  backgroundColor: activeTimberMeta.recessBg,
                  borderColor: activeTimberMeta.borderHex,
                }}
              >
                <div className="flex items-end gap-0.5">
                  {activeCustomization.bookshelfDecorations.includes(
                    'crystal-geode-bookends'
                  ) && (
                    <span className="w-1.5 h-3 bg-[#A855F7] border border-[#F3E8FF]" />
                  )}
                  <span className="w-1.5 h-5 bg-[#7A2E38]" />
                  <span className="w-2 h-6 bg-[#2D6A4F]" />
                  <span className="w-1.5 h-4 bg-[#D98A2B]" />
                  <span className="w-1.5 h-6 bg-[#1E3A8A]" />
                </div>
                <div className="flex items-end gap-0.5">
                  {activeCustomization.bookshelfDecorations.includes(
                    'brass-telescope-globe'
                  ) && (
                    <span className="w-2.5 h-2.5 bg-[#E8A44A] border border-[#1C110A]" />
                  )}
                  {activeCustomization.bookshelfDecorations.includes(
                    'vintage-hourglass-clock'
                  ) && (
                    <span className="w-2 h-3.5 bg-[#B45309] border border-[#FEF08A]" />
                  )}
                  {activeCustomization.bookshelfDecorations.includes(
                    'stacked-teacups'
                  ) && (
                    <span className="w-2 h-2 bg-[#F6EFE0] border border-[#3E271C]" />
                  )}
                </div>
              </div>
              <div
                className="h-1 w-full mt-0.5"
                style={{ backgroundColor: activeTimberMeta.ledgeBg }}
              />
            </div>
          </div>

          {/* Pixel Speech Bubble */}
          {speechVisible && (
            <div
              className={`relative z-30 my-1 mx-auto max-w-[95%] ${
                pose === 'celebrating'
                  ? 'bg-[#23422E] text-[#F4C47C] border-2 border-[#E8A44A]'
                  : 'bg-[#FDF8EE] text-[#2A1A12] border-2 border-[#2A1A12]'
              } px-2.5 py-1 shadow-[2px_2px_0px_#1C110A] transition-opacity duration-150`}
            >
              <p className="font-pixel text-[9px] sm:text-[10px] leading-snug text-center">
                “{speechText}”
              </p>
              <div
                aria-hidden="true"
                className={`w-2 h-2 ${
                  pose === 'celebrating'
                    ? 'bg-[#23422E] border-r-2 border-b-2 border-[#E8A44A]'
                    : 'bg-[#FDF8EE] border-r-2 border-b-2 border-[#2A1A12]'
                } rotate-45 mx-auto -mb-2 mt-0.5`}
              />
            </div>
          )}

          {/* MIDDLE & FLOOR STAGE: Chosen Study Furniture, Lamps, Reading Chair, Character Sprite, Following Pets & Floor Plants */}
          <div className="relative z-20 flex flex-col items-center justify-end w-full mt-auto">
            {/* Middle Study Layer Behind/Around Character (Slots 4–7 + Chosen Reading Chair when standing) */}
            <div className="w-full flex items-end justify-between px-1 -mb-6 z-10 pointer-events-auto">
              {/* Left Study Props (Slots 4–5) */}
              <div className="flex items-end gap-1">
                {studyPlacedItems
                  .filter((item) => item.slotIndex <= 5)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => handlePlacedItemInteract(e, item)}
                      title={`${item.label} (Study Slot #${item.slotIndex + 1}) — Tap to interact`}
                      className={`transition-transform hover:scale-110 focus:outline-none ${
                        highlightedItemId === item.id
                          ? 'ring-1 ring-[#F4C47C] bg-[#1C110A]/70'
                          : ''
                      }`}
                    >
                      <PixelPropSprite
                        typeId={item.typeId}
                        size={36}
                        isLit={item.isLit}
                        flipped={item.flipped}
                        furnitureStyle={activeCustomization.furnitureStyle}
                      />
                    </button>
                  ))}
              </div>

              {/* Right Study Props (Slots 6–7) + Chosen Reading Chair when character is not sitting */}
              <div className="flex items-end gap-1">
                {pose !== 'reading' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPose('reading');
                    }}
                    title={`Chosen Reading Chair: ${activeChairMeta.name} — Tap to sit & read`}
                    className="transition-transform hover:scale-110 focus:outline-none"
                  >
                    <PixelReadingChairSprite
                      chairStyle={activeChairMeta.id}
                      size={38}
                    />
                  </button>
                )}
                {studyPlacedItems
                  .filter((item) => item.slotIndex >= 6)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => handlePlacedItemInteract(e, item)}
                      title={`${item.label} (Study Slot #${item.slotIndex + 1}) — Tap to interact`}
                      className={`transition-transform hover:scale-110 focus:outline-none ${
                        highlightedItemId === item.id
                          ? 'ring-1 ring-[#F4C47C] bg-[#1C110A]/70'
                          : ''
                      }`}
                    >
                      <PixelPropSprite
                        typeId={item.typeId}
                        size={36}
                        isLit={item.isLit}
                        flipped={item.flipped}
                        furnitureStyle={activeCustomization.furnitureStyle}
                      />
                    </button>
                  ))}
              </div>
            </div>

            {/* Foreground Row: Left Floor Items (Slots 8–9) + Character Sprite + Right Floor Items (Slots 10–11) */}
            <div className="relative z-20 w-full flex items-end justify-between px-0.5">
              {/* Left Floor Chosen Items (Slots 8–9) */}
              <div className="flex items-end gap-0.5 shrink-0">
                {floorPlacedItems
                  .filter((item) => item.slotIndex <= 9)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => handlePlacedItemInteract(e, item)}
                      title={`${item.label} (Floor Slot #${item.slotIndex + 1}) — Tap to interact`}
                      className={`transition-transform hover:scale-110 focus:outline-none ${
                        highlightedItemId === item.id
                          ? 'ring-1 ring-[#F4C47C] bg-[#1C110A]/70'
                          : ''
                      }`}
                    >
                      <PixelPropSprite
                        typeId={item.typeId}
                        size={34}
                        isLit={item.isLit}
                        flipped={item.flipped}
                        furnitureStyle={activeCustomization.furnitureStyle}
                      />
                    </button>
                  ))}
              </div>

              {/* Handcrafted 16-Bit Pixel-Art Character Sprite */}
              <div
                className="relative z-20 transition-transform duration-150 mx-auto"
                style={{
                  transform: `translate(${walkOffset}px, ${
                    isCelebrationJump
                      ? '-7px'
                      : isBreathingUp
                      ? '-2px'
                      : '0px'
                  }) scaleX(${walkDirection})`,
                }}
              >
                <svg
                  viewBox="0 0 36 42"
                  className="w-24 h-28 sm:w-28 sm:h-32 pixel-art-crisp drop-shadow-[0_3px_0_#0F0805]"
                  shapeRendering="crispEdges"
                >
                  {/* Celebration Confetti & Golden Pixel Stars when celebrating */}
                  {pose === 'celebrating' && (
                    <g>
                      <rect
                        x={3 + (animTick % 2)}
                        y={4 + (animTick % 3)}
                        width="2"
                        height="2"
                        fill="#F4C47C"
                      />
                      <rect
                        x={30 - (animTick % 2)}
                        y={3 + (animTick % 2)}
                        width="2"
                        height="2"
                        fill="#E8A44A"
                      />
                      <rect
                        x="5"
                        y={14 - (animTick % 3)}
                        width="2"
                        height="1"
                        fill="#3D734F"
                      />
                      <rect
                        x="29"
                        y={12 - (animTick % 2)}
                        width="2"
                        height="1"
                        fill="#963E4A"
                      />
                      <rect x="25" y="7" width="6" height="7" fill="#7A2E38" />
                      <rect x="26" y="8" width="4" height="5" fill="#F4C47C" />
                    </g>
                  )}

                  {/* Custom Reading Chair when sitting & reading */}
                  {pose === 'reading' && (
                    <g>
                      <rect
                        x="7"
                        y="19"
                        width="22"
                        height="14"
                        fill={activeChairMeta.primaryHex}
                      />
                      <rect
                        x="9"
                        y="21"
                        width="18"
                        height="10"
                        fill={activeChairMeta.accentHex}
                      />
                      <rect
                        x="6"
                        y="27"
                        width="3"
                        height="7"
                        fill={activeChairMeta.primaryHex}
                      />
                      <rect
                        x="27"
                        y="27"
                        width="3"
                        height="7"
                        fill={activeChairMeta.primaryHex}
                      />
                      <rect
                        x="8"
                        y="33"
                        width="20"
                        height="3"
                        fill={activeChairMeta.primaryHex}
                      />
                      <rect
                        x="9"
                        y="36"
                        width="3"
                        height="5"
                        fill={activeChairMeta.woodHex}
                      />
                      <rect
                        x="24"
                        y="36"
                        width="3"
                        height="5"
                        fill={activeChairMeta.woodHex}
                      />
                    </g>
                  )}

                  {/* Back / Nape Wavy Dark Hair Locks */}
                  <rect x="9" y="16" width="3" height="7" fill="#141418" />
                  <rect x="8" y="19" width="2" height="3" fill="#1F2026" />
                  <rect x="24" y="16" width="3" height="7" fill="#141418" />
                  <rect x="26" y="19" width="2" height="3" fill="#1F2026" />

                  {/* Legs & Cozy Dark Trousers + Shoes */}
                  {pose === 'reading' ? (
                    <g>
                      <rect x="12" y="31" width="5" height="6" fill="#2A303C" />
                      <rect x="19" y="31" width="5" height="6" fill="#2A303C" />
                      <rect x="11" y="37" width="6" height="3" fill="#3E271C" />
                      <rect x="19" y="37" width="6" height="3" fill="#3E271C" />
                    </g>
                  ) : (
                    <g>
                      <rect
                        x="13"
                        y={32 + (walkLegFrame === 1 ? -1 : 0)}
                        width="4"
                        height="6"
                        fill="#2A303C"
                      />
                      <rect
                        x="19"
                        y={32 + (walkLegFrame === -1 ? -1 : 0)}
                        width="4"
                        height="6"
                        fill="#2A303C"
                      />
                      <rect
                        x="12"
                        y={38 + (walkLegFrame === 1 ? -1 : 0)}
                        width="5"
                        height="3"
                        fill="#3E271C"
                      />
                      <rect
                        x="19"
                        y={38 + (walkLegFrame === -1 ? -1 : 0)}
                        width="5"
                        height="3"
                        fill="#3E271C"
                      />
                    </g>
                  )}

                  {/* Crisp White Crew-Neck T-Shirt */}
                  <rect x="11" y="22" width="14" height="10" fill="#FAF8F5" />
                  <rect x="11" y="22" width="14" height="1" fill="#E6E1DA" />
                  <rect x="14" y="22" width="8" height="2" fill="#E6E1DA" />
                  <rect x="15" y="21" width="6" height="2" fill="#D59B70" />
                  <rect x="11" y="30" width="14" height="2" fill="#ECE7DF" />

                  {/* Left Arm */}
                  {pose === 'celebrating' ? (
                    <g>
                      <rect x="8" y="21" width="3" height="4" fill="#FAF8F5" />
                      <rect x="6" y="15" width="3" height="6" fill="#E2A97E" />
                      <rect x="5" y="13" width="4" height="3" fill="#EBB68E" />
                    </g>
                  ) : (
                    <g>
                      <rect x="8" y="23" width="3" height="4" fill="#FAF8F5" />
                      <rect x="8" y="27" width="3" height="4" fill="#E2A97E" />
                    </g>
                  )}

                  {/* Right Arm */}
                  {pose === 'waving' || pose === 'celebrating' ? (
                    <g>
                      <rect x="25" y="22" width="3" height="4" fill="#FAF8F5" />
                      <rect
                        x={27 + waveHandFrame}
                        y="15"
                        width="3"
                        height="7"
                        fill="#E2A97E"
                      />
                      <rect
                        x={27 + waveHandFrame}
                        y="13"
                        width="4"
                        height="3"
                        fill="#EBB68E"
                      />
                      <rect
                        x={32 + waveHandFrame}
                        y="12"
                        width="1"
                        height="2"
                        fill="#F4C47C"
                      />
                    </g>
                  ) : (
                    <g>
                      <rect x="25" y="23" width="3" height="4" fill="#FAF8F5" />
                      <rect x="25" y="27" width="3" height="4" fill="#E2A97E" />
                    </g>
                  )}

                  {/* Rounded Facial Features & Warm Tan Skin Tone */}
                  <rect x="11" y="10" width="14" height="10" fill="#E2A97E" />
                  <rect x="10" y="12" width="16" height="7" fill="#E2A97E" />
                  <rect x="12" y="20" width="12" height="1" fill="#D59B70" />
                  <rect x="9" y="14" width="1" height="4" fill="#D59B70" />
                  <rect x="26" y="14" width="1" height="4" fill="#D59B70" />
                  <rect x="11" y="16" width="2" height="2" fill="#D9826C" />
                  <rect x="23" y="16" width="2" height="2" fill="#D9826C" />

                  {/* Messy, Naturally Wavy Dark Hair */}
                  <rect x="10" y="5" width="16" height="5" fill="#141418" />
                  <rect x="9" y="7" width="18" height="4" fill="#141418" />
                  <rect x="11" y="3" width="3" height="2" fill="#141418" />
                  <rect x="16" y="2" width="4" height="3" fill="#141418" />
                  <rect x="22" y="3" width="3" height="2" fill="#141418" />
                  <rect x="8" y="9" width="2" height="4" fill="#141418" />
                  <rect x="26" y="9" width="2" height="4" fill="#141418" />
                  <rect x="12" y="10" width="3" height="1" fill="#141418" />
                  <rect x="17" y="10" width="3" height="2" fill="#141418" />
                  <rect x="22" y="10" width="2" height="1" fill="#141418" />
                  <rect x="13" y="5" width="3" height="1" fill="#2C2E38" />
                  <rect x="19" y="6" width="4" height="1" fill="#2C2E38" />

                  {/* Eyebrows */}
                  <rect x="12" y="11" width="4" height="1" fill="#141418" />
                  <rect x="20" y="11" width="4" height="1" fill="#141418" />

                  {/* Eyes */}
                  {isBlinking || pose === 'celebrating' ? (
                    <g>
                      <rect x="13" y="14" width="3" height="1" fill="#1C110A" />
                      <rect x="20" y="14" width="3" height="1" fill="#1C110A" />
                    </g>
                  ) : (
                    <g>
                      <rect x="13" y="13" width="3" height="2" fill="#1C110A" />
                      <rect x="13" y="13" width="1" height="1" fill="#FFFFFF" />
                      <rect x="20" y="13" width="3" height="2" fill="#1C110A" />
                      <rect x="20" y="13" width="1" height="1" fill="#FFFFFF" />
                    </g>
                  )}

                  {/* Large Transparent Crystal-Frame Glasses */}
                  <rect x="11" y="12" width="6" height="1" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="11" y="16" width="6" height="1" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="11" y="13" width="1" height="3" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="16" y="13" width="1" height="3" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="17" y="13" width="2" height="1" fill="#E8F1F8" fillOpacity="0.9" />
                  <rect x="19" y="12" width="6" height="1" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="19" y="16" width="6" height="1" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="19" y="13" width="1" height="3" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="24" y="13" width="1" height="3" fill="#E8F1F8" fillOpacity="0.88" />
                  <rect x="12" y="13" width="1" height="1" fill="#A5D8FF" fillOpacity="0.85" />
                  <rect x="20" y="13" width="1" height="1" fill="#A5D8FF" fillOpacity="0.85" />

                  {/* Rounded Nose */}
                  <rect x="17" y="15" width="2" height="2" fill="#CC8E62" />

                  {/* Broad Friendly Beaming Smile */}
                  <rect x="14" y="17" width="8" height="2" fill="#6E2828" />
                  <rect x="15" y="17" width="6" height="1" fill="#FFFFFF" />
                  <rect x="15" y="19" width="6" height="1" fill="#CC8E62" />

                  {/* Open Leather Book in Hands when in 'reading' pose */}
                  {pose === 'reading' && (
                    <g>
                      <rect x="11" y="25" width="14" height="7" fill="#7A2E38" />
                      <rect x="12" y="24" width="5" height="7" fill="#FDF8EE" />
                      <rect x="19" y="24" width="5" height="7" fill="#F6EFE0" />
                      <rect x="17" y="24" width="2" height="8" fill="#5E2129" />
                      <rect
                        x={animTick % 2 === 0 ? '13' : '20'}
                        y="26"
                        width="3"
                        height="1"
                        fill="#D98A2B"
                      />
                      <rect x="13" y="28" width="3" height="1" fill="#754E3B" />
                      <rect x="20" y="28" width="3" height="1" fill="#754E3B" />
                      <rect x="10" y="27" width="2" height="3" fill="#E2A97E" />
                      <rect x="24" y="27" width="2" height="3" fill="#E2A97E" />
                    </g>
                  )}
                </svg>
              </div>

              {/* Right Floor Chosen Items (Slots 10–11) */}
              <div className="flex items-end gap-0.5 shrink-0">
                {floorPlacedItems
                  .filter((item) => item.slotIndex >= 10)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => handlePlacedItemInteract(e, item)}
                      title={`${item.label} (Floor Slot #${item.slotIndex + 1}) — Tap to interact`}
                      className={`transition-transform hover:scale-110 focus:outline-none ${
                        highlightedItemId === item.id
                          ? 'ring-1 ring-[#F4C47C] bg-[#1C110A]/70'
                          : ''
                      }`}
                    >
                      <PixelPropSprite
                        typeId={item.typeId}
                        size={34}
                        isLit={item.isLit}
                        flipped={item.flipped}
                        furnitureStyle={activeCustomization.furnitureStyle}
                      />
                    </button>
                  ))}
              </div>
            </div>

            {/* Following Pixel Companions Trotting Beside Your Character */}
            {followingPets.length > 0 && (
              <div className="relative z-30 flex items-end justify-center gap-2 -mt-2 mb-0.5">
                {followingPets.slice(0, 3).map((pet, idx) => (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const meta = getPetSpeciesMeta(pet.speciesId);
                      setSpeechText(`${pet.name}: ${meta.petReaction}`);
                      setSpeechVisible(true);
                      onPetClick?.(pet);
                    }}
                    style={{
                      transform: `translateX(${walkOffset * (0.75 - idx * 0.15)}px) scaleX(${walkDirection})`,
                      transition: 'transform 160ms ease-out',
                    }}
                    className="group/pet relative flex flex-col items-center focus:outline-none"
                    title={`Tap ${pet.name} (${pet.species}) following you!`}
                  >
                    <span className="opacity-0 group-hover/pet:opacity-100 transition-opacity absolute -top-5 left-1/2 -translate-x-1/2 bg-[#23422E] text-[#F4C47C] border border-[#E8A44A] px-1.5 py-0.5 font-pixel text-[8px] whitespace-nowrap z-30">
                      {pet.name} ♥
                    </span>
                    <PixelPetSprite
                      speciesId={pet.speciesId}
                      accessory={pet.accessory}
                      colorVariant={pet.colorVariant}
                      behaviorState={
                        pose === 'celebrating'
                          ? 'happy'
                          : pose === 'walking'
                          ? 'walking'
                          : pet.behaviorState || 'following'
                      }
                      size="xs"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Ground Status Caption */}
            <div className="relative z-20 mt-1 px-2 py-0.5 bg-[#1C110A]/85 border border-[#754E3B] flex items-center gap-1.5 text-[9px] sm:text-[10px] font-pixel text-[#F4C47C]">
              <Sparkles className="w-3 h-3 text-[#E8A44A] shrink-0" />
              <span className="uppercase truncate">
                STATE:{' '}
                {pose === 'reading'
                  ? 'SITTING & READING'
                  : pose === 'celebrating'
                  ? 'BOOK COMPLETED!'
                  : pose.toUpperCase()}
                {isBlinking ? ' · BLINKING' : ''} · {placedItems.length} ITEMS
                ON SCREEN
              </span>
            </div>
          </div>
        </div>

        {/* High-Detail Pixel Portrait Card & Active Room Design Ledger */}
        {showPortraitCard && (
          <div className="sm:col-span-5 flex flex-col justify-between space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 border-2 border-[#E8A44A] bg-[#1C110A] overflow-hidden shadow-[2px_2px_0px_#1C110A]">
                <PixelImage
                  src={character.avatarUrl}
                  alt={character.name}
                  aspectClass="aspect-square"
                  className="w-full h-full"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <span className="font-pixel text-[9px] text-[#F4C47C] uppercase">
                  PORTRAIT LIKENESS
                </span>
                <h3 className="font-serif text-base font-bold text-[#FDF8EE] truncate">
                  {character.name}
                </h3>
                <p className="text-[11px] text-[#DCCBA8] truncate">
                  {character.hairStyle}
                </p>
                <p className="text-[11px] text-[#DCCBA8] truncate">
                  {character.glassesStyle} · {character.outfit}
                </p>
              </div>
            </div>

            {/* Active Room Design & Chosen Items Summary Card */}
            <div className="p-2.5 bg-[#1C110A]/90 border border-[#754E3B] text-[11px] text-[#EBE0C9] space-y-1">
              <div className="flex items-center justify-between border-b border-[#593A2B] pb-1 mb-1">
                <span className="font-pixel text-[9px] text-[#F4C47C] uppercase flex items-center gap-1">
                  <Palette className="w-3 h-3 text-[#E8A44A]" />
                  <span>CHOSEN ROOM DESIGNS</span>
                </span>
                <span className="font-pixel text-[9px] text-[#52B788]">
                  LIVE ON SCREEN
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Theme:</span>
                <span className="font-medium text-[#F4C47C] truncate text-right">
                  {activeThemeMeta.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Wallpaper:</span>
                <span className="font-medium text-[#FDF8EE] truncate text-right">
                  {activeWallpaperMeta.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Floor:</span>
                <span className="font-medium text-[#FDF8EE] truncate text-right">
                  {activeFloorMeta.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Chair:</span>
                <span className="font-medium text-[#F4C47C] truncate text-right">
                  {activeChairMeta.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Furniture:</span>
                <span className="font-medium text-[#FDF8EE] truncate text-right">
                  {activeFurnitureMeta.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Shelves:</span>
                <span className="font-medium text-[#FDF8EE] truncate text-right">
                  {activeTimberMeta.name} (
                  {activeCustomization.bookshelfDecorations.length} decor)
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#DCCBA8] shrink-0">Desk Tea:</span>
                <span className="font-medium text-[#F4C47C] truncate text-right">
                  {character.currentBeverage}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chosen Room Items & Design Strip (Always Visible on the Character Box) */}
      <div className="mt-2.5 pt-2 border-t border-[#593A2B] space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px]">
          <span className="font-pixel text-[#F4C47C] uppercase flex items-center gap-1">
            <Layers className="w-3 h-3 text-[#E8A44A]" />
            <span>
              CHOSEN ROOM ITEMS ON SCREEN ({placedItems.length}) · TAP ANY ITEM
              TO INTERACT:
            </span>
          </span>
          {!showPortraitCard && (
            <span className="text-[#DCCBA8] truncate">
              {activeWallpaperMeta.name} · {activeFloorMeta.name} ·{' '}
              {activeChairMeta.name}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {placedItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={(e) => handlePlacedItemInteract(e, item)}
              className={`px-2 py-0.5 text-[10px] border flex items-center gap-1 transition-colors cursor-pointer ${
                highlightedItemId === item.id
                  ? 'bg-[#23422E] text-[#F4C47C] border-[#E8A44A]'
                  : 'bg-[#1C110A] text-[#EBE0C9] border-[#593A2B] hover:border-[#F4C47C]'
              }`}
              title={`Tap to make ${character.name} interact with ${item.label}`}
            >
              <span className="font-pixel text-[8px] text-[#F4C47C]">
                #{item.slotIndex + 1}
              </span>
              <span className="truncate max-w-[140px]">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Animation Action Bar */}
      <div className="mt-2.5 pt-2.5 border-t border-[#593A2B] flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelectPose('idle')}
            className={`px-2.5 py-1.5 text-[11px] font-medium border transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 ${
              pose === 'idle'
                ? 'bg-[#23422E] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#754E3B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            <Sparkles className="w-3 h-3 text-[#F4C47C]" />
            <span>Idle</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPose('waving')}
            className={`px-2.5 py-1.5 text-[11px] font-medium border transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 ${
              pose === 'waving'
                ? 'bg-[#23422E] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#754E3B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            <Hand className="w-3 h-3 text-[#F4C47C]" />
            <span>Wave</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPose('reading')}
            className={`px-2.5 py-1.5 text-[11px] font-medium border transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 ${
              pose === 'reading'
                ? 'bg-[#23422E] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#754E3B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            <BookOpen className="w-3 h-3 text-[#F4C47C]" />
            <span>Sit & Read</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPose('walking')}
            className={`px-2.5 py-1.5 text-[11px] font-medium border transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 ${
              pose === 'walking'
                ? 'bg-[#23422E] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#754E3B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            <Footprints className="w-3 h-3 text-[#F4C47C]" />
            <span>Walk</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectPose('celebrating')}
            className={`px-2.5 py-1.5 text-[11px] font-medium border transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 ${
              pose === 'celebrating'
                ? 'bg-[#7A2E38] border-[#E8A44A] text-[#FDF8EE]'
                : 'bg-[#3E271C] border-[#754E3B] text-[#DCCBA8] hover:text-[#FDF8EE]'
            }`}
          >
            <Trophy className="w-3 h-3 text-[#F4C47C]" />
            <span>Celebrate</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleManualBlink}
          className="px-2.5 py-1.5 text-[11px] font-medium bg-[#3E271C] border border-[#754E3B] text-[#DCCBA8] hover:text-[#FDF8EE] flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Eye className="w-3 h-3 text-[#F4C47C]" />
          <span>Blink</span>
        </button>
      </div>
    </div>
  );
};
