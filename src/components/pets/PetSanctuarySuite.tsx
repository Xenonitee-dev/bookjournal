import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart,
  Sparkles,
  Plus,
  Hand,
  Cookie,
  Gamepad2,
  Moon,
  Footprints,
  Palette,
  Edit3,
  Check,
  X,
  Trash2,
} from 'lucide-react';
import {
  CompanionPet,
  PetAccessoryId,
  PetBehaviorState,
  PetColorVariantId,
  PetSleepingLocationId,
  PetSpeciesId,
  ReaderCharacter,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import {
  getPetSpeciesMeta,
  PET_ACCESSORIES,
  PET_COLOR_VARIANTS,
  PET_SLEEPING_LOCATIONS,
  PET_SPECIES_CATALOG,
} from '../../data/petSpeciesCatalog';
import { PixelPetSprite } from './PixelPetSprite';
import { PixelCharacterStage } from '../character/PixelCharacterStage';

interface PetSanctuarySuiteProps {
  pets: CompanionPet[];
  character: ReaderCharacter;
  worldCustomization?: WorldCustomizationConfig;
  onAdoptPet: (newPet: Omit<CompanionPet, 'id'>) => string;
  onUpdatePet: (petId: string, updates: Partial<CompanionPet>) => void;
  onRemovePet: (petId: string) => void;
}

export const PetSanctuarySuite: React.FC<PetSanctuarySuiteProps> = ({
  pets,
  character,
  worldCustomization,
  onAdoptPet,
  onUpdatePet,
  onRemovePet,
}) => {
  // Active pet selected for detailed interaction & customization
  const [selectedPetId, setSelectedPetId] = useState<string>(
    pets[0]?.id || ''
  );

  // Live Reaction Banner & Speech Bubble
  const [activeReaction, setActiveReaction] = useState<{
    petId: string;
    petName: string;
    message: string;
    actionType: 'pet' | 'feed' | 'play' | 'sleep' | 'follow';
  } | null>(null);

  // Adoption Gallery Category Filter & Modal State
  const [showAdoptionCatalog, setShowAdoptionCatalog] =
    useState<boolean>(false);
  const [catalogCategoryFilter, setCatalogCategoryFilter] =
    useState<string>('All');
  const [adoptingSpeciesId, setAdoptingSpeciesId] =
    useState<PetSpeciesId>('hello-kitty');
  const [adoptCustomName, setAdoptCustomName] = useState<string>('Kitty White');
  const [adoptAccessory, setAdoptAccessory] =
    useState<PetAccessoryId>('red-bow');
  const [adoptColorVariant, setAdoptColorVariant] =
    useState<PetColorVariantId>('classic');
  const [adoptSleepingLocation, setAdoptSleepingLocation] =
    useState<PetSleepingLocationId>('shelf-favorites');
  const [adoptFollowCharacter, setAdoptFollowCharacter] =
    useState<boolean>(true);

  // Inline Name & Title Editing State for Selected Pet
  const [isRenamingPet, setIsRenamingPet] = useState<boolean>(false);
  const [renameDraft, setRenameDraft] = useState<string>('');
  const [titleDraft, setTitleDraft] = useState<string>('');

  // Roaming Library Floor Simulation Positions for Adopted Pets
  const [petPositions, setPetPositions] = useState<
    Record<string, { xPercent: number; direction: 1 | -1 }>
  >({});

  const selectedPet =
    pets.find((p) => p.id === selectedPetId) || pets[0] || null;

  useEffect(() => {
    if (!pets.some((p) => p.id === selectedPetId) && pets[0]) {
      setSelectedPetId(pets[0].id);
    }
  }, [pets, selectedPetId]);

  // Initialize & gently animate roaming pets across the library floor
  useEffect(() => {
    const timer = window.setInterval(() => {
      setPetPositions((prev) => {
        const next: Record<string, { xPercent: number; direction: 1 | -1 }> = {
          ...prev,
        };
        pets.forEach((pet, idx) => {
          const current = prev[pet.id] || {
            xPercent: 14 + ((idx * 23) % 68),
            direction: idx % 2 === 0 ? 1 : -1,
          };
          if (pet.behaviorState === 'sleeping') {
            next[pet.id] = current;
            return;
          }
          const step = pet.behaviorState === 'playing' ? 5 : 2.5;
          let nextX = current.xPercent + current.direction * step;
          let nextDir = current.direction;
          if (nextX >= 84) {
            nextX = 84;
            nextDir = -1;
          } else if (nextX <= 10) {
            nextX = 10;
            nextDir = 1;
          }
          next[pet.id] = { xPercent: nextX, direction: nextDir };
        });
        return next;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [pets]);

  const handleSelectAdoptionSpecies = (speciesId: PetSpeciesId) => {
    const meta = getPetSpeciesMeta(speciesId);
    setAdoptingSpeciesId(speciesId);
    setAdoptCustomName(meta.defaultName);
    setAdoptAccessory(meta.defaultAccessory);
    setAdoptSleepingLocation(meta.defaultSleepingLocation);
    setAdoptColorVariant('classic');
  };

  const handleConfirmAdopt = (e: React.FormEvent) => {
    e.preventDefault();
    const meta = getPetSpeciesMeta(adoptingSpeciesId);
    const locationObj =
      PET_SLEEPING_LOCATIONS.find((l) => l.id === adoptSleepingLocation) ||
      PET_SLEEPING_LOCATIONS[0];
    const cleanName = adoptCustomName.trim() || meta.defaultName;

    const newId = onAdoptPet({
      name: cleanName,
      speciesId: meta.speciesId,
      species: meta.speciesLabel,
      title: meta.defaultTitle,
      mood: meta.idleLines[0],
      personality: meta.personality,
      favoriteSpot: locationObj.label,
      sleepingLocation: adoptSleepingLocation,
      behaviorState: adoptFollowCharacter ? 'following' : 'walking',
      accessory: adoptAccessory,
      colorVariant: adoptColorVariant,
      isFollowingCharacter: adoptFollowCharacter,
      affectionLevel: 5,
      adoptedAt: Date.now(),
    });

    setSelectedPetId(newId);
    setShowAdoptionCatalog(false);
    setActiveReaction({
      petId: newId,
      petName: cleanName,
      message: `${cleanName} (${meta.speciesLabel}) happily trotted into your library sanctuary!`,
      actionType: 'pet',
    });
  };

  // Gentle, zero-stress care interactions (Pet, Feed, Play, Toggle Sleep/Roam, Toggle Follow)
  const triggerPetInteraction = useCallback(
    (
      pet: CompanionPet,
      actionType: 'pet' | 'feed' | 'play' | 'sleep' | 'follow'
    ) => {
      const meta = getPetSpeciesMeta(pet.speciesId);
      setSelectedPetId(pet.id);

      let message = '';
      let nextState: PetBehaviorState = pet.behaviorState || 'walking';
      let nextFollow = pet.isFollowingCharacter ?? true;

      if (actionType === 'pet') {
        message = `${pet.name}: ${meta.petReaction}`;
        nextState = 'happy';
      } else if (actionType === 'feed') {
        message = `Fed ${pet.name} a ${meta.favoriteTreat}! ${meta.feedReaction}`;
        nextState = 'eating';
      } else if (actionType === 'play') {
        message = `Played with ${pet.name} using the ${meta.favoriteToy}! ${meta.playReaction}`;
        nextState = 'playing';
      } else if (actionType === 'sleep') {
        const isCurrentlySleeping = pet.behaviorState === 'sleeping';
        nextState = isCurrentlySleeping
          ? pet.isFollowingCharacter
            ? 'following'
            : 'walking'
          : 'sleeping';
        message =
          nextState === 'sleeping'
            ? `${pet.name} curled up at ${pet.favoriteSpot}. ${meta.sleepReaction}`
            : `${pet.name} stretched, yawned, and began strolling around the library!`;
      } else if (actionType === 'follow') {
        nextFollow = !nextFollow;
        nextState = nextFollow ? 'following' : 'walking';
        message = nextFollow
          ? `${pet.name} is now following your pixel character from room to room!`
          : `${pet.name} is now roaming freely across the library bookshelves.`;
      }

      onUpdatePet(pet.id, {
        behaviorState: nextState,
        isFollowingCharacter: nextFollow,
        mood: message,
        affectionLevel: Math.min(10, (pet.affectionLevel || 5) + 1),
      });

      setActiveReaction({
        petId: pet.id,
        petName: pet.name,
        message,
        actionType,
      });
    },
    [onUpdatePet]
  );

  const startRenaming = (pet: CompanionPet) => {
    setRenameDraft(pet.name);
    setTitleDraft(pet.title);
    setIsRenamingPet(true);
  };

  const saveRename = (petId: string) => {
    if (!renameDraft.trim()) return;
    onUpdatePet(petId, {
      name: renameDraft.trim(),
      title: titleDraft.trim() || 'Beloved Library Companion',
    });
    setIsRenamingPet(false);
  };

  const categories = [
    'All',
    'Cats & Cozy Pets',
    'Dogs & Pups',
    'Pocket Monsters & Icons',
    'Baby Kaiju & Mecha',
    'Fantasy & Sci-Fi',
  ];

  const filteredCatalog =
    catalogCategoryFilter === 'All'
      ? PET_SPECIES_CATALOG
      : PET_SPECIES_CATALOG.filter(
          (entry) => entry.category === catalogCategoryFilter
        );

  return (
    <div className="space-y-8">
      {/* 1. Interactive Library Companion Floor & Character Stage */}
      <section className="pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-[#754E3B]">
          <div>
            <span className="font-pixel text-[10px] text-[#F4C47C] uppercase tracking-wider">
              LIVING LIBRARY COMPANIONS · {pets.length} ADOPTED
            </span>
            <h3 className="font-serif text-2xl font-bold text-[#FDF8EE] mt-0.5">
              Interactive Library Floor & Bookshelf Sanctuary
            </h3>
            <p className="text-xs text-[#DCCBA8]">
              Tap or click any companion below to pet, feed, or play—no chores or punishments, just cozy company.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              handleSelectAdoptionSpecies('hello-kitty');
              setShowAdoptionCatalog(true);
            }}
            className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2.5 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-[#F4C47C]" />
            <span>Adopt New Pixel Companion (26 Species)</span>
          </button>
        </div>

        {/* Live Reaction Speech Toast */}
        {activeReaction && (
          <div className="mb-5 bg-[#23422E] border-2 border-[#E8A44A] px-4 py-3 flex items-center justify-between gap-3 shadow-[3px_3px_0px_#140B06]">
            <div className="flex items-center gap-2.5 text-xs text-[#FDF8EE]">
              <Sparkles className="w-4 h-4 text-[#F4C47C] shrink-0" />
              <span className="font-medium">{activeReaction.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveReaction(null)}
              className="text-xs text-[#F4C47C] hover:text-[#FDF8EE]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Roaming Library Habitat Panorama where all adopted pets walk, sleep on ledges, and react */}
          <div className="lg:col-span-7 relative min-h-[290px] bg-[#1C110A] border-2 border-[#754E3B] p-4 flex flex-col justify-between overflow-hidden select-none">
            {/* Upper Walnut Bookshelf Ledge inside Habitat for Sleeping / Perched Pets */}
            <div className="relative z-10 border-b-4 border-[#593A2B] bg-[#22140D]/90 px-3 pt-2 pb-1">
              <div className="flex items-center justify-between mb-1">
                <span className="font-pixel text-[9px] text-[#F4C47C]">
                  UPPER WALNUT BOOKSHELF LEDGE (SLEEPING & PERCHED NOOK)
                </span>
                <span className="text-[10px] text-[#DCCBA8]">
                  Tap any pet to interact
                </span>
              </div>

              <div className="flex flex-wrap items-end gap-4 min-h-[64px] pt-1">
                {pets
                  .filter(
                    (p) =>
                      p.behaviorState === 'sleeping' ||
                      (p.sleepingLocation &&
                        p.sleepingLocation.startsWith('shelf-'))
                  )
                  .map((pet) => {
                    const isSelected = selectedPet?.id === pet.id;
                    const locMeta = PET_SLEEPING_LOCATIONS.find(
                      (l) => l.id === pet.sleepingLocation
                    );
                    return (
                      <button
                        key={`ledge-${pet.id}`}
                        type="button"
                        onClick={() => triggerPetInteraction(pet, 'pet')}
                        className={`group relative flex flex-col items-center px-2 pt-1 pb-0.5 transition-transform hover:-translate-y-1 focus:outline-none ${
                          isSelected
                            ? 'bg-[#3E271C]/90 border border-[#E8A44A]'
                            : ''
                        }`}
                      >
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-6 left-1/2 -translate-x-1/2 bg-[#FDF8EE] text-[#2A1A12] border border-[#1C110A] px-2 py-0.5 font-pixel text-[8px] whitespace-nowrap z-20">
                          {pet.name} · {locMeta?.shortLabel || 'Bookshelf'}
                        </span>
                        <PixelPetSprite
                          speciesId={pet.speciesId}
                          accessory={pet.accessory}
                          colorVariant={pet.colorVariant}
                          behaviorState={pet.behaviorState || 'sleeping'}
                          size="sm"
                        />
                        <span className="font-pixel text-[8px] text-[#F4C47C] mt-0.5 truncate max-w-[80px]">
                          {pet.name}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Middle Cozy Lantern Backdrop */}
            <div className="my-auto py-3 flex items-center justify-between px-2 text-xs text-[#DCCBA8]/80">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-[#E8A44A] animate-pulse" />
                <span className="font-pixel text-[9px] text-[#F4C47C]">
                  HEARTH & CARPET PROMENADE
                </span>
              </div>
              <span className="text-[11px]">
                {pets.filter((p) => p.isFollowingCharacter).length} following
                your character
              </span>
            </div>

            {/* Lower Library Rug & Floor where active pets walk back and forth */}
            <div className="relative z-10 min-h-[105px] border-t-2 border-[#754E3B] bg-[#3E271C] px-3 pt-3 pb-2 flex items-end">
              <div className="w-full relative h-20">
                {pets.map((pet, idx) => {
                  const pos = petPositions[pet.id] || {
                    xPercent: 12 + ((idx * 22) % 72),
                    direction: 1,
                  };
                  const isSelected = selectedPet?.id === pet.id;
                  return (
                    <button
                      key={`floor-${pet.id}`}
                      type="button"
                      onClick={() => triggerPetInteraction(pet, 'pet')}
                      style={{
                        left: `${pos.xPercent}%`,
                        transition: 'left 620ms linear',
                      }}
                      className={`group absolute bottom-0 -translate-x-1/2 flex flex-col items-center p-1 focus:outline-none ${
                        isSelected ? 'z-20' : 'z-10'
                      }`}
                      title={`Click or tap ${pet.name} (${pet.species}) to pet!`}
                    >
                      <span
                        className={`mb-0.5 px-1.5 py-0.5 font-pixel text-[8px] whitespace-nowrap border ${
                          isSelected
                            ? 'bg-[#FDF8EE] text-[#2A1A12] border-[#1C110A]'
                            : 'bg-[#1C110A]/90 text-[#F4C47C] border-[#754E3B]'
                        }`}
                      >
                        {pet.name}{' '}
                        {pet.isFollowingCharacter
                          ? '· Following'
                          : pet.behaviorState === 'sleeping'
                          ? '· Zzz'
                          : ''}
                      </span>
                      <div
                        style={{
                          transform: `scaleX(${pos.direction})`,
                        }}
                      >
                        <PixelPetSprite
                          speciesId={pet.speciesId}
                          accessory={pet.accessory}
                          colorVariant={pet.colorVariant}
                          behaviorState={pet.behaviorState || 'walking'}
                          size="md"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Your Pixel Character Stage with Following Pets */}
          <div className="lg:col-span-5">
            <PixelCharacterStage
              character={character}
              followingPets={pets.filter((p) => p.isFollowingCharacter)}
              onPetClick={(pet) => triggerPetInteraction(pet, 'pet')}
              worldCustomization={worldCustomization}
              sceneVariant="study-corner"
              defaultPose={character.favoritePose}
              showPortraitCard={false}
            />
          </div>
        </div>
      </section>

      {/* 2. Selected Companion Care, Customization & Sleeping Location Studio */}
      {selectedPet && (
        <section className="pixel-frame bg-[#FDF8EE] p-5 sm:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 5 Cols: Pet Showcase Card & Direct Care Actions (Pet, Feed, Play, Sleep, Follow) */}
            <div className="lg:col-span-5 bg-[#F6EFE0] border-2 border-[#2A1A12] p-5 space-y-4">
              <div className="flex items-start gap-4">
                <div
                  onClick={() => triggerPetInteraction(selectedPet, 'pet')}
                  className="w-28 h-28 shrink-0 bg-[#2A1A12] border-2 border-[#E8A44A] flex items-center justify-center cursor-pointer hover:scale-105 transition-transform shadow-[3px_3px_0px_#1C110A]"
                  title="Tap or click to pet!"
                >
                  <PixelPetSprite
                    speciesId={selectedPet.speciesId}
                    accessory={selectedPet.accessory}
                    colorVariant={selectedPet.colorVariant}
                    behaviorState={selectedPet.behaviorState || 'walking'}
                    size="lg"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[9px] text-[#7A2E38] uppercase">
                      {selectedPet.species}
                    </span>
                    <span className="text-xs font-semibold text-[#D98A2B] flex items-center gap-0.5">
                      <Heart className="w-3.5 h-3.5 fill-[#7A2E38] text-[#7A2E38]" />
                      <span>Happily Loved</span>
                    </span>
                  </div>

                  {isRenamingPet ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        placeholder="Companion Name"
                        className="w-full px-2.5 py-1.5 text-sm font-bold bg-[#FDF8EE] border-2 border-[#2A1A12]"
                      />
                      <input
                        type="text"
                        value={titleDraft}
                        onChange={(e) => setTitleDraft(e.target.value)}
                        placeholder="Companion Title"
                        className="w-full px-2.5 py-1 text-xs bg-[#FDF8EE] border border-[#754E3B]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveRename(selectedPet.id)}
                          className="pixel-button bg-[#23422E] text-[#FDF8EE] px-2.5 py-1 text-xs font-semibold flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" />
                          <span>Save Name</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsRenamingPet(false)}
                          className="px-2 py-1 text-xs text-[#593A2B] underline"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif text-2xl font-bold text-[#2A1A12] truncate">
                          {selectedPet.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => startRenaming(selectedPet)}
                          className="p-1 text-[#754E3B] hover:text-[#2A1A12]"
                          title="Rename companion"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-semibold text-[#23422E]">
                        {selectedPet.title}
                      </p>
                    </>
                  )}

                  <p className="text-xs text-[#593A2B] leading-relaxed">
                    {selectedPet.personality ||
                      getPetSpeciesMeta(selectedPet.speciesId).personality}
                  </p>
                </div>
              </div>

              {/* Current Mood Box */}
              <div className="p-3 bg-[#FDF8EE] border border-[#DCCBA8] text-xs text-[#2A1A12]">
                <span className="font-pixel text-[9px] text-[#7A2E38] block mb-1">
                  CURRENT COMPANION MOOD & ACTIVITY
                </span>
                <p className="italic">“{selectedPet.mood}”</p>
              </div>

              {/* Interactive Care Buttons: Pet, Feed, Play, Sleep/Wake, Follow Character */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => triggerPetInteraction(selectedPet, 'pet')}
                  className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Hand className="w-3.5 h-3.5 text-[#F4C47C]" />
                  <span>Pet {selectedPet.name}</span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerPetInteraction(selectedPet, 'feed')}
                  className="pixel-button bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Cookie className="w-3.5 h-3.5 text-[#F4C47C]" />
                  <span>Feed Treat</span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerPetInteraction(selectedPet, 'play')}
                  className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Gamepad2 className="w-3.5 h-3.5 text-[#F4C47C]" />
                  <span>Play Toy</span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerPetInteraction(selectedPet, 'sleep')}
                  className={`pixel-button py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    selectedPet.behaviorState === 'sleeping'
                      ? 'bg-[#D98A2B] text-[#1C110A]'
                      : 'bg-[#F6EFE0] text-[#2A1A12]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>
                    {selectedPet.behaviorState === 'sleeping'
                      ? 'Wake Up'
                      : 'Nap on Shelf'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => triggerPetInteraction(selectedPet, 'follow')}
                  className={`col-span-2 sm:col-span-2 pixel-button py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    selectedPet.isFollowingCharacter
                      ? 'bg-[#23422E] text-[#F4C47C]'
                      : 'bg-[#F6EFE0] text-[#2A1A12]'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  <span>
                    {selectedPet.isFollowingCharacter
                      ? 'Following Your Character (Active)'
                      : 'Follow My Character'}
                  </span>
                </button>
              </div>
            </div>

            {/* Right 7 Cols: Appearance Customization & Bookshelf Sleeping Location Picker */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h4 className="font-serif text-xl font-bold text-[#2A1A12] flex items-center gap-2">
                  <Palette className="w-4 h-4 text-[#7A2E38]" />
                  <span>
                    Customize {selectedPet.name}’s Appearance & Sleeping Spot
                  </span>
                </h4>
                <p className="text-xs text-[#593A2B]">
                  Dress up your companion and choose which wooden bookshelf or study nook they sleep on.
                </p>
              </div>

              {/* 1. Accessory Wardrobe */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#2A1A12] uppercase tracking-wider">
                  1. Companion Accessory
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PET_ACCESSORIES.map((acc) => {
                    const active =
                      (selectedPet.accessory || 'none') === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() =>
                          onUpdatePet(selectedPet.id, { accessory: acc.id })
                        }
                        className={`p-2.5 text-left border-2 transition-colors ${
                          active
                            ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                            : 'bg-[#F6EFE0] text-[#2A1A12] border-[#DCCBA8] hover:border-[#754E3B]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{acc.label}</div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            active ? 'text-[#EBE0C9]' : 'text-[#754E3B]'
                          }`}
                        >
                          {acc.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Coat / Color Variant Tint */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#2A1A12] uppercase tracking-wider">
                  2. Coat & Palette Variant
                </label>
                <div className="flex flex-wrap gap-2">
                  {PET_COLOR_VARIANTS.map((variant) => {
                    const active =
                      (selectedPet.colorVariant || 'classic') === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() =>
                          onUpdatePet(selectedPet.id, {
                            colorVariant: variant.id,
                          })
                        }
                        className={`px-3 py-2 text-xs font-semibold border-2 flex items-center gap-2 ${
                          active
                            ? 'bg-[#2A1A12] text-[#F4C47C] border-[#E8A44A]'
                            : 'bg-[#F6EFE0] text-[#2A1A12] border-[#DCCBA8]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 border border-[#1C110A] shrink-0"
                          style={{ backgroundColor: variant.swatchHex }}
                        />
                        <span>{variant.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Favorite Bookshelf / Sanctuary Sleeping Location */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#2A1A12] uppercase tracking-wider">
                  3. Bookshelf & Sanctuary Sleeping Location
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PET_SLEEPING_LOCATIONS.map((loc) => {
                    const active =
                      selectedPet.sleepingLocation === loc.id ||
                      selectedPet.favoriteSpot === loc.label;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() =>
                          onUpdatePet(selectedPet.id, {
                            sleepingLocation: loc.id,
                            favoriteSpot: loc.label,
                            mood: `Curled up happily at ${loc.label}`,
                          })
                        }
                        className={`p-3 text-left border-2 transition-colors ${
                          active
                            ? 'bg-[#3E271C] text-[#FDF8EE] border-[#E8A44A]'
                            : 'bg-[#F6EFE0] text-[#2A1A12] border-[#DCCBA8] hover:border-[#754E3B]'
                        }`}
                      >
                        <div className="text-xs font-bold flex items-center justify-between">
                          <span>{loc.label}</span>
                          {active && (
                            <span className="font-pixel text-[8px] text-[#F4C47C]">
                              ACTIVE SPOT
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-[11px] mt-0.5 ${
                            active ? 'text-[#DCCBA8]' : 'text-[#593A2B]'
                          }`}
                        >
                          {loc.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. All Adopted Companions Roster Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#DCCBA8] pb-3">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
              My Adopted Library Companions ({pets.length})
            </h3>
            <p className="text-xs text-[#593A2B]">
              Click any companion card to customize their accessories, bookshelf sleeping location, or play with them
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdoptionCatalog(true)}
            className="pixel-button bg-[#23422E] text-[#FDF8EE] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-[#F4C47C]" />
            <span>Adopt Another Pet</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {pets.map((pet) => {
            const isSelected = selectedPet?.id === pet.id;
            const locMeta = PET_SLEEPING_LOCATIONS.find(
              (l) => l.id === pet.sleepingLocation
            );
            return (
              <article
                key={pet.id}
                onClick={() => setSelectedPetId(pet.id)}
                className={`pixel-frame p-5 cursor-pointer transition-colors flex flex-col justify-between gap-4 ${
                  isSelected
                    ? 'bg-[#F6EFE0] ring-2 ring-[#23422E]'
                    : 'bg-[#FDF8EE] hover:bg-[#F6EFE0]'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerPetInteraction(pet, 'pet');
                    }}
                    className="w-20 h-20 shrink-0 bg-[#2A1A12] border-2 border-[#1C110A] flex items-center justify-center hover:scale-105 transition-transform"
                    title="Tap to pet!"
                  >
                    <PixelPetSprite
                      speciesId={pet.speciesId}
                      accessory={pet.accessory}
                      colorVariant={pet.colorVariant}
                      behaviorState={pet.behaviorState || 'walking'}
                      size="md"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-pixel text-[9px] text-[#7A2E38] uppercase truncate">
                        {pet.species}
                      </span>
                      {pets.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemovePet(pet.id);
                          }}
                          className="text-[#754E3B] hover:text-[#7A2E38] p-0.5"
                          title="Send companion on a cozy vacation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <h4 className="font-serif text-xl font-bold text-[#2A1A12] truncate">
                      {pet.name}
                    </h4>
                    <p className="text-xs font-medium text-[#23422E] truncate">
                      {pet.title}
                    </p>
                    <p className="text-[11px] text-[#593A2B] truncate">
                      Spot: {locMeta?.shortLabel || pet.favoriteSpot}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EBE0C9] flex flex-wrap items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerPetInteraction(pet, 'pet');
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-[#23422E] text-[#FDF8EE] border border-[#1C110A] flex items-center gap-1"
                  >
                    <Hand className="w-3 h-3 text-[#F4C47C]" />
                    <span>Pet</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerPetInteraction(pet, 'feed');
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] flex items-center gap-1"
                  >
                    <Cookie className="w-3 h-3 text-[#F4C47C]" />
                    <span>Feed</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerPetInteraction(pet, 'play');
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-[#3E271C] text-[#FDF8EE] border border-[#1C110A] flex items-center gap-1"
                  >
                    <Gamepad2 className="w-3 h-3 text-[#F4C47C]" />
                    <span>Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerPetInteraction(pet, 'sleep');
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold bg-[#F6EFE0] text-[#2A1A12] border border-[#754E3B] flex items-center gap-1"
                  >
                    <Moon className="w-3 h-3" />
                    <span>
                      {pet.behaviorState === 'sleeping' ? 'Wake' : 'Sleep'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Full 26-Species Pet Adoption Gallery Modal */}
      {showAdoptionCatalog && (
        <div
          className="fixed inset-0 z-50 bg-[#1C110A]/80 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Adopt a Pixel-Art Library Companion"
        >
          <div className="pixel-frame-gold bg-[#FDF8EE] text-[#2A1A12] max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="wood-beam-header text-[#FDF8EE] px-6 py-4 border-b-4 border-[#1C110A] flex items-center justify-between">
              <div>
                <span className="font-pixel text-[10px] text-[#F4C47C] uppercase">
                  SANCTUARY COMPANION ADOPTION REGISTRY
                </span>
                <h3 className="font-serif text-2xl font-bold">
                  Adopt a Pixel-Art Pet Companion
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdoptionCatalog(false)}
                className="pixel-button bg-[#5E2129] text-[#FDF8EE] p-2"
                aria-label="Close adoption catalog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatalogCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-semibold border-2 transition-colors ${
                      catalogCategoryFilter === cat
                        ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                        : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* 26 Species Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredCatalog.map((entry) => {
                  const isChosen = adoptingSpeciesId === entry.speciesId;
                  return (
                    <button
                      key={entry.speciesId}
                      type="button"
                      onClick={() =>
                        handleSelectAdoptionSpecies(entry.speciesId)
                      }
                      className={`p-3 border-2 text-left flex flex-col items-center text-center transition-transform ${
                        isChosen
                          ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A] -translate-y-1 shadow-[3px_3px_0px_#1C110A]'
                          : 'bg-[#F6EFE0] text-[#2A1A12] border-[#DCCBA8] hover:border-[#754E3B]'
                      }`}
                    >
                      <div className="w-16 h-16 bg-[#1C110A] border border-[#754E3B] flex items-center justify-center mb-2">
                        <PixelPetSprite
                          speciesId={entry.speciesId}
                          accessory={
                            isChosen ? adoptAccessory : entry.defaultAccessory
                          }
                          colorVariant={
                            isChosen ? adoptColorVariant : 'classic'
                          }
                          behaviorState="happy"
                          size="md"
                        />
                      </div>
                      <div className="font-serif text-sm font-bold leading-tight">
                        {entry.speciesLabel}
                      </div>
                      <div
                        className={`text-[10px] mt-1 line-clamp-2 ${
                          isChosen ? 'text-[#EBE0C9]' : 'text-[#593A2B]'
                        }`}
                      >
                        {entry.defaultTitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Customization Form for Selected Species */}
              <form
                onSubmit={handleConfirmAdopt}
                className="pixel-frame bg-[#F6EFE0] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row gap-5 items-center">
                  <div className="w-24 h-24 bg-[#1C110A] border-2 border-[#E8A44A] flex items-center justify-center shrink-0">
                    <PixelPetSprite
                      speciesId={adoptingSpeciesId}
                      accessory={adoptAccessory}
                      colorVariant={adoptColorVariant}
                      behaviorState="happy"
                      size="lg"
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                      SELECTED SPECIES:{' '}
                      {getPetSpeciesMeta(adoptingSpeciesId).speciesLabel}
                    </span>
                    <h4 className="font-serif text-xl font-bold text-[#2A1A12]">
                      Personalize Your New Companion
                    </h4>
                    <p className="text-xs text-[#593A2B]">
                      {getPetSpeciesMeta(adoptingSpeciesId).personality}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-[#2A1A12] mb-1">
                      Pet’s Name
                    </label>
                    <input
                      type="text"
                      required
                      value={adoptCustomName}
                      onChange={(e) => setAdoptCustomName(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#FDF8EE] border-2 border-[#2A1A12]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2A1A12] mb-1">
                      Accessory
                    </label>
                    <select
                      value={adoptAccessory}
                      onChange={(e) =>
                        setAdoptAccessory(e.target.value as PetAccessoryId)
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#2A1A12]"
                    >
                      {PET_ACCESSORIES.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2A1A12] mb-1">
                      Coat Palette
                    </label>
                    <select
                      value={adoptColorVariant}
                      onChange={(e) =>
                        setAdoptColorVariant(
                          e.target.value as PetColorVariantId
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#2A1A12]"
                    >
                      {PET_COLOR_VARIANTS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#2A1A12] mb-1">
                      Sleeping Location
                    </label>
                    <select
                      value={adoptSleepingLocation}
                      onChange={(e) =>
                        setAdoptSleepingLocation(
                          e.target.value as PetSleepingLocationId
                        )
                      }
                      className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#2A1A12]"
                    >
                      {PET_SLEEPING_LOCATIONS.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-[#2A1A12] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={adoptFollowCharacter}
                      onChange={(e) =>
                        setAdoptFollowCharacter(e.target.checked)
                      }
                      className="w-4 h-4 accent-[#23422E]"
                    />
                    <span>
                      Have {adoptCustomName || 'this companion'} follow my pixel
                      character around the library
                    </span>
                  </label>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAdoptionCatalog(false)}
                      className="pixel-button bg-[#F6EFE0] text-[#2A1A12] px-4 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-5 py-2.5 text-xs font-semibold flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-[#F4C47C]" />
                      <span>Welcome {adoptCustomName} to My Library</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
