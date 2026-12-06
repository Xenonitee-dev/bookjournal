import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Heart,
  Star,
  Plus,
  Footprints,
  Eye,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  X,
} from 'lucide-react';
import {
  BookItem,
  BookSpineColor,
  BookStatus,
  CharacterPose,
  CompanionPet,
  JournalEntryPreview,
  ReaderCharacter,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import {
  getPetSpeciesMeta,
  PET_SLEEPING_LOCATIONS,
} from '../../data/petSpeciesCatalog';
import {
  BOOKSHELF_TIMBER_STYLES,
  INITIAL_WORLD_CUSTOMIZATION,
  getEnvironmentThemeMeta,
} from '../../data/worldCustomizationCatalog';
import { PixelBookshelfDecorStrip } from '../customize/PixelPropSprite';
import { PixelImage } from '../ui/PixelImage';
import { PixelCharacterStage } from '../character/PixelCharacterStage';
import { PixelPetSprite } from '../pets/PixelPetSprite';
import { BookDetailModal } from './BookDetailModal';
import { BookFormModal } from './BookFormModal';

interface PixelLibraryRoomProps {
  books: BookItem[];
  journalEntries?: JournalEntryPreview[];
  pets?: CompanionPet[];
  character: ReaderCharacter;
  worldCustomization?: WorldCustomizationConfig;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onAddBook: (newBook: Omit<BookItem, 'id'>) => string;
  onDeleteBook: (bookId: string) => void;
  onUpdatePet?: (petId: string, updates: Partial<CompanionPet>) => void;
  onOpenJournalForBook?: (bookId: string) => void;
  onIncrementProgress: (bookId: string, pages: number) => void;
}

type ShelfCategoryKey =
  | 'all'
  | 'reading'
  | 'completed'
  | 'wishlist'
  | 'on-hold'
  | 'favorites';

type SortOptionKey =
  | 'recent'
  | 'title-asc'
  | 'author-asc'
  | 'rating-desc'
  | 'progress-desc'
  | 'pages-desc';

interface ShelfDefinition {
  id: Exclude<ShelfCategoryKey, 'all'>;
  title: string;
  subtitle: string;
  plaqueLabel: string;
  badgeColor: string;
  characterComment: string;
}

const LIBRARY_SHELVES: ShelfDefinition[] = [
  {
    id: 'reading',
    title: '1. Currently Reading',
    subtitle: 'Active volumes with brass bookmarks resting at eye level',
    plaqueLabel: 'SHELF I · CURRENTLY READING',
    badgeColor: 'bg-[#23422E] text-[#F4C47C]',
    characterComment:
      'These are our active stories! Ready to read another chapter tonight?',
  },
  {
    id: 'completed',
    title: '2. Completed',
    subtitle: 'Finished adventures archived in oak & walnut timber',
    plaqueLabel: 'SHELF II · COMPLETED VOLUMES',
    badgeColor: 'bg-[#3E271C] text-[#F4C47C]',
    characterComment:
      'Every spine on this shelf holds a memory we finished together!',
  },
  {
    id: 'wishlist',
    title: '3. Want to Read',
    subtitle:
      'Future stories and anticipated editions waiting for a rainy evening',
    plaqueLabel: 'SHELF III · WANT TO READ',
    badgeColor: 'bg-[#7A2E38] text-[#FDF8EE]',
    characterComment:
      'So many promising titles here—which one should we start next?',
  },
  {
    id: 'on-hold',
    title: '4. On Hold',
    subtitle:
      'Paused journeys keeping their bookmarks safe until we return',
    plaqueLabel: 'SHELF IV · ON HOLD',
    badgeColor: 'bg-[#4A253B] text-[#F4C47C]',
    characterComment:
      'Resting quietly until the right mood strikes to pick them back up.',
  },
  {
    id: 'favorites',
    title: '5. Favorites',
    subtitle:
      'Beloved five-star keepsakes displayed on the honored mahogany rack',
    plaqueLabel: 'SHELF V · BELOVED FAVORITES',
    badgeColor: 'bg-[#754E3B] text-[#FDF8EE]',
    characterComment:
      'My absolute favorite shelf in the entire library sanctuary!',
  },
];

const SPINE_STYLES: Record<
  BookSpineColor,
  { bg: string; border: string; band: string; text: string }
> = {
  forest: {
    bg: 'bg-[#23422E]',
    border: 'border-[#14291B]',
    band: 'bg-[#E8A44A]',
    text: 'text-[#FDF8EE]',
  },
  burgundy: {
    bg: 'bg-[#5E2129]',
    border: 'border-[#3A1217]',
    band: 'bg-[#F4C47C]',
    text: 'text-[#FDF8EE]',
  },
  chocolate: {
    bg: 'bg-[#3E271C]',
    border: 'border-[#22140D]',
    band: 'bg-[#D98A2B]',
    text: 'text-[#F6EFE0]',
  },
  gold: {
    bg: 'bg-[#754E3B]',
    border: 'border-[#462D21]',
    band: 'bg-[#F4C47C]',
    text: 'text-[#FDF8EE]',
  },
  navy: {
    bg: 'bg-[#1E2D3D]',
    border: 'border-[#101923]',
    band: 'bg-[#E8A44A]',
    text: 'text-[#FDF8EE]',
  },
  plum: {
    bg: 'bg-[#4A253B]',
    border: 'border-[#2A1321]',
    band: 'bg-[#F4C47C]',
    text: 'text-[#FDF8EE]',
  },
  terracotta: {
    bg: 'bg-[#7C3A27]',
    border: 'border-[#4B2115]',
    band: 'bg-[#F4C47C]',
    text: 'text-[#FDF8EE]',
  },
  sage: {
    bg: 'bg-[#35523E]',
    border: 'border-[#1E3124]',
    band: 'bg-[#EBE0C9]',
    text: 'text-[#FDF8EE]',
  },
};

export const PixelLibraryRoom: React.FC<PixelLibraryRoomProps> = ({
  books,
  journalEntries = [],
  pets = [],
  character,
  worldCustomization = INITIAL_WORLD_CUSTOMIZATION,
  onUpdateBook,
  onAddBook,
  onDeleteBook,
  onUpdatePet,
  onOpenJournalForBook,
  onIncrementProgress,
}) => {
  const activeTimber =
    BOOKSHELF_TIMBER_STYLES.find(
      (t) => t.id === worldCustomization.bookshelfTimber
    ) || BOOKSHELF_TIMBER_STYLES[0];
  const activeTheme = getEnvironmentThemeMeta(
    worldCustomization.environmentTheme
  );
  const activeDecor = worldCustomization.bookshelfDecorations || [];

  const [activeShelfFilter, setActiveShelfFilter] =
    useState<ShelfCategoryKey>('all');
  const [shelfDisplayMode, setShelfDisplayMode] = useState<
    'mixed' | 'spines' | 'covers'
  >('mixed');
  const [shelfPetNotice, setShelfPetNotice] = useState<string | null>(null);

  // Search, Filter & Sort State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [minRatingFilter, setMinRatingFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOptionKey>('recent');

  // Book Selection, Editing & Placement Animation State
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);
  const [editingBook, setEditingBook] = useState<BookItem | null>(null);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [addModalDefaultStatus, setAddModalDefaultStatus] =
    useState<BookStatus>('reading');
  const [addModalDefaultFavorite, setAddModalDefaultFavorite] =
    useState<boolean>(false);

  const [hoveredBook, setHoveredBook] = useState<BookItem | null>(null);
  const [recentlyPlacedBookId, setRecentlyPlacedBookId] = useState<
    string | null
  >(null);
  const [characterPose, setCharacterPose] = useState<CharacterPose>('walking');
  const [characterShelfTitle, setCharacterShelfTitle] = useState<string>(
    'The Botanist of Glass Hollow'
  );

  const selectedBook = books.find((b) => b.id === selectedBookId) || null;

  // All unique genres in the user's library for the genre filter dropdown
  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      if (b.genre) set.add(b.genre);
    });
    return Array.from(set).sort();
  }, [books]);

  // Apply Search, Genre Filter, Rating Filter, and Sorting
  const filteredAndSortedBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books
      .filter((book) => {
        if (q) {
          const matchesTitle = book.title.toLowerCase().includes(q);
          const matchesAuthor = book.author.toLowerCase().includes(q);
          const matchesGenre = book.genre.toLowerCase().includes(q);
          const matchesReview = (
            book.personalReview ||
            book.notesPreview ||
            ''
          )
            .toLowerCase()
            .includes(q);
          if (
            !matchesTitle &&
            !matchesAuthor &&
            !matchesGenre &&
            !matchesReview
          ) {
            return false;
          }
        }
        if (selectedGenre !== 'all' && book.genre !== selectedGenre) {
          return false;
        }
        if (minRatingFilter > 0 && (book.rating || 0) < minRatingFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'title-asc':
            return a.title.localeCompare(b.title);
          case 'author-asc':
            return a.author.localeCompare(b.author);
          case 'rating-desc':
            return (b.rating || 0) - (a.rating || 0);
          case 'progress-desc': {
            const pctA = a.currentPage / Math.max(1, a.totalPages);
            const pctB = b.currentPage / Math.max(1, b.totalPages);
            return pctB - pctA;
          }
          case 'pages-desc':
            return b.totalPages - a.totalPages;
          case 'recent':
          default:
            return (b.createdAt || 0) - (a.createdAt || 0);
        }
      });
  }, [books, searchQuery, selectedGenre, minRatingFilter, sortBy]);

  const triggerPlacementAnimation = (bookId: string) => {
    setRecentlyPlacedBookId(bookId);
    window.setTimeout(() => {
      setRecentlyPlacedBookId((prev) => (prev === bookId ? null : prev));
    }, 1000);
  };

  const handleUpdateBookWithAnimation = (
    bookId: string,
    updates: Partial<BookItem>
  ) => {
    onUpdateBook(bookId, updates);
    triggerPlacementAnimation(bookId);
  };

  const handleSaveFromFormModal = (
    bookData: Omit<BookItem, 'id'>,
    existingId?: string
  ) => {
    if (existingId) {
      onUpdateBook(existingId, bookData);
      triggerPlacementAnimation(existingId);
      setCharacterPose('waving');
      setCharacterShelfTitle(bookData.title);
    } else {
      const createdId = onAddBook(bookData);
      triggerPlacementAnimation(createdId);
      setCharacterPose('waving');
      setCharacterShelfTitle(bookData.title);
    }
  };

  const getBooksForShelf = (
    shelfId: Exclude<ShelfCategoryKey, 'all'>
  ): BookItem[] => {
    if (shelfId === 'favorites') {
      return filteredAndSortedBooks.filter((b) => b.isFavorite);
    }
    return filteredAndSortedBooks.filter((b) => b.status === shelfId);
  };

  const visibleShelves =
    activeShelfFilter === 'all'
      ? LIBRARY_SHELVES
      : LIBRARY_SHELVES.filter((s) => s.id === activeShelfFilter);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedGenre !== 'all' ||
    minRatingFilter > 0;

  return (
    <div className="space-y-6">
      {/* 1. Interactive RPG Library Room Environment with Personal Pixel Character */}
      <section className="pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE] p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Character Living Inside the Library Aisle */}
          <div className="lg:col-span-7">
            <PixelCharacterStage
              character={character}
              followingPets={pets.filter((p) => p.isFollowingCharacter)}
              currentBookTitle={hoveredBook?.title || characterShelfTitle}
              sceneVariant="library-aisle"
              defaultPose={characterPose}
              onPoseChange={setCharacterPose}
              showPortraitCard={true}
              worldCustomization={worldCustomization}
            />
          </div>

          {/* Right: Interactive Library Controls & Live Book Pedestal Inspector */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="bg-[#1C110A]/90 border-2 border-[#754E3B] p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#593A2B] pb-2">
                <span className="font-pixel text-[10px] text-[#F4C47C] uppercase">
                  LIBRARY AISLE PEDESTAL
                </span>
                <span className="text-[11px] text-[#DCCBA8]">
                  Hover or tap any volume
                </span>
              </div>

              {hoveredBook ? (
                <div className="flex items-start gap-3.5">
                  <div className="w-16 shrink-0 border border-[#E8A44A]">
                    <PixelImage
                      src={hoveredBook.coverImage}
                      alt={hoveredBook.title}
                      fallbackTitle={hoveredBook.title}
                      spineColor={hoveredBook.spineColor}
                      aspectClass="aspect-[3/4]"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-[11px] text-[#F4C47C] flex items-center gap-1.5">
                      <span>{hoveredBook.genre}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {hoveredBook.currentPage}/{hoveredBook.totalPages} pp
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#FDF8EE] truncate">
                      {hoveredBook.title}
                    </h3>
                    <p className="text-xs text-[#DCCBA8] truncate">
                      by {hoveredBook.author}
                    </p>
                    <p className="text-[11px] text-[#EBE0C9] line-clamp-2 italic">
                      {hoveredBook.personalReview ||
                        hoveredBook.notesPreview ||
                        'Click volume to inspect, upload cover, edit, or move shelves.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="py-2 text-xs text-[#DCCBA8] space-y-1.5">
                  <p className="text-[#FDF8EE] font-medium">
                    Your handcrafted wooden bookshelves hold{' '}
                    <span className="text-[#F4C47C] font-semibold tabular-nums">
                      {books.length} personal volumes
                    </span>{' '}
                    across 5 custom shelves.
                  </p>
                  <p>
                    Add books with your own uploaded book cover photos from your
                    phone gallery or computer, or click any volume on the shelves
                    to crop covers, log pages, and write personal reviews.
                  </p>
                </div>
              )}
            </div>

            {/* Shelf Display Mode & Add New Book Action */}
            <div className="bg-[#3E271C] border-2 border-[#754E3B] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#F4C47C] uppercase">
                  SHELF ARRANGEMENT VIEW
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'mixed', label: 'Spines & Covers' },
                      { id: 'spines', label: 'All Spines' },
                      { id: 'covers', label: 'All Covers' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setShelfDisplayMode(mode.id)}
                      className={`px-2.5 py-1.5 text-[11px] font-semibold border transition-colors whitespace-nowrap ${
                        shelfDisplayMode === mode.id
                          ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                          : 'bg-[#2A1A12] text-[#DCCBA8] border-[#593A2B] hover:text-[#FDF8EE]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAddModalDefaultStatus('reading');
                  setAddModalDefaultFavorite(false);
                  setShowAddModal(true);
                }}
                className="w-full pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] py-2.5 px-4 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-[#F4C47C]" />
                <span>Add New Book & Upload Cover</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search, Genre Filter, Rating Filter & Sort Controls Bar */}
      <section
        aria-label="Library Search, Filter, and Sort"
        className="pixel-frame bg-[#FDF8EE] p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#754E3B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books by title, author, genre, or review..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#754E3B] hover:text-[#2A1A12]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Genre Filter */}
          <div className="md:col-span-3 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#7A2E38] shrink-0" />
            <select
              aria-label="Filter by Genre"
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            >
              <option value="all">All Genres ({availableGenres.length})</option>
              {availableGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Rating Filter */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by Minimum Rating"
              value={minRatingFilter}
              onChange={(e) => setMinRatingFilter(Number(e.target.value))}
              className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            >
              <option value={0}>Any Rating</option>
              <option value={5}>5.0 Stars Only</option>
              <option value={4}>4.0+ Stars</option>
              <option value={3}>3.0+ Stars</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="md:col-span-2 flex items-center gap-1.5">
            <ArrowUpDown className="w-4 h-4 text-[#23422E] shrink-0" />
            <select
              aria-label="Sort Books"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOptionKey)}
              className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            >
              <option value="recent">Recently Added</option>
              <option value="title-asc">Title (A–Z)</option>
              <option value="author-asc">Author (A–Z)</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="progress-desc">Reading Progress</option>
              <option value="pages-desc">Page Count</option>
            </select>
          </div>
        </div>

        {/* Shelf Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EBE0C9]">
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#EBE0C9] border-2 border-[#3E271C]">
            <button
              type="button"
              onClick={() => {
                setActiveShelfFilter('all');
                setCharacterPose('walking');
              }}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeShelfFilter === 'all'
                  ? 'bg-[#23422E] text-[#FDF8EE]'
                  : 'text-[#3E271C] hover:text-[#1C110A]'
              }`}
            >
              All 5 Shelves ({filteredAndSortedBooks.length})
            </button>
            {LIBRARY_SHELVES.map((shelf) => {
              const count = getBooksForShelf(shelf.id).length;
              const active = activeShelfFilter === shelf.id;
              return (
                <button
                  key={shelf.id}
                  type="button"
                  onClick={() => {
                    setActiveShelfFilter(shelf.id);
                    setCharacterPose(
                      shelf.id === 'reading' ? 'reading' : 'walking'
                    );
                    const firstBook = getBooksForShelf(shelf.id)[0];
                    if (firstBook) setCharacterShelfTitle(firstBook.title);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#23422E] text-[#FDF8EE]'
                      : 'text-[#3E271C] hover:text-[#1C110A]'
                  }`}
                >
                  {shelf.title} ({count})
                </button>
              );
            })}
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedGenre('all');
                setMinRatingFilter(0);
              }}
              className="text-xs font-semibold text-[#7A2E38] underline whitespace-nowrap"
            >
              Reset Search & Filters
            </button>
          ) : (
            <span className="text-xs text-[#593A2B] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#7A2E38]" />
              <span>Click any spine or cover on the shelves to inspect & edit</span>
            </span>
          )}
        </div>
      </section>

      {shelfPetNotice && (
        <div className="pixel-frame bg-[#23422E] text-[#FDF8EE] px-4 py-2.5 text-xs flex items-center justify-between">
          <span>{shelfPetNotice}</span>
          <button
            type="button"
            onClick={() => setShelfPetNotice(null)}
            className="text-[#F4C47C] underline ml-3"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3. The 5 Handcrafted Pixel-Art Wooden Bookshelves */}
      <div className="space-y-8">
        {visibleShelves.map((shelf) => {
          const shelfBooks = getBooksForShelf(shelf.id);

          return (
            <section
              key={shelf.id}
              aria-label={shelf.title}
              className="border-4 shadow-[5px_5px_0px_#1C110A] overflow-hidden"
              style={{
                backgroundColor: activeTimber.outerBg,
                borderColor: activeTimber.borderHex,
              }}
            >
              {/* Carved Wooden Moulding & Brass Shelf Plaque Header */}
              <div className="wood-beam-header px-5 py-3.5 border-b-4 border-[#1C110A] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`font-pixel text-[10px] px-2.5 py-1 border border-[#E8A44A] shadow-[2px_2px_0px_#1C110A] ${shelf.badgeColor}`}
                  >
                    {shelf.plaqueLabel}
                  </span>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#FDF8EE]">
                      {shelf.title}
                    </h3>
                    <p className="text-xs text-[#DCCBA8]">{shelf.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="font-pixel text-[10px] text-[#F4C47C] tabular-nums">
                    {shelfBooks.length}{' '}
                    {shelfBooks.length === 1 ? 'VOLUME' : 'VOLUMES'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAddModalDefaultStatus(
                        shelf.id === 'favorites'
                          ? 'reading'
                          : (shelf.id as BookStatus)
                      );
                      setAddModalDefaultFavorite(shelf.id === 'favorites');
                      setShowAddModal(true);
                    }}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-[#23422E] text-[#FDF8EE] border border-[#E8A44A] hover:bg-[#2D5A3C] flex items-center gap-1 whitespace-nowrap"
                  >
                    <Plus className="w-3 h-3 text-[#F4C47C]" />
                    <span>Add Here</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCharacterPose(
                        shelf.id === 'reading' ? 'reading' : 'waving'
                      );
                      const sample = shelfBooks[0];
                      if (sample) setCharacterShelfTitle(sample.title);
                    }}
                    className="px-2.5 py-1 text-[11px] font-medium bg-[#2A1A12] text-[#F4C47C] border border-[#754E3B] hover:border-[#E8A44A] flex items-center gap-1 whitespace-nowrap"
                  >
                    <Footprints className="w-3 h-3" />
                    <span>Call Character</span>
                  </button>
                </div>
              </div>

              {/* Custom Bookshelf Top Cornice Decorations (Fairy String Lights & Trailing English Ivy) */}
              <PixelBookshelfDecorStrip decorations={activeDecor} />

              {/* Recessed Dark Walnut Bookcase Interior Bay */}
              <div
                className="relative px-3.5 sm:px-6 pt-8 pb-0 min-h-[245px] flex items-end justify-start overflow-hidden"
                style={{
                  backgroundColor: activeTimber.recessBg,
                  backgroundImage: `${activeTheme.roomOverlayStyle}, repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 2px, transparent 2px, transparent 48px)`,
                }}
              >
                {/* Left & Right Wooden Pillar Shadows */}
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-3 bg-[#1C110A]/70 pointer-events-none"
                />
                <div
                  aria-hidden="true"
                  className="absolute right-0 top-0 bottom-0 w-3 bg-[#1C110A]/70 pointer-events-none"
                />

                {shelfBooks.length === 0 ? (
                  <div className="w-full py-12 text-center text-xs text-[#DCCBA8] flex flex-col items-center justify-center gap-2">
                    <BookOpen className="w-6 h-6 text-[#754E3B]" />
                    <p>
                      {hasActiveFilters
                        ? 'No matching books on this shelf for your current search filter.'
                        : 'This wooden shelf has open space waiting for a volume.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setAddModalDefaultStatus(
                          shelf.id === 'favorites'
                            ? 'reading'
                            : (shelf.id as BookStatus)
                        );
                        setAddModalDefaultFavorite(shelf.id === 'favorites');
                        setShowAddModal(true);
                      }}
                      className="pixel-button bg-[#23422E] text-[#FDF8EE] px-3 py-1.5 text-xs font-semibold mt-1"
                    >
                      Add a Book to This Shelf
                    </button>
                  </div>
                ) : (
                  <div className="relative z-10 flex flex-wrap items-end gap-x-2.5 gap-y-5 sm:gap-3.5 pb-0.5 w-full">
                    {/* Decorative Brass Bookend on Left */}
                    <div
                      aria-hidden="true"
                      className="w-3.5 h-16 bg-[#754E3B] border-2 border-[#1C110A] shrink-0"
                    />

                    {shelfBooks.map((book, idx) => {
                      const showCoverDisplay =
                        shelfDisplayMode === 'covers' ||
                        (shelfDisplayMode === 'mixed' &&
                          (book.isFaceOut || Boolean(book.coverImage)));

                      const isNewlyPlaced = recentlyPlacedBookId === book.id;
                      const spineStyle =
                        SPINE_STYLES[book.spineColor] || SPINE_STYLES.forest;

                      const heightClass =
                        book.totalPages > 400
                          ? 'h-48'
                          : book.totalPages > 300
                          ? 'h-44'
                          : book.totalPages > 240
                          ? 'h-40'
                          : 'h-36';

                      const widthClass =
                        book.totalPages > 400
                          ? 'w-12 sm:w-14'
                          : book.totalPages > 270
                          ? 'w-11 sm:w-12'
                          : 'w-11 sm:w-11';

                      const progressPct = Math.min(
                        100,
                        Math.round(
                          (book.currentPage / Math.max(1, book.totalPages)) *
                            100
                        )
                      );

                      if (showCoverDisplay) {
                        /* Face-Out Front Cover Display on Wooden Stand */
                        return (
                          <div
                            key={book.id}
                            onMouseEnter={() => setHoveredBook(book)}
                            onClick={() => setSelectedBookId(book.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setSelectedBookId(book.id);
                              }
                            }}
                            aria-label={`Inspect ${book.title} by ${book.author}`}
                            className={`group relative shrink-0 w-24 sm:w-32 cursor-pointer select-none transition-transform duration-150 ease-out hover:-translate-y-3 focus:-translate-y-3 focus:outline-none ${
                              isNewlyPlaced
                                ? '-translate-y-3 ring-2 ring-[#F4C47C]'
                                : ''
                            }`}
                          >
                            <div className="opacity-0 group-hover:opacity-100 pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 z-30 bg-[#1C110A] text-[#F4C47C] border border-[#E8A44A] px-2 py-0.5 font-pixel text-[9px] whitespace-nowrap shadow-[2px_2px_0px_#000]">
                              CLICK TO INSPECT
                            </div>

                            <div className="border-2 border-[#1C110A] shadow-[3px_0_0_#1C110A] bg-[#2A1A12] overflow-hidden">
                              <PixelImage
                                src={book.coverImage}
                                alt={book.title}
                                fallbackTitle={book.title}
                                spineColor={book.spineColor}
                                aspectClass="aspect-[3/4]"
                              />

                              <div className="p-1.5 bg-[#2A1A12] border-t-2 border-[#754E3B] text-[#FDF8EE]">
                                <p className="font-serif text-[11px] font-bold truncate">
                                  {book.title}
                                </p>
                                <div className="flex items-center justify-between text-[9px] text-[#F4C47C] mt-0.5 tabular-nums">
                                  <span>
                                    {book.status === 'reading'
                                      ? `${progressPct}% read`
                                      : `${book.totalPages} pp`}
                                  </span>
                                  <span className="flex items-center gap-0.5">
                                    {book.rating && (
                                      <span className="flex items-center">
                                        <Star className="w-2.5 h-2.5 fill-[#F4C47C] text-[#F4C47C]" />
                                        {book.rating}
                                      </span>
                                    )}
                                    {book.isFavorite && (
                                      <Heart className="w-2.5 h-2.5 fill-[#F4C47C] text-[#F4C47C] ml-0.5" />
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      /* Handcrafted Pixel-Art Vertical Book Spine */
                      return (
                        <div
                          key={book.id}
                          onMouseEnter={() => setHoveredBook(book)}
                          onClick={() => setSelectedBookId(book.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedBookId(book.id);
                            }
                          }}
                          aria-label={`Inspect spine of ${book.title} by ${book.author}`}
                          className={`group relative shrink-0 ${widthClass} ${heightClass} ${spineStyle.bg} ${spineStyle.border} ${spineStyle.text} border-2 shadow-[3px_0_0_#140B06] cursor-pointer select-none flex flex-col items-center justify-between py-2 px-1 transition-transform duration-150 ease-out hover:-translate-y-3 focus:-translate-y-3 focus:outline-none ${
                            isNewlyPlaced
                              ? '-translate-y-3 ring-2 ring-[#F4C47C]'
                              : ''
                          }`}
                        >
                          {book.status === 'reading' && (
                            <div
                              aria-hidden="true"
                              className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-2.5 h-3 bg-[#D98A2B] border border-[#1C110A]"
                            />
                          )}

                          <div className="w-full space-y-0.5">
                            <div
                              className={`w-full h-1 ${spineStyle.band} opacity-85`}
                            />
                            <div
                              className={`w-full h-0.5 ${spineStyle.band} opacity-50`}
                            />
                          </div>

                          <div className="flex-1 flex items-center justify-center overflow-hidden py-1">
                            <span
                              className="font-serif text-[11px] font-semibold tracking-wide truncate max-h-full"
                              style={{
                                writingMode: 'vertical-rl',
                                textOrientation: 'mixed',
                              }}
                            >
                              {book.title}
                            </span>
                          </div>

                          <div className="flex flex-col items-center gap-1 w-full">
                            {book.isFavorite ? (
                              <Heart className="w-3 h-3 text-[#F4C47C] fill-[#F4C47C]" />
                            ) : book.rating === 5 ? (
                              <Star className="w-3 h-3 text-[#F4C47C] fill-[#F4C47C]" />
                            ) : (
                              <span className="font-pixel text-[8px] opacity-75 tabular-nums">
                                0{idx + 1}
                              </span>
                            )}
                            <div
                              className={`w-full h-1 ${spineStyle.band} opacity-85`}
                            />
                          </div>
                        </div>
                      );
                    })}

                    {/* Decorative Potted Pixel Fern, Brass Bookend & Sleeping/Perched Shelf Companions */}
                    <div className="ml-2 flex items-end gap-3 shrink-0 select-none">
                      {pets
                        .filter((pet) => {
                          const locMeta = PET_SLEEPING_LOCATIONS.find(
                            (l) => l.id === pet.sleepingLocation
                          );
                          return locMeta?.shelfMatch === shelf.id;
                        })
                        .map((shelfPet) => (
                          <button
                            key={`shelf-pet-${shelfPet.id}`}
                            type="button"
                            onClick={() => {
                              const meta = getPetSpeciesMeta(shelfPet.speciesId);
                              const nextState =
                                shelfPet.behaviorState === 'sleeping'
                                  ? 'happy'
                                  : 'sleeping';
                              const reaction =
                                nextState === 'happy'
                                  ? `${shelfPet.name} woke up on ${shelf.title} and stretched! ${meta.petReaction}`
                                  : `${shelfPet.name} curled back up to sleep on ${shelf.title}. ${meta.sleepReaction}`;
                              onUpdatePet?.(shelfPet.id, {
                                behaviorState: nextState,
                                mood: reaction,
                              });
                              setShelfPetNotice(reaction);
                            }}
                            className="group/shelfpet relative flex flex-col items-center px-1.5 pt-1 pb-0.5 bg-[#1C110A]/75 border border-[#E8A44A]/70 hover:border-[#F4C47C] transition-transform hover:-translate-y-1 focus:outline-none"
                            title={`Tap ${shelfPet.name} (${shelfPet.species}) resting on ${shelf.title}!`}
                          >
                            <span className="opacity-0 group-hover/shelfpet:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 bg-[#FDF8EE] text-[#2A1A12] border border-[#1C110A] px-2 py-0.5 font-pixel text-[8px] whitespace-nowrap z-30 shadow-[2px_2px_0px_#000]">
                              {shelfPet.name} · Tap to Pet/Wake
                            </span>
                            <PixelPetSprite
                              speciesId={shelfPet.speciesId}
                              accessory={shelfPet.accessory}
                              colorVariant={shelfPet.colorVariant}
                              behaviorState={
                                shelfPet.behaviorState || 'sleeping'
                              }
                              size="sm"
                            />
                            <span className="font-pixel text-[8px] text-[#F4C47C] mt-0.5">
                              {shelfPet.name}
                            </span>
                          </button>
                        ))}

                      <div
                        aria-hidden="true"
                        className="flex items-end gap-2.5 opacity-95"
                      >
                        {activeDecor.includes('crystal-geode-bookends') && (
                          <div
                            className="w-4 h-12 bg-[#9333EA] border-2 border-[#F3E8FF] shadow-[0_0_8px_rgba(168,85,247,0.6)]"
                            title="Amethyst Geode Bookend"
                          />
                        )}
                        {activeDecor.includes('brass-telescope-globe') && (
                          <div
                            className="flex flex-col items-center"
                            title="Antique Brass Globe"
                          >
                            <div className="w-6 h-6 bg-[#E8A44A] border-2 border-[#1C110A]" />
                            <div className="w-4 h-2 bg-[#754E3B] border border-[#1C110A]" />
                          </div>
                        )}
                        {activeDecor.includes('vintage-hourglass-clock') && (
                          <div
                            className="w-5 h-9 bg-[#B45309] border-2 border-[#FEF08A] flex items-center justify-center"
                            title="Cedar Mantle Clock & Hourglass"
                          >
                            <div className="w-2 h-4 bg-[#FEF08A]" />
                          </div>
                        )}
                        {activeDecor.includes('stacked-teacups') && (
                          <div
                            className="flex flex-col items-center"
                            title="Porcelain Teacup Stack"
                          >
                            <div className="w-4 h-3 bg-[#F6EFE0] border border-[#3E271C]" />
                            <div className="w-5 h-3 bg-[#E8A44A] border border-[#1C110A]" />
                          </div>
                        )}
                        <div className="w-4 h-12 bg-[#593A2B] border-2 border-[#1C110A]" />
                        <div className="flex flex-col items-center">
                          <div className="w-6 h-5 bg-[#23422E] border border-[#14291B]" />
                          <div className="w-5 h-5 bg-[#7C3A27] border-2 border-[#1C110A]" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Heavy Carved Wooden Shelf Plank Ledge */}
              <div
                className="h-5 border-t-2 border-b-2 border-[#1C110A] relative flex items-center justify-between px-6"
                style={{ backgroundColor: activeTimber.ledgeBg }}
              >
                <div className="w-2 h-2 bg-[#E8A44A] border border-[#1C110A]" />
                <span className="font-pixel text-[9px] text-[#F4C47C] tracking-widest uppercase">
                  {shelf.characterComment}
                </span>
                <div className="w-2 h-2 bg-[#E8A44A] border border-[#1C110A]" />
              </div>
            </section>
          );
        })}
      </div>

      {/* 4. Interactive Book Detail Modal when clicking any book */}
      {selectedBook && (
        <BookDetailModal
          book={selectedBook}
          journalEntries={journalEntries}
          onClose={() => setSelectedBookId(null)}
          onUpdateBook={handleUpdateBookWithAnimation}
          onDeleteBook={onDeleteBook}
          onOpenFullEdit={(bookToEdit) => {
            setSelectedBookId(null);
            setEditingBook(bookToEdit);
          }}
          onOpenJournalForBook={onOpenJournalForBook}
          onIncrementProgress={onIncrementProgress}
        />
      )}

      {/* 5. Add / Edit Full Book Modal with Custom Cover Upload & Cropping */}
      {(showAddModal || editingBook) && (
        <BookFormModal
          initialBook={editingBook || undefined}
          defaultStatus={addModalDefaultStatus}
          defaultFavorite={addModalDefaultFavorite}
          onClose={() => {
            setShowAddModal(false);
            setEditingBook(null);
          }}
          onSave={handleSaveFromFormModal}
        />
      )}
    </div>
  );
};
