import React, { useState } from 'react';
import {
  User,
  BookOpen,
  Heart,
  Sparkles,
  Target,
  History,
  Palette,
  Settings,
  Feather,
  Cat,
  Flame,
  Volume2,
  VolumeX,
  Download,
  Camera,
  Check,
  Edit3,
  Coffee,
  Hand,
  Cookie,
} from 'lucide-react';
import {
  BookItem,
  CharacterPose,
  CompanionPet,
  ReaderCharacter,
  ReadingStatistics,
  SectionId,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { getEnvironmentThemeMeta } from '../../data/worldCustomizationCatalog';
import { getPetSpeciesMeta } from '../../data/petSpeciesCatalog';
import { PixelCharacterStage } from '../character/PixelCharacterStage';
import { PixelPetSprite } from '../pets/PixelPetSprite';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

interface ReaderProfileMobileHubProps {
  character: ReaderCharacter;
  stats: ReadingStatistics;
  books: BookItem[];
  pets: CompanionPet[];
  worldCustomization: WorldCustomizationConfig;
  lanternWarmth: boolean;
  ambientSound: boolean;
  onToggleLantern: () => void;
  onToggleSound: () => void;
  onUpdateCharacter: (updates: Partial<ReaderCharacter>) => void;
  onUpdatePet: (petId: string, updates: Partial<CompanionPet>) => void;
  onNavigateSection: (section: SectionId) => void;
  onOpenAddBookModal: () => void;
  onExportBackupFile: () => void;
}

const POSE_OPTIONS: { id: CharacterPose; label: string }[] = [
  { id: 'reading', label: 'Sitting & Reading' },
  { id: 'idle', label: 'Cozy Idle' },
  { id: 'waving', label: 'Friendly Wave' },
  { id: 'walking', label: 'Strolling Study' },
];

const BEVERAGE_OPTIONS = [
  'Roasted Hojicha & Honey',
  'Warm Matcha Latte',
  'Cinnamon Apple Cider',
  'Earl Grey with Lavender',
  'Hot Dark Cocoa',
];

export const ReaderProfileMobileHub: React.FC<ReaderProfileMobileHubProps> = ({
  character,
  stats,
  books,
  pets,
  worldCustomization,
  lanternWarmth,
  ambientSound,
  onToggleLantern,
  onToggleSound,
  onUpdateCharacter,
  onUpdatePet,
  onNavigateSection,
  onOpenAddBookModal,
  onExportBackupFile,
}) => {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(character.name);
  const [titleDraft, setTitleDraft] = useState(character.title);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [petTouchToast, setPetTouchToast] = useState<string | null>(null);

  const activeTheme = getEnvironmentThemeMeta(
    worldCustomization.environmentTheme
  );
  const readingCount = books.filter((b) => b.status === 'reading').length;
  const completedCount = books.filter((b) => b.status === 'completed').length;
  const wishlistCount = books.filter((b) => b.status === 'wishlist').length;
  const favoritesCount = books.filter((b) => b.isFavorite).length;

  const handleSaveIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCharacter({
      name: nameDraft.trim() || character.name,
      title: titleDraft.trim() || character.title,
    });
    setIsEditingProfile(false);
    setSavedToast('Updated your reader profile card!');
    window.setTimeout(() => setSavedToast(null), 2400);
  };

  return (
    <div className="space-y-6">
      {/* 1. Android & Mobile PWA Home Screen Installation Card */}
      <PWAInstallButton variant="card" />

      {/* 2. Reader Profile & Touch-Interactive Pixel Character Stage */}
      <section className="pixel-frame bg-[#FDF8EE] p-4 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#DCCBA8] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-[#23422E] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div>
              <span className="font-pixel text-[10px] text-[#7A2E38] uppercase tracking-wider block">
                PERSONAL PIXEL CHARACTER · LEVEL {character.level}
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2A1A12]">
                {character.name}
              </h3>
              <p className="text-xs font-medium text-[#593A2B]">
                {character.title} · Sipping {character.currentBeverage}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setNameDraft(character.name);
              setTitleDraft(character.title);
              setIsEditingProfile((prev) => !prev);
            }}
            className="pixel-button min-h-[44px] bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#F4C47C]" />
            <span>{isEditingProfile ? 'Close Editor' : 'Edit Profile'}</span>
          </button>
        </div>

        {savedToast && (
          <div className="p-3 bg-[#23422E] text-[#FDF8EE] border-2 border-[#E8A44A] text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-[#F4C47C] shrink-0" />
            <span>{savedToast}</span>
          </div>
        )}

        {isEditingProfile && (
          <form
            onSubmit={handleSaveIdentity}
            className="p-4 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-pixel text-[10px] text-[#593A2B] uppercase mb-1">
                  Reader Name
                </label>
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-[#FDF8EE] border-2 border-[#3E271C] text-sm text-[#2A1A12]"
                />
              </div>
              <div>
                <label className="block font-pixel text-[10px] text-[#593A2B] uppercase mb-1">
                  Sanctuary Title
                </label>
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 bg-[#FDF8EE] border-2 border-[#3E271C] text-sm text-[#2A1A12]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-pixel text-[10px] text-[#593A2B] uppercase">
                Default Character Pose
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {POSE_OPTIONS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onUpdateCharacter({ favoritePose: p.id })}
                    className={`min-h-[44px] px-3 py-2 text-xs font-semibold border-2 ${
                      character.favoritePose === p.id
                        ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#FDF8EE] text-[#2A1A12] border-[#754E3B]'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-pixel text-[10px] text-[#593A2B] uppercase flex items-center gap-1.5">
                <Coffee className="w-3.5 h-3.5 text-[#7A2E38]" />
                <span>Reading Desk Beverage</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {BEVERAGE_OPTIONS.map((bev) => (
                  <button
                    key={bev}
                    type="button"
                    onClick={() => onUpdateCharacter({ currentBeverage: bev })}
                    className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold border-2 ${
                      character.currentBeverage === bev
                        ? 'bg-[#7A2E38] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#FDF8EE] text-[#2A1A12] border-[#DCCBA8]'
                    }`}
                  >
                    {bev}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="pixel-button min-h-[44px] bg-[#23422E] text-[#FDF8EE] px-5 py-2 text-xs font-bold"
              >
                Save Reader Profile
              </button>
            </div>
          </form>
        )}

        {/* Interactive Touch Character Stage & Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <PixelCharacterStage
              character={character}
              followingPets={pets.filter((p) => p.isFollowingCharacter)}
              currentBookTitle={
                books.find((b) => b.status === 'reading')?.title
              }
              sceneVariant="study-corner"
              defaultPose={character.favoritePose}
              showPortraitCard={true}
              onCustomizeClick={() => onNavigateSection('customize')}
              worldCustomization={worldCustomization}
            />
          </div>

          {/* Mobile-Friendly Reader Stats & Quick Actions */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C]">
                <span className="font-pixel text-[9px] text-[#7A2E38] uppercase block">
                  COMPLETED
                </span>
                <p className="font-serif text-2xl font-bold text-[#2A1A12] tabular-nums mt-0.5">
                  {stats.totalBooksCompleted}{' '}
                  <span className="text-xs font-normal text-[#593A2B]">
                    / {stats.yearlyBookGoal} books
                  </span>
                </p>
              </div>
              <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C]">
                <span className="font-pixel text-[9px] text-[#23422E] uppercase block">
                  PAGES READ
                </span>
                <p className="font-serif text-2xl font-bold text-[#2A1A12] tabular-nums mt-0.5">
                  {stats.totalPagesRead.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-[#593A2B]">pp</span>
                </p>
              </div>
              <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C]">
                <span className="font-pixel text-[9px] text-[#D98A2B] uppercase block">
                  READING STREAK
                </span>
                <p className="font-serif text-2xl font-bold text-[#2A1A12] tabular-nums mt-0.5">
                  {stats.currentStreakDays}{' '}
                  <span className="text-xs font-normal text-[#593A2B]">
                    days
                  </span>
                </p>
              </div>
              <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C]">
                <span className="font-pixel text-[9px] text-[#23422E] uppercase block">
                  ACTIVE THEME
                </span>
                <p className="font-serif text-sm font-bold text-[#2A1A12] mt-1 truncate">
                  {activeTheme.name}
                </p>
              </div>
            </div>

            {/* Quick Mobile Touch Actions: Upload Cover from Gallery, Write Note, Export Backup */}
            <div className="p-4 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-2.5">
              <span className="font-pixel text-[10px] text-[#2A1A12] uppercase block">
                QUICK SMARTPHONE ACTIONS
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAddBookModal}
                  className="pixel-button min-h-[48px] bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-3.5 py-2.5 text-xs font-bold flex items-center justify-center gap-2 touch-manipulation"
                >
                  <Camera className="w-4 h-4 text-[#F4C47C] shrink-0" />
                  <span>+ Add Book &amp; Gallery Cover</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateSection('journal')}
                  className="pixel-button min-h-[48px] bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] px-3.5 py-2.5 text-xs font-bold flex items-center justify-center gap-2 touch-manipulation"
                >
                  <Feather className="w-4 h-4 text-[#F4C47C] shrink-0" />
                  <span>Quick Journal Note</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={onToggleLantern}
                  className="pixel-button min-h-[44px] bg-[#FDF8EE] text-[#2A1A12] px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 touch-manipulation"
                >
                  <Flame className="w-4 h-4 text-[#D98A2B] shrink-0" />
                  <span>{lanternWarmth ? 'Lantern: ON' : 'Lantern: OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="pixel-button min-h-[44px] bg-[#FDF8EE] text-[#2A1A12] px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 touch-manipulation"
                >
                  {ambientSound ? (
                    <Volume2 className="w-4 h-4 text-[#23422E] shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-[#593A2B] shrink-0" />
                  )}
                  <span>{ambientSound ? 'Chimes: ON' : 'Chimes: OFF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Touch-Friendly All Sanctuary Rooms Directory (Easy Smartphone Navigation to All 11 Rooms) */}
      <section className="pixel-frame bg-[#FDF8EE] p-4 sm:p-6 space-y-4">
        <div className="border-b-2 border-[#DCCBA8] pb-3 flex items-center justify-between">
          <div>
            <span className="font-pixel text-[10px] text-[#7A2E38] uppercase tracking-wider block">
              MOBILE SANCTUARY DIRECTORY · ALL ROOMS
            </span>
            <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
              Explore Every Room in Your Reading World
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onNavigateSection('currently-reading')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#23422E] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Currently Reading ({readingCount})
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                Update page progress &amp; log sessions
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('wishlist')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#7A2E38] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Wishlist ({wishlistCount})
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                Books you want to read next
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('favorites')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#5E2129] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <Heart className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Favorites Shelf ({favoritesCount})
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                Top mahogany keepsakes &amp; quotes
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('goals')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#23422E] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <Target className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Reading Goals &amp; Badges
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                Yearly targets, quests &amp; achievements
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('history')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#3E271C] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <History className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Reading History ({completedCount})
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                Completed books &amp; reading calendar
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('customize')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#7A2E38] border-2 border-[#1C110A] flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Customize My World
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                Furniture, plants, lamps &amp; 5 themes
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateSection('settings')}
            className="pixel-button min-h-[64px] bg-[#F6EFE0] hover:bg-[#EBE0C9] p-3.5 text-left flex items-center gap-3 touch-manipulation sm:col-span-2 lg:col-span-2"
          >
            <div className="w-10 h-10 bg-[#2A1A12] border-2 border-[#E8A44A] flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                Settings, Local Data Vault &amp; Backup / Restore
              </strong>
              <span className="text-xs text-[#593A2B] block truncate">
                IndexedDB &amp; localStorage inspector, Export Backup, Import Backup &amp; Restore Points
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={onExportBackupFile}
            className="pixel-button min-h-[64px] bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] p-3.5 text-left flex items-center gap-3 touch-manipulation"
          >
            <div className="w-10 h-10 bg-[#1C110A] border-2 border-[#E8A44A] flex items-center justify-center shrink-0">
              <Download className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="min-w-0">
              <strong className="font-serif text-sm font-bold text-[#FDF8EE] block truncate">
                Quick Export Backup (.JSON)
              </strong>
              <span className="text-xs text-[#EBE0C9] block truncate">
                Save all books &amp; uploaded covers
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* 4. Touch-Interactive Pixel Pet Companions Strip */}
      <section className="pixel-frame bg-[#FDF8EE] p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
          <div>
            <span className="font-pixel text-[10px] text-[#23422E] uppercase block">
              TAP TO PET OR FEED · COMPANION SANCTUARY
            </span>
            <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
              Your Adopted Pixel Pets ({pets.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('pets')}
            className="pixel-button min-h-[42px] bg-[#23422E] text-[#FDF8EE] px-3.5 py-2 text-xs font-bold flex items-center gap-1.5"
          >
            <Cat className="w-3.5 h-3.5 text-[#F4C47C]" />
            <span>Open Pet Room</span>
          </button>
        </div>

        {petTouchToast && (
          <div className="p-3 bg-[#23422E] text-[#FDF8EE] border-2 border-[#E8A44A] text-xs font-semibold">
            {petTouchToast}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {pets.map((p) => {
            const meta = getPetSpeciesMeta(p.speciesId);
            return (
              <div
                key={p.id}
                className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-center justify-between gap-3"
              >
                <div
                  onClick={() => {
                    const msg = `${p.name}: ${meta.petReaction}`;
                    setPetTouchToast(msg);
                    onUpdatePet(p.id, { behaviorState: 'happy', mood: msg });
                  }}
                  className="flex items-center gap-3 min-w-0 cursor-pointer touch-manipulation"
                >
                  <div className="w-14 h-14 bg-[#1C110A] border-2 border-[#3E271C] flex items-center justify-center shrink-0">
                    <PixelPetSprite
                      speciesId={p.speciesId}
                      accessory={p.accessory}
                      colorVariant={p.colorVariant}
                      behaviorState={p.behaviorState || 'following'}
                      size="md"
                    />
                  </div>
                  <div className="min-w-0">
                    <strong className="font-serif text-sm font-bold text-[#2A1A12] block truncate">
                      {p.name}
                    </strong>
                    <span className="text-[11px] text-[#7A2E38] block truncate">
                      {p.species}
                    </span>
                    <span className="text-[11px] text-[#593A2B] block truncate">
                      Tap to pet!
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const msg = `${p.name}: ${meta.petReaction}`;
                      setPetTouchToast(msg);
                      onUpdatePet(p.id, { behaviorState: 'happy', mood: msg });
                    }}
                    className="pixel-button min-h-[38px] bg-[#23422E] text-[#FDF8EE] px-2.5 py-1 text-[11px] font-bold flex items-center justify-center gap-1 touch-manipulation"
                  >
                    <Hand className="w-3 h-3 text-[#F4C47C]" />
                    <span>Pet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const msg = `Fed ${p.name} a ${meta.favoriteTreat}! ${meta.feedReaction}`;
                      setPetTouchToast(msg);
                      onUpdatePet(p.id, { behaviorState: 'eating', mood: msg });
                    }}
                    className="pixel-button min-h-[38px] bg-[#7A2E38] text-[#FDF8EE] px-2.5 py-1 text-[11px] font-bold flex items-center justify-center gap-1 touch-manipulation"
                  >
                    <Cookie className="w-3 h-3 text-[#F4C47C]" />
                    <span>Feed</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
