import React, { useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Star,
  Sparkles,
  Heart,
  Flame,
  Coffee,
  ArrowLeft,
  Check,
} from 'lucide-react';
import {
  BookItem,
  BookStatus,
  CompanionPet,
  CustomAchievementItem,
  CustomReadingGoal,
  JournalEntryPreview,
  PersonalQuoteItem,
  ReaderCharacter,
  ReadingAchievement,
  ReadingSession,
  ReadingStatistics,
  SectionId,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { NAVIGATION_SECTIONS } from '../../data/initialReadingData';
import { PixelLibraryRoom } from '../library/PixelLibraryRoom';
import { BookDetailModal } from '../library/BookDetailModal';
import { BookFormModal } from '../library/BookFormModal';
import { ReadingJournalNotebook } from '../journal/ReadingJournalNotebook';
import { ReadingProgressSuite } from '../progress/ReadingProgressSuite';
import { PetSanctuarySuite } from '../pets/PetSanctuarySuite';
import { WorldCustomizationStudio } from '../customize/WorldCustomizationStudio';
import { WishlistSanctuarySuite } from '../collections/WishlistSanctuarySuite';
import { FavoritesShelfSuite } from '../collections/FavoritesShelfSuite';
import { PersonalQuoteCollection } from '../collections/PersonalQuoteCollection';
import { RandomBookPicker } from '../collections/RandomBookPicker';
import { SanctuarySettingsAndBackupVault } from '../settings/SanctuarySettingsAndBackupVault';
import { ReaderProfileMobileHub } from '../profile/ReaderProfileMobileHub';
import {
  LightweightAppSettings,
  LocalRestoreSnapshot,
  ReadingWorldBackupPayload,
  StoredReadingGoals,
} from '../../utils/persistentStorage';

interface SanctuarySectionViewProps {
  sectionId: Exclude<SectionId, 'home'>;
  books: BookItem[];
  journalEntries: JournalEntryPreview[];
  personalQuotes: PersonalQuoteItem[];
  readingSessions: ReadingSession[];
  achievements: ReadingAchievement[];
  customGoals: CustomReadingGoal[];
  customAchievements: CustomAchievementItem[];
  celebrationBookTitle: string | null;
  onDismissCelebration: () => void;
  focusedJournalBookId?: string | null;
  pets: CompanionPet[];
  character: ReaderCharacter;
  stats: ReadingStatistics;
  lanternWarmth: boolean;
  onToggleLantern: () => void;
  onUpdateCharacter: (updates: Partial<ReaderCharacter>) => void;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onUpdateBookProgress: (
    bookId: string,
    newCurrentPage: number,
    newTotalPages?: number,
    newStatus?: BookStatus,
    sessionMinutes?: number,
    sessionNote?: string
  ) => void;
  onLogReadingSession: (
    bookId: string,
    pagesRead: number,
    durationMinutes: number,
    date: string,
    note?: string
  ) => void;
  onUpdateGoals: (yearlyBookGoal: number, yearlyPageGoal: number) => void;
  onAddBook: (newBook: Omit<BookItem, 'id'>) => string;
  onDeleteBook: (bookId: string) => void;
  onAdoptPet: (newPet: Omit<CompanionPet, 'id'>) => string;
  onUpdatePet: (petId: string, updates: Partial<CompanionPet>) => void;
  onRemovePet: (petId: string) => void;
  onAddJournalEntry: (entry: Omit<JournalEntryPreview, 'id'>) => string;
  onUpdateJournalEntry: (
    id: string,
    updates: Partial<JournalEntryPreview>
  ) => void;
  onDeleteJournalEntry: (id: string) => void;
  onAddPersonalQuote: (
    quote: Omit<PersonalQuoteItem, 'id' | 'createdAt'>
  ) => string;
  onUpdatePersonalQuote: (
    id: string,
    updates: Partial<PersonalQuoteItem>
  ) => void;
  onDeletePersonalQuote: (id: string) => void;
  onAddCustomGoal: (
    goal: Omit<CustomReadingGoal, 'id' | 'createdAt'>
  ) => string;
  onUpdateCustomGoal: (
    id: string,
    updates: Partial<CustomReadingGoal>
  ) => void;
  onDeleteCustomGoal: (id: string) => void;
  onAddCustomAchievement: (
    ach: Omit<CustomAchievementItem, 'id' | 'createdAt'>
  ) => string;
  onUpdateCustomAchievement: (
    id: string,
    updates: Partial<CustomAchievementItem>
  ) => void;
  onDeleteCustomAchievement: (id: string) => void;
  onOpenJournalForBook: (bookId: string) => void;
  onIncrementProgress: (bookId: string, pages: number) => void;
  onNavigateHome: () => void;
  onSelectSection?: (section: SectionId) => void;
  worldCustomization: WorldCustomizationConfig;
  onUpdateWorldCustomization: (next: WorldCustomizationConfig) => void;
  yearlyGoals: StoredReadingGoals;
  lightweightSettings: LightweightAppSettings;
  restoreSnapshots: LocalRestoreSnapshot[];
  lastSavedTimestamp: number | null;
  lastExportedTimestamp: number | null;
  onToggleSound: () => void;
  onToggleConfirmBeforeDelete: () => void;
  onExportBackupFile: () => void;
  onCreateRestoreSnapshot: (label: string) => void;
  onApplyImportedOrRestoredBackup: (
    payload: ReadingWorldBackupPayload,
    sourceLabel: string
  ) => void;
  onDeleteRestoreSnapshot: (snapshotId: string, label: string) => void;
  onRestoreStarterLibraryDefaults: () => void;
}

export const SanctuarySectionView: React.FC<SanctuarySectionViewProps> = ({
  sectionId,
  books,
  journalEntries,
  personalQuotes,
  readingSessions,
  achievements,
  customGoals,
  customAchievements,
  celebrationBookTitle,
  onDismissCelebration,
  focusedJournalBookId = null,
  pets,
  character,
  stats,
  lanternWarmth,
  onToggleLantern,
  onUpdateCharacter,
  onUpdateBook,
  onUpdateBookProgress,
  onLogReadingSession,
  onUpdateGoals,
  onAddBook,
  onDeleteBook,
  onAdoptPet,
  onUpdatePet,
  onRemovePet,
  onAddJournalEntry,
  onUpdateJournalEntry,
  onDeleteJournalEntry,
  onAddPersonalQuote,
  onUpdatePersonalQuote,
  onDeletePersonalQuote,
  onAddCustomGoal,
  onUpdateCustomGoal,
  onDeleteCustomGoal,
  onAddCustomAchievement,
  onUpdateCustomAchievement,
  onDeleteCustomAchievement,
  onOpenJournalForBook,
  onIncrementProgress,
  onNavigateHome,
  onSelectSection,
  worldCustomization,
  onUpdateWorldCustomization,
  yearlyGoals,
  lightweightSettings,
  restoreSnapshots,
  lastSavedTimestamp,
  lastExportedTimestamp,
  onToggleSound,
  onToggleConfirmBeforeDelete,
  onExportBackupFile,
  onCreateRestoreSnapshot,
  onApplyImportedOrRestoredBackup,
  onDeleteRestoreSnapshot,
  onRestoreStarterLibraryDefaults,
}) => {
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);
  const [showAddBookModal, setShowAddBookModal] = useState(false);

  const selectedBook = books.find((b) => b.id === selectedBookId) || null;
  const sectionMeta = NAVIGATION_SECTIONS.find((s) => s.id === sectionId)!;

  return (
    <div className="space-y-6">
      {/* Room Header Banner */}
      <header className="pixel-frame bg-[#FDF8EE] p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[#7A2E38]">
            <span className="font-pixel text-[10px] uppercase tracking-wider">
              SANCTUARY ROOM · {sectionMeta.group.toUpperCase()}
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12]">
            {sectionMeta.label}
          </h2>
          <p className="text-sm text-[#593A2B]">{sectionMeta.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          {['library', 'currently-reading', 'wishlist', 'favorites', 'history'].includes(
            sectionId
          ) && (
            <button
              type="button"
              onClick={() => setShowAddBookModal(true)}
              className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#F4C47C]" />
              <span>+ Add Book & Cover</span>
            </button>
          )}
          <button
            onClick={onNavigateHome}
            className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-4 py-2 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Main Study</span>
          </button>
        </div>
      </header>

      {/* Section-Specific Foundation Architecture */}
      {sectionId === 'library' && (
        <div className="space-y-6">
          <PixelLibraryRoom
            books={books}
            journalEntries={journalEntries}
            pets={pets}
            character={character}
            worldCustomization={worldCustomization}
            onUpdateBook={onUpdateBook}
            onAddBook={onAddBook}
            onDeleteBook={onDeleteBook}
            onUpdatePet={onUpdatePet}
            onOpenJournalForBook={onOpenJournalForBook}
            onIncrementProgress={onIncrementProgress}
          />
          <RandomBookPicker
            books={books}
            defaultPool="all"
            onInspectBook={(bId) => setSelectedBookId(bId)}
            onUpdateBook={onUpdateBook}
            onOpenJournalForBook={onOpenJournalForBook}
          />
        </div>
      )}

      {(sectionId === 'currently-reading' ||
        sectionId === 'history' ||
        sectionId === 'goals') && (
        <ReadingProgressSuite
          activeTabMode={sectionId}
          books={books}
          sessions={readingSessions}
          stats={stats}
          achievements={achievements}
          customGoals={customGoals}
          customAchievements={customAchievements}
          character={character}
          pets={pets}
          worldCustomization={worldCustomization}
          celebrationBookTitle={celebrationBookTitle}
          onDismissCelebration={onDismissCelebration}
          onUpdateBookProgress={onUpdateBookProgress}
          onLogReadingSession={onLogReadingSession}
          onUpdateGoals={onUpdateGoals}
          onAddCustomGoal={onAddCustomGoal}
          onUpdateCustomGoal={onUpdateCustomGoal}
          onDeleteCustomGoal={onDeleteCustomGoal}
          onAddCustomAchievement={onAddCustomAchievement}
          onUpdateCustomAchievement={onUpdateCustomAchievement}
          onDeleteCustomAchievement={onDeleteCustomAchievement}
          onInspectBook={(bId) => setSelectedBookId(bId)}
        />
      )}

      {sectionId === 'journal' && (
        <div className="space-y-8">
          <ReadingJournalNotebook
            books={books}
            entries={journalEntries}
            initialBookFilterId={focusedJournalBookId}
            onAddEntry={onAddJournalEntry}
            onUpdateEntry={onUpdateJournalEntry}
            onDeleteEntry={onDeleteJournalEntry}
            onInspectBook={(bId) => setSelectedBookId(bId)}
          />
          <PersonalQuoteCollection
            books={books}
            quotes={personalQuotes}
            journalEntries={journalEntries}
            onAddQuote={onAddPersonalQuote}
            onUpdateQuote={onUpdatePersonalQuote}
            onDeleteQuote={onDeletePersonalQuote}
            onInspectBook={(bId) => setSelectedBookId(bId)}
            defaultBookFilterId={focusedJournalBookId || 'all'}
          />
        </div>
      )}

      {sectionId === 'wishlist' && (
        <WishlistSanctuarySuite
          books={books}
          worldCustomization={worldCustomization}
          onAddBook={onAddBook}
          onUpdateBook={onUpdateBook}
          onDeleteBook={onDeleteBook}
          onInspectBook={(bId) => setSelectedBookId(bId)}
          onOpenFullEditBook={(book) => setEditingBook(book)}
          onOpenAddBookWithCover={() => setShowAddBookModal(true)}
          onOpenJournalForBook={onOpenJournalForBook}
        />
      )}

      {sectionId === 'favorites' && (
        <FavoritesShelfSuite
          books={books}
          quotes={personalQuotes}
          journalEntries={journalEntries}
          worldCustomization={worldCustomization}
          onUpdateBook={onUpdateBook}
          onDeleteBook={onDeleteBook}
          onInspectBook={(bId) => setSelectedBookId(bId)}
          onOpenFullEditBook={(book) => setEditingBook(book)}
          onOpenAddFavoriteBookModal={() => setShowAddBookModal(true)}
          onOpenJournalForBook={onOpenJournalForBook}
          onAddQuote={onAddPersonalQuote}
          onUpdateQuote={onUpdatePersonalQuote}
          onDeleteQuote={onDeletePersonalQuote}
        />
      )}

      {sectionId === 'pets' && (
        <PetSanctuarySuite
          pets={pets}
          character={character}
          worldCustomization={worldCustomization}
          onAdoptPet={onAdoptPet}
          onUpdatePet={onUpdatePet}
          onRemovePet={onRemovePet}
        />
      )}

      {sectionId === 'customize' && (
        <WorldCustomizationStudio
          customization={worldCustomization}
          onUpdateCustomization={onUpdateWorldCustomization}
          character={character}
          onUpdateCharacterPose={(pose) =>
            onUpdateCharacter({ favoritePose: pose })
          }
          onUpdateTea={(tea) => onUpdateCharacter({ currentBeverage: tea })}
          pets={pets}
          onNavigateSection={(target) => onSelectSection?.(target)}
        />
      )}

      {sectionId === 'settings' && (
        <SanctuarySettingsAndBackupVault
          books={books}
          journalEntries={journalEntries}
          personalQuotes={personalQuotes}
          readingSessions={readingSessions}
          pets={pets}
          worldCustomization={worldCustomization}
          customGoals={customGoals}
          customAchievements={customAchievements}
          yearlyGoals={yearlyGoals}
          character={character}
          lightweightSettings={lightweightSettings}
          restoreSnapshots={restoreSnapshots}
          lastSavedTimestamp={lastSavedTimestamp}
          lastExportedTimestamp={lastExportedTimestamp}
          onToggleLantern={onToggleLantern}
          onToggleSound={onToggleSound}
          onToggleConfirmBeforeDelete={onToggleConfirmBeforeDelete}
          onExportBackupFile={onExportBackupFile}
          onCreateRestoreSnapshot={onCreateRestoreSnapshot}
          onApplyImportedOrRestoredBackup={onApplyImportedOrRestoredBackup}
          onDeleteRestoreSnapshot={onDeleteRestoreSnapshot}
          onRestoreStarterLibraryDefaults={onRestoreStarterLibraryDefaults}
        />
      )}

      {sectionId === 'profile' && (
        <ReaderProfileMobileHub
          character={character}
          stats={stats}
          books={books}
          pets={pets}
          worldCustomization={worldCustomization}
          lanternWarmth={lanternWarmth}
          ambientSound={lightweightSettings.ambientSound}
          onToggleLantern={onToggleLantern}
          onToggleSound={onToggleSound}
          onUpdateCharacter={onUpdateCharacter}
          onUpdatePet={onUpdatePet}
          onNavigateSection={(target) => {
            if (target === 'home') {
              onNavigateHome();
            } else {
              onSelectSection?.(target);
            }
          }}
          onOpenAddBookModal={() => setShowAddBookModal(true)}
          onExportBackupFile={onExportBackupFile}
        />
      )}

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

      {(editingBook || showAddBookModal) && (
        <BookFormModal
          initialBook={editingBook || undefined}
          defaultStatus={
            sectionId === 'wishlist'
              ? 'wishlist'
              : sectionId === 'history'
              ? 'completed'
              : 'reading'
          }
          defaultFavorite={sectionId === 'favorites'}
          onClose={() => {
            setEditingBook(null);
            setShowAddBookModal(false);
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
