import React from 'react';
import {
  BookOpen,
  ArrowRight,
  Bookmark,
  Star,
  Flame,
  Feather,
  Trophy,
  CheckCircle2,
  Sparkles,
  Hand,
  Cookie,
} from 'lucide-react';
import {
  BookItem,
  CompanionPet,
  JournalEntryPreview,
  ReaderCharacter,
  ReadingStatistics,
  SectionId,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { PIXEL_ASSETS } from '../../data/initialReadingData';
import { getPetSpeciesMeta } from '../../data/petSpeciesCatalog';
import {
  ENVIRONMENT_THEMES,
  INITIAL_WORLD_CUSTOMIZATION,
  getEnvironmentThemeMeta,
} from '../../data/worldCustomizationCatalog';
import { PixelImage } from '../ui/PixelImage';
import { PixelCharacterStage } from '../character/PixelCharacterStage';
import { PixelPetSprite } from '../pets/PixelPetSprite';
import { BookDetailModal } from '../library/BookDetailModal';
import { BookFormModal } from '../library/BookFormModal';
import { RandomBookPicker } from '../collections/RandomBookPicker';

interface HomeViewProps {
  character: ReaderCharacter;
  stats: ReadingStatistics;
  books: BookItem[];
  journalEntries: JournalEntryPreview[];
  pet: CompanionPet;
  pets?: CompanionPet[];
  onUpdatePet?: (petId: string, updates: Partial<CompanionPet>) => void;
  worldCustomization?: WorldCustomizationConfig;
  onUpdateWorldCustomization?: (next: WorldCustomizationConfig) => void;
  celebrationBookTitle?: string | null;
  onDismissCelebration?: () => void;
  onNavigate: (section: SectionId) => void;
  onOpenJournalForBook: (bookId: string) => void;
  onIncrementProgress: (bookId: string, pages: number) => void;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onAddBook: (newBook: Omit<BookItem, 'id'>) => string;
  onDeleteBook: (bookId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  character,
  stats,
  books,
  journalEntries,
  pet,
  pets = [],
  onUpdatePet,
  worldCustomization = INITIAL_WORLD_CUSTOMIZATION,
  onUpdateWorldCustomization,
  celebrationBookTitle = null,
  onDismissCelebration,
  onNavigate,
  onOpenJournalForBook,
  onIncrementProgress,
  onUpdateBook,
  onAddBook,
  onDeleteBook,
}) => {
  const activeThemeMeta = getEnvironmentThemeMeta(
    worldCustomization.environmentTheme
  );
  const [selectedBookId, setSelectedBookId] = React.useState<string | null>(null);
  const [editingBook, setEditingBook] = React.useState<BookItem | null>(null);
  const [showQuickAddModal, setShowQuickAddModal] = React.useState(false);
  const [activePetIndex, setActivePetIndex] = React.useState<number>(0);
  const [petReactionNotice, setPetReactionNotice] = React.useState<string | null>(
    null
  );

  const allPets = pets.length > 0 ? pets : [pet];
  const featuredPet = allPets[activePetIndex % allPets.length] || pet;

  const selectedBook = books.find((b) => b.id === selectedBookId) || null;
  const currentlyReading = books.filter((b) => b.status === 'reading');
  const recentlyCompleted = books
    .filter((b) => b.status === 'completed')
    .slice(0, 4);

  const goalPercentage = Math.min(
    100,
    Math.round((stats.booksCompletedThisYear / Math.max(1, stats.yearlyBookGoal)) * 100)
  );

  return (
    <div className="space-y-8">
      {/* Book Completion Celebration Banner on Homepage */}
      {celebrationBookTitle && (
        <div className="pixel-frame-gold bg-[#23422E] text-[#FDF8EE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1C110A] border-2 border-[#E8A44A] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#F4C47C] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>BOOK COMPLETED · 100% MILESTONE UNLOCKED</span>
              </div>
              <p className="font-serif text-lg font-bold text-[#FDF8EE] mt-0.5">
                Hooray! You finished reading “{celebrationBookTitle}”!
              </p>
              <p className="text-xs text-[#EBE0C9]">
                Your pixel character is celebrating in the study corner and your reading statistics have updated automatically.
              </p>
            </div>
          </div>
          {onDismissCelebration && (
            <button
              onClick={onDismissCelebration}
              className="pixel-button bg-[#E8A44A] text-[#1C110A] px-3.5 py-2 text-xs font-bold shrink-0 self-start sm:self-center"
            >
              Keep Celebrating
            </button>
          )}
        </div>
      )}

      {/* 1. Hero Library Background & Welcoming Greeting + Pixel Character Sanctuary */}
      <section className="relative overflow-hidden pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE]">
        {/* Full Pixel-Art Library Environment Background */}
        <div className="relative min-h-[380px] lg:min-h-[420px] flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div className="absolute inset-0 z-0">
            <img
              src={PIXEL_ASSETS.libraryRoomBg}
              alt="Cozy pixel-art wooden library interior with glowing lanterns and green armchair"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center pixel-art-crisp opacity-75"
            />
            {/* Measured Warm Candlelight Scrim for 4.5:1+ Text Contrast + Active Theme Lighting Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#1C110A]/95 via-[#2A1A12]/80 to-[#1C110A]/55" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C110A]/90 via-transparent to-[#1C110A]/40" />
            <div
              className="absolute inset-0 pointer-events-none transition-all duration-500"
              style={{ background: activeThemeMeta.roomOverlayStyle }}
            />
          </div>

          {/* Top Sanctuary Kicker & Quick 5-Theme Switcher */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8A44A]/30 pb-3">
            <div className="flex items-center gap-2 text-xs text-[#F4C47C]">
              <Flame className="w-4 h-4 text-[#E8A44A]" />
              <span className="font-pixel tracking-wider uppercase">
                SANCTUARY HEARTH · {activeThemeMeta.name.toUpperCase()}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {ENVIRONMENT_THEMES.map((theme) => {
                const isSelected =
                  worldCustomization.environmentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() =>
                      onUpdateWorldCustomization?.({
                        ...worldCustomization,
                        environmentTheme: theme.id,
                      })
                    }
                    className={`px-2 py-1 text-[10px] font-pixel border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#23422E] text-[#F4C47C] border-[#E8A44A]'
                        : 'bg-[#1C110A]/80 text-[#DCCBA8] border-[#754E3B] hover:border-[#F4C47C]'
                    }`}
                    title={`Switch library theme to ${theme.name}`}
                  >
                    {theme.numberLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Split: Welcoming Greeting (Left) & Pixel Character + Companion Corner (Right) */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end my-auto py-6">
            {/* Welcoming Greeting */}
            <div className="lg:col-span-7 space-y-4">
              <p className="font-pixel text-xs text-[#F4C47C] tracking-wide uppercase">
                WELCOME HOME · {activeThemeMeta.weatherLabel.toUpperCase()}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#FDF8EE] leading-[1.15]">
                {activeThemeMeta.characterReaction}
              </h2>
              <p className="text-sm sm:text-base text-[#EBE0C9] max-w-2xl leading-relaxed">
                Step inside your customized wooden library ({worldCustomization.placedItems.length} furniture & decor items placed). {featuredPet.name} ({featuredPet.species}) {activeThemeMeta.petReaction} Meanwhile,{' '}
                <span className="text-[#F4C47C] font-semibold tabular-nums">
                  {currentlyReading.length} open stories
                </span>{' '}
                rest upon your walnut desk.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => onNavigate('currently-reading')}
                  className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-5 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4 text-[#F4C47C]" />
                  <span>Open Reading Desk</span>
                </button>
                <button
                  onClick={() => onNavigate('customize')}
                  className="pixel-button bg-[#5E2129] hover:bg-[#7A2E38] text-[#FDF8EE] border-[#E8A44A] px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-[#F4C47C]" />
                  <span>Customize My World</span>
                </button>
                <button
                  onClick={() => onNavigate('journal')}
                  className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#F6EFE0] border-[#754E3B] px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Feather className="w-4 h-4 text-[#F4C47C]" />
                  <span>Write in Journal</span>
                </button>
              </div>
            </div>

            {/* Dedicated Space for Personal Pixel Character & Interactive Animations */}
            <div className="lg:col-span-5">
              <PixelCharacterStage
                character={character}
                followingPets={allPets.filter((p) => p.isFollowingCharacter)}
                currentBookTitle={currentlyReading[0]?.title}
                celebrationBookTitle={celebrationBookTitle}
                sceneVariant="study-corner"
                defaultPose={
                  celebrationBookTitle ? 'celebrating' : character.favoritePose
                }
                showPortraitCard={true}
                onCustomizeClick={() => onNavigate('customize')}
                worldCustomization={worldCustomization}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Reading Statistics Ledger Strip (Full-Width 4-Column Row) */}
      <section aria-label="Reading Statistics">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#2A1A12]">
              Sanctuary Reading Ledger
            </h2>
            <p className="text-xs text-[#593A2B]">
              Live reading statistics automatically updated as you turn every page
            </p>
          </div>
          <button
            onClick={() => onNavigate('goals')}
            className="text-xs font-semibold text-[#23422E] hover:text-[#1A3324] flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>View Progress, Calendar & Goals</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Stat 1: Yearly Volumes & Total Completed */}
          <div className="pixel-frame bg-[#FDF8EE] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[#593A2B] mb-2">
              <span className="font-medium">Books Completed</span>
              <span className="font-pixel text-[10px] text-[#23422E]">
                {goalPercentage}% OF GOAL
              </span>
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="font-serif text-3xl font-bold text-[#2A1A12] tabular-nums">
                {stats.totalBooksCompleted}
              </span>
              <span className="text-xs text-[#754E3B] tabular-nums">
                / {stats.yearlyBookGoal} yearly goal
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#EBE0C9] border border-[#3E271C] mt-2 overflow-hidden">
              <div
                className="h-full bg-[#23422E]"
                style={{ width: `${goalPercentage}%` }}
              />
            </div>
          </div>

          {/* Stat 2: Total Pages Read & Monthly Pages */}
          <div className="pixel-frame bg-[#FDF8EE] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[#593A2B] mb-2">
              <span className="font-medium">Total Pages Read</span>
              <span className="font-pixel text-[10px] text-[#7A2E38]">ALL SHELVES</span>
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="font-serif text-3xl font-bold text-[#2A1A12] tabular-nums">
                {stats.totalPagesRead.toLocaleString()}
              </span>
              <span className="text-xs text-[#754E3B]">pages turned</span>
            </div>
            <p className="text-xs text-[#593A2B] mt-2 tabular-nums">
              {stats.pagesReadThisMonth} pages logged in December
            </p>
          </div>

          {/* Stat 3: Lantern Streak */}
          <div className="pixel-frame bg-[#FDF8EE] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[#593A2B] mb-2">
              <span className="font-medium">Lantern Reading Streak</span>
              <span className="font-pixel text-[10px] text-[#D98A2B]">ACTIVE</span>
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="font-serif text-3xl font-bold text-[#2A1A12] tabular-nums">
                {stats.currentStreakDays}
              </span>
              <span className="text-xs text-[#754E3B]">consecutive days</span>
            </div>
            <p className="text-xs text-[#593A2B] mt-2">
              Unbroken daily reading habit beside the hearth
            </p>
          </div>

          {/* Stat 4: Reading Sessions & Sanctuary Hours */}
          <div className="pixel-frame bg-[#FDF8EE] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-[#593A2B] mb-2">
              <span className="font-medium">Reading Sessions</span>
              <span className="font-pixel text-[10px] text-[#23422E]">
                {stats.cozyHoursLogged} HRS
              </span>
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="font-serif text-3xl font-bold text-[#2A1A12] tabular-nums">
                {stats.totalSessionsLogged}
              </span>
              <span className="text-xs text-[#754E3B]">sessions logged</span>
            </div>
            <p className="text-xs text-[#593A2B] mt-2 truncate">
              Top shelf: {stats.favoriteGenre}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Currently Reading Section + Companion Pet Corner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Currently Reading Desk (8 columns on desktop) */}
        <section className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2A1A12]">
                Currently Reading on My Desk
              </h2>
              <p className="text-xs text-[#593A2B]">
                Active volumes with brass bookmarks · Update pages or complete a volume to celebrate
              </p>
            </div>
            <button
              onClick={() => onNavigate('currently-reading')}
              className="text-xs font-semibold text-[#7A2E38] hover:text-[#5E2129] flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Progress Tracker ({currentlyReading.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {currentlyReading.map((book) => {
              const progressPercent = Math.min(
                100,
                Math.round((book.currentPage / Math.max(1, book.totalPages)) * 100)
              );
              return (
                <article
                  key={book.id}
                  className="pixel-frame bg-[#FDF8EE] p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
                >
                  {/* Pixel Art Book Cover (Clickable to open Book Details & Cover Uploader) */}
                  <div
                    onClick={() => setSelectedBookId(book.id)}
                    className="w-24 sm:w-28 shrink-0 border-2 border-[#2A1A12] shadow-[2px_2px_0px_#2A1A12] cursor-pointer hover:-translate-y-1 transition-transform"
                  >
                    <PixelImage
                      src={book.coverImage}
                      alt={book.title}
                      fallbackTitle={book.title}
                      spineColor={book.spineColor}
                      aspectClass="aspect-[3/4]"
                    />
                  </div>

                  {/* Book Metadata & Progress Bar */}
                  <div className="flex-1 min-w-0 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#754E3B]">
                      <span>{book.genre}</span>
                      {book.startedDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Started {book.startedDate}</span>
                        </>
                      )}
                    </div>

                    <h3
                      onClick={() => setSelectedBookId(book.id)}
                      className="font-serif text-lg sm:text-xl font-bold text-[#2A1A12] hover:text-[#7A2E38] cursor-pointer"
                    >
                      {book.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-[#593A2B]">
                      by {book.author}
                    </p>

                    {(book.personalReview || book.notesPreview) && (
                      <p className="text-xs text-[#3E271C] italic bg-[#F6EFE0] p-2.5 border border-[#DCCBA8]">
                        “{book.personalReview || book.notesPreview}”
                      </p>
                    )}

                    {/* Bookmark Progress Bar */}
                    <div className="pt-1 space-y-1.5">
                      <div className="flex items-center justify-between text-xs tabular-nums">
                        <span className="font-medium text-[#2A1A12] flex items-center gap-1.5">
                          <Bookmark className="w-3.5 h-3.5 text-[#7A2E38]" />
                          <span>
                            Page {book.currentPage} of {book.totalPages}
                          </span>
                        </span>
                        <span className="font-pixel text-[10px] text-[#23422E]">
                          {progressPercent}% COMPLETED
                        </span>
                      </div>
                      <div className="w-full h-3 bg-[#EBE0C9] border-2 border-[#3E271C]">
                        <div
                          className="h-full bg-[#23422E] transition-transform duration-150 origin-left"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Quick Log, Complete & Edit Actions */}
                  <div className="sm:self-stretch flex sm:flex-col justify-between items-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#EBE0C9]">
                    <div className="flex sm:flex-col gap-1.5 w-full sm:w-auto">
                      <button
                        onClick={() => onIncrementProgress(book.id, 10)}
                        className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                      >
                        +10 Pages
                      </button>
                      <button
                        onClick={() =>
                          onIncrementProgress(
                            book.id,
                            Math.max(1, book.totalPages - book.currentPage)
                          )
                        }
                        className="pixel-button bg-[#5E2129] hover:bg-[#7A2E38] text-[#FDF8EE] px-3 py-1.5 text-[11px] font-semibold flex items-center justify-center gap-1 whitespace-nowrap shrink-0"
                        title="Mark book 100% completed and trigger character celebration"
                      >
                        <CheckCircle2 className="w-3 h-3 text-[#F4C47C]" />
                        <span>Complete</span>
                      </button>
                    </div>
                    <button
                      onClick={() => setSelectedBookId(book.id)}
                      className="text-xs font-medium text-[#593A2B] hover:text-[#2A1A12] underline whitespace-nowrap shrink-0"
                    >
                      Inspect / Cover
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Sanctuary Companion Nook & Quick World Status (4 columns on desktop) */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2A1A12]">
                Library Companions ({allPets.length})
              </h2>
              <p className="text-xs text-[#593A2B]">
                Tap your pixel companions to pet or feed them
              </p>
            </div>
            <button
              onClick={() => onNavigate('pets')}
              className="text-xs font-semibold text-[#23422E] hover:text-[#1A3324] flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Adopt & Customize</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="pixel-frame bg-[#FDF8EE] p-5 space-y-4">
            {/* Switch between adopted pets if multiple */}
            {allPets.length > 1 && (
              <div className="flex flex-wrap gap-1.5 pb-1 border-b border-[#EBE0C9]">
                {allPets.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActivePetIndex(idx);
                      setPetReactionNotice(null);
                    }}
                    className={`px-2 py-1 text-[11px] font-semibold border transition-colors ${
                      featuredPet.id === p.id
                        ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                        : 'bg-[#F6EFE0] text-[#2A1A12] border-[#DCCBA8]'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}

            {/* Interactive Pixel-Art Pet Stage */}
            <div
              onClick={() => {
                const meta = getPetSpeciesMeta(featuredPet.speciesId);
                const msg = `${featuredPet.name}: ${meta.petReaction}`;
                setPetReactionNotice(msg);
                onUpdatePet?.(featuredPet.id, {
                  behaviorState: 'happy',
                  mood: msg,
                });
              }}
              className="border-2 border-[#3E271C] bg-[#1C110A] p-4 flex flex-col items-center justify-center cursor-pointer group relative overflow-hidden min-h-[150px]"
              title={`Tap ${featuredPet.name} to pet!`}
            >
              <PixelPetSprite
                speciesId={featuredPet.speciesId}
                accessory={featuredPet.accessory}
                colorVariant={featuredPet.colorVariant}
                behaviorState={featuredPet.behaviorState || 'walking'}
                size="xl"
              />
              <span className="font-pixel text-[9px] text-[#F4C47C] mt-2">
                TAP {featuredPet.name.toUpperCase()} TO INTERACT
              </span>
            </div>

            {petReactionNotice && (
              <div className="p-2.5 bg-[#23422E] text-[#FDF8EE] border border-[#E8A44A] text-xs font-medium">
                {petReactionNotice}
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                  {featuredPet.species}
                </span>
                <span className="text-xs text-[#593A2B] tabular-nums">
                  Affection: ♥♥♥♥♥
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                {featuredPet.name}
              </h3>
              <p className="text-xs font-medium text-[#23422E]">
                {featuredPet.title}
              </p>
              <p className="text-xs text-[#593A2B] leading-relaxed">
                {featuredPet.mood}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const meta = getPetSpeciesMeta(featuredPet.speciesId);
                  const msg = `${featuredPet.name}: ${meta.petReaction}`;
                  setPetReactionNotice(msg);
                  onUpdatePet?.(featuredPet.id, {
                    behaviorState: 'happy',
                    mood: msg,
                  });
                }}
                className="pixel-button bg-[#23422E] text-[#FDF8EE] py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Hand className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>Pet</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const meta = getPetSpeciesMeta(featuredPet.speciesId);
                  const msg = `Fed ${featuredPet.name} a ${meta.favoriteTreat}! ${meta.feedReaction}`;
                  setPetReactionNotice(msg);
                  onUpdatePet?.(featuredPet.id, {
                    behaviorState: 'eating',
                    mood: msg,
                  });
                }}
                className="pixel-button bg-[#7A2E38] text-[#FDF8EE] py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Cookie className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>Feed Treat</span>
              </button>
            </div>

            <div className="pt-2 border-t border-[#EBE0C9] flex items-center justify-between gap-2">
              <button
                onClick={() => onNavigate('pets')}
                className="pixel-button flex-1 bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] py-2 px-3 text-xs font-semibold text-center whitespace-nowrap"
              >
                Pet Sanctuary (26 Species)
              </button>
              <button
                onClick={() => setShowQuickAddModal(true)}
                className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] py-2 px-3 text-xs font-semibold whitespace-nowrap"
              >
                + Add Book
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* 4. Recently Completed Books Wooden Shelf */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#2A1A12]">
              Recently Completed Volumes
            </h2>
            <p className="text-xs text-[#593A2B]">
              Finished stories resting on the walnut trophy shelf
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#7A2E38] hover:text-[#5E2129] flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Full Reading History</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bookshelf Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recentlyCompleted.map((book) => (
            <article
              key={book.id}
              onClick={() => setSelectedBookId(book.id)}
              className="pixel-frame bg-[#FDF8EE] p-4 flex flex-col justify-between cursor-pointer hover:bg-[#F6EFE0] transition-colors group"
            >
              <div>
                <div className="w-full mb-3.5 border-2 border-[#2A1A12] shadow-[2px_2px_0px_#2A1A12] overflow-hidden">
                  <PixelImage
                    src={book.coverImage}
                    alt={book.title}
                    fallbackTitle={book.title}
                    spineColor={book.spineColor}
                    aspectClass="aspect-[3/4]"
                  />
                </div>

                {/* Unboxed Metadata Line */}
                <div className="flex items-center gap-1.5 text-xs text-[#754E3B] mb-1">
                  <span>{book.genre}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{book.totalPages} pp</span>
                </div>

                <h3 className="font-serif text-base font-bold text-[#2A1A12] group-hover:text-[#7A2E38] transition-colors line-clamp-2">
                  {book.title}
                </h3>
                <p className="text-xs text-[#593A2B] mt-0.5">{book.author}</p>
              </div>

              <div className="pt-3 mt-3 border-t border-[#EBE0C9] flex items-center justify-between text-xs text-[#593A2B]">
                <span className="tabular-nums">
                  Finished {book.completedDate || 'Recently'}
                </span>
                {book.rating && (
                  <span className="flex items-center gap-0.5 text-[#D98A2B] font-semibold tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#D98A2B]" />
                    <span>{book.rating}.0</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Decorative Mahogany Wooden Shelf Plank */}
        <div className="h-3.5 bg-[#3E271C] border-2 border-[#1C110A] shadow-[0_4px_0_#2A1A12]" />
      </section>

      {/* 5. Random Book Picker on Homepage */}
      <RandomBookPicker
        books={books}
        defaultPool="all"
        onInspectBook={(bookId) => setSelectedBookId(bookId)}
        onUpdateBook={onUpdateBook}
        onOpenJournalForBook={onOpenJournalForBook}
      />

      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          journalEntries={journalEntries}
          onClose={() => setSelectedBookId(null)}
          onUpdateBook={onUpdateBook}
          onDeleteBook={onDeleteBook}
          onOpenFullEdit={(b) => {
            setSelectedBookId(null);
            setEditingBook(b);
          }}
          onOpenJournalForBook={onOpenJournalForBook}
          onIncrementProgress={onIncrementProgress}
        />
      )}

      {(editingBook || showQuickAddModal) && (
        <BookFormModal
          initialBook={editingBook || undefined}
          onClose={() => {
            setEditingBook(null);
            setShowQuickAddModal(false);
          }}
          onSave={(bookData, existingId) => {
            if (existingId) {
              onUpdateBook(existingId, bookData);
            } else {
              onAddBook(bookData);
            }
          }}
        />
      )}
    </div>
  );
};
