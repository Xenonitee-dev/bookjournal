import React, { useState, useMemo } from 'react';
import {
  Dices,
  Sparkles,
  BookOpen,
  Heart,
  Star,
  Feather,
  RotateCw,
  CheckCircle2,
  SlidersHorizontal,
} from 'lucide-react';
import { BookItem, BookStatus } from '../../types/readingWorld';
import { PixelImage } from '../ui/PixelImage';

interface RandomBookPickerProps {
  books: BookItem[];
  defaultPool?: 'all' | 'wishlist' | 'reading' | 'favorites' | 'on-hold' | 'completed';
  onInspectBook: (bookId: string) => void;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onOpenJournalForBook?: (bookId: string) => void;
  compact?: boolean;
}

type PoolFilter =
  | 'all'
  | 'wishlist'
  | 'reading'
  | 'favorites'
  | 'on-hold'
  | 'completed';

export const RandomBookPicker: React.FC<RandomBookPickerProps> = ({
  books,
  defaultPool = 'all',
  onInspectBook,
  onUpdateBook,
  onOpenJournalForBook,
  compact = false,
}) => {
  const [poolFilter, setPoolFilter] = useState<PoolFilter>(defaultPool);
  const [genreFilter, setGenreFilter] = useState<string>('all');
  const [maxPagesFilter, setMaxPagesFilter] = useState<number>(0); // 0 = any
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [previewBook, setPreviewBook] = useState<BookItem | null>(null);
  const [pickedBookId, setPickedBookId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    books.forEach((b) => {
      if (b.genre) set.add(b.genre);
    });
    return Array.from(set).sort();
  }, [books]);

  const candidateBooks = useMemo(() => {
    return books.filter((b) => {
      if (poolFilter === 'favorites' && !b.isFavorite) return false;
      if (
        poolFilter !== 'all' &&
        poolFilter !== 'favorites' &&
        b.status !== poolFilter
      ) {
        return false;
      }
      if (genreFilter !== 'all' && b.genre !== genreFilter) return false;
      if (maxPagesFilter > 0 && b.totalPages > maxPagesFilter) return false;
      return true;
    });
  }, [books, poolFilter, genreFilter, maxPagesFilter]);

  const pickedBook = useMemo(
    () => books.find((b) => b.id === pickedBookId) || null,
    [books, pickedBookId]
  );

  const handleSpinRandomBook = () => {
    if (candidateBooks.length === 0 || isSpinning) return;
    setStatusBanner(null);
    setIsSpinning(true);

    let step = 0;
    const totalSteps = 10;
    const interval = window.setInterval(() => {
      const randomPreview =
        candidateBooks[Math.floor(Math.random() * candidateBooks.length)];
      setPreviewBook(randomPreview);
      step += 1;

      if (step >= totalSteps) {
        window.clearInterval(interval);
        // Avoid picking the exact same book twice in a row if more than 1 candidate exists
        const pool =
          candidateBooks.length > 1 && pickedBookId
            ? candidateBooks.filter((b) => b.id !== pickedBookId)
            : candidateBooks;
        const winner = pool[Math.floor(Math.random() * pool.length)];
        setPreviewBook(null);
        setPickedBookId(winner.id);
        setIsSpinning(false);
      }
    }, 85);
  };

  const displayBook = isSpinning ? previewBook : pickedBook;

  return (
    <section
      aria-label="Random Book Picker"
      className="pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE] p-5 sm:p-6 space-y-5"
    >
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[#593A2B] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-[#1C110A] border border-[#E8A44A] text-[#F4C47C] font-pixel text-[10px] uppercase tracking-wider">
            <Dices className="w-3.5 h-3.5" />
            <span>BRASS LIBRARY ORACLE · RANDOM BOOK PICKER</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#FDF8EE]">
            Can’t Decide What to Read Next? Let Your Library Choose
          </h3>
          {!compact && (
            <p className="text-xs text-[#DCCBA8] max-w-2xl">
              Filter by shelf, genre, or book length, then spin the brass picker
              to draw a random volume from your personal collection.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleSpinRandomBook}
          disabled={candidateBooks.length === 0 || isSpinning}
          className="pixel-button bg-[#D98A2B] hover:bg-[#E8A44A] disabled:opacity-40 text-[#1C110A] border-[#1C110A] px-5 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Dices
            className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`}
          />
          <span>
            {isSpinning
              ? 'Drawing From Shelves...'
              : pickedBook
              ? 'Spin Again for Another Book'
              : `Pick a Random Book (${candidateBooks.length})`}
          </span>
        </button>
      </div>

      {/* Shelf Pool & Genre Filter Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-[#1C110A]/85 p-3.5 border-2 border-[#754E3B]">
        <div className="md:col-span-7 flex flex-wrap items-center gap-1.5">
          <span className="font-pixel text-[10px] text-[#F4C47C] mr-1 uppercase flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" />
            Pool:
          </span>
          {(
            [
              { id: 'all', label: 'All Books' },
              { id: 'wishlist', label: 'Wishlist' },
              { id: 'reading', label: 'Currently Reading' },
              { id: 'favorites', label: 'Favorites' },
              { id: 'on-hold', label: 'On Hold' },
              { id: 'completed', label: 'Completed' },
            ] as { id: PoolFilter; label: string }[]
          ).map((pool) => (
            <button
              key={pool.id}
              type="button"
              onClick={() => setPoolFilter(pool.id)}
              className={`px-2.5 py-1 text-xs font-semibold border transition-colors cursor-pointer ${
                poolFilter === pool.id
                  ? 'bg-[#23422E] text-[#F4C47C] border-[#E8A44A]'
                  : 'bg-[#2A1A12] text-[#DCCBA8] border-[#593A2B] hover:text-[#FDF8EE]'
              }`}
            >
              {pool.label}
            </button>
          ))}
        </div>

        <div className="md:col-span-3">
          <select
            aria-label="Filter random picker by genre"
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-[#2A1A12] border border-[#754E3B] text-[#FDF8EE]"
          >
            <option value="all">All Genres ({availableGenres.length})</option>
            {availableGenres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            aria-label="Filter random picker by page count"
            value={maxPagesFilter}
            onChange={(e) => setMaxPagesFilter(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 text-xs bg-[#2A1A12] border border-[#754E3B] text-[#FDF8EE]"
          >
            <option value={0}>Any Length</option>
            <option value={260}>Under 260 pp</option>
            <option value={350}>Under 350 pp</option>
            <option value={450}>Under 450 pp</option>
          </select>
        </div>
      </div>

      {/* Drawn Book Showcase Pedestal */}
      {displayBook ? (
        <div
          className={`p-4 sm:p-5 bg-[#FDF8EE] text-[#2A1A12] border-4 border-[#E8A44A] shadow-[4px_4px_0px_#1C110A] transition-all ${
            isSpinning ? 'opacity-85 scale-[0.99]' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div
                onClick={() => !isSpinning && onInspectBook(displayBook.id)}
                className="w-24 sm:w-28 shrink-0 border-2 border-[#2A1A12] shadow-[3px_3px_0px_#1C110A] cursor-pointer"
              >
                <PixelImage
                  src={displayBook.coverImage}
                  alt={displayBook.title}
                  fallbackTitle={displayBook.title}
                  spineColor={displayBook.spineColor}
                  aspectClass="aspect-[3/4]"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 bg-[#23422E] text-[#F4C47C] font-pixel text-[9px] uppercase">
                    {isSpinning ? 'SHUFFLING SHELVES...' : 'SELECTED FOR YOU!'}
                  </span>
                  <span className="text-xs font-semibold text-[#7A2E38]">
                    {displayBook.genre}
                  </span>
                  <span className="text-xs text-[#754E3B] tabular-nums">
                    · {displayBook.totalPages} pages
                  </span>
                  {displayBook.isFavorite && (
                    <span className="inline-flex items-center gap-1 text-xs text-[#7A2E38] font-semibold">
                      <Heart className="w-3.5 h-3.5 fill-[#7A2E38]" />
                      Favorite
                    </span>
                  )}
                </div>

                <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#2A1A12]">
                  {displayBook.title}
                </h4>
                <p className="text-xs sm:text-sm font-medium text-[#593A2B]">
                  by {displayBook.author}
                </p>

                {(displayBook.personalReview ||
                  displayBook.notesPreview ||
                  displayBook.wishlistReason) && (
                  <p className="text-xs text-[#3E271C] italic bg-[#F6EFE0] p-2.5 border border-[#DCCBA8] max-w-xl">
                    “
                    {displayBook.wishlistReason ||
                      displayBook.personalReview ||
                      displayBook.notesPreview}
                    ”
                  </p>
                )}

                {statusBanner && (
                  <div className="p-2 bg-[#23422E] text-[#FDF8EE] text-xs font-medium flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#F4C47C]" />
                    <span>{statusBanner}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Actions on the Picked Book */}
            {!isSpinning && (
              <div className="flex flex-wrap sm:flex-col gap-2 w-full sm:w-auto shrink-0">
                {displayBook.status !== 'reading' && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateBook(displayBook.id, {
                        status: 'reading',
                        startedDate: displayBook.startedDate || 'Dec 05, 2026',
                      });
                      setStatusBanner(
                        `Moved "${displayBook.title}" to your Currently Reading shelf!`
                      );
                    }}
                    className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F4C47C]" />
                    <span>Start Reading Now</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onInspectBook(displayBook.id)}
                  className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#F4C47C]" />
                  <span>Open Book Details</span>
                </button>

                {onOpenJournalForBook && (
                  <button
                    type="button"
                    onClick={() => onOpenJournalForBook(displayBook.id)}
                    className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-4 py-1.5 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Feather className="w-3.5 h-3.5 text-[#7A2E38]" />
                    <span>Open Journal</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSpinRandomBook}
                  className="px-3 py-1.5 text-xs font-semibold text-[#7A2E38] hover:underline flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>Draw Another</span>
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-4 bg-[#1C110A]/70 border-2 border-dashed border-[#754E3B] text-center flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[#DCCBA8]">
            <Sparkles className="w-4 h-4 text-[#F4C47C] shrink-0" />
            <span>
              {candidateBooks.length > 0
                ? `${candidateBooks.length} matching books in your ${
                    poolFilter === 'all' ? 'collection' : poolFilter
                  } pool ready to be drawn.`
                : 'No books match this filter combination—try selecting "All Books" or "All Genres".'}
            </span>
          </div>
          {candidateBooks.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-[#F4C47C]">
              <Star className="w-3.5 h-3.5 fill-[#F4C47C]" />
              <span>Click “Pick a Random Book” above to spin!</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
