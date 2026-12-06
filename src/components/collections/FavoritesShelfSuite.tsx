import React, { useState, useMemo } from 'react';
import {
  Heart,
  Star,
  Plus,
  BookOpen,
  Pencil,
  Trash2,
  Feather,
  Sparkles,
  Search,
  Check,
  X,
} from 'lucide-react';
import {
  BookItem,
  JournalEntryPreview,
  PersonalQuoteItem,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { BOOKSHELF_TIMBER_STYLES } from '../../data/worldCustomizationCatalog';
import { PixelBookshelfDecorStrip } from '../customize/PixelPropSprite';
import { PixelImage } from '../ui/PixelImage';
import { PersonalQuoteCollection } from './PersonalQuoteCollection';
import { RandomBookPicker } from './RandomBookPicker';

interface FavoritesShelfSuiteProps {
  books: BookItem[];
  quotes: PersonalQuoteItem[];
  journalEntries: JournalEntryPreview[];
  worldCustomization?: WorldCustomizationConfig;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onDeleteBook: (bookId: string) => void;
  onInspectBook: (bookId: string) => void;
  onOpenFullEditBook: (book: BookItem) => void;
  onOpenAddFavoriteBookModal: () => void;
  onOpenJournalForBook?: (bookId: string) => void;
  onAddQuote: (quote: Omit<PersonalQuoteItem, 'id' | 'createdAt'>) => string;
  onUpdateQuote: (id: string, updates: Partial<PersonalQuoteItem>) => void;
  onDeleteQuote: (id: string) => void;
}

export const FavoritesShelfSuite: React.FC<FavoritesShelfSuiteProps> = ({
  books,
  quotes,
  journalEntries,
  worldCustomization,
  onUpdateBook,
  onDeleteBook,
  onInspectBook,
  onOpenFullEditBook,
  onOpenAddFavoriteBookModal,
  onOpenJournalForBook,
  onAddQuote,
  onUpdateQuote,
  onDeleteQuote,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddFromLibraryDrawer, setShowAddFromLibraryDrawer] =
    useState<boolean>(false);
  const [selectedLibraryBookId, setSelectedLibraryBookId] =
    useState<string>('');
  const [editingMemoryBookId, setEditingMemoryBookId] = useState<string | null>(
    null
  );
  const [memoryDraft, setMemoryDraft] = useState<string>('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const activeTimber =
    BOOKSHELF_TIMBER_STYLES.find(
      (t) => t.id === worldCustomization?.bookshelfTimber
    ) || BOOKSHELF_TIMBER_STYLES[0];

  const favoriteBooks = useMemo(
    () => books.filter((b) => b.isFavorite),
    [books]
  );

  const nonFavoriteBooks = useMemo(
    () => books.filter((b) => !b.isFavorite),
    [books]
  );

  const filteredFavorites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return favoriteBooks;
    return favoriteBooks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q) ||
        (b.favoriteMemory || b.personalReview || b.notesPreview || '')
          .toLowerCase()
          .includes(q)
    );
  }, [favoriteBooks, searchQuery]);

  const handlePlaceExistingBookOnFavorites = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = selectedLibraryBookId || nonFavoriteBooks[0]?.id;
    if (!targetId) return;
    onUpdateBook(targetId, { isFavorite: true, rating: 5 });
    setShowAddFromLibraryDrawer(false);
    setSelectedLibraryBookId('');
  };

  return (
    <div className="space-y-8">
      {/* 1. The Honored Mahogany Favorites Wooden Shelf */}
      <section
        aria-label="Favorites Wooden Trophy Shelf"
        className="border-4 shadow-[5px_5px_0px_#1C110A] overflow-hidden"
        style={{
          backgroundColor: activeTimber.outerBg,
          borderColor: activeTimber.borderHex,
        }}
      >
        <div className="wood-beam-header px-5 py-3.5 border-b-4 border-[#1C110A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-[10px] px-2.5 py-1 bg-[#754E3B] text-[#FDF8EE] border border-[#E8A44A] shadow-[2px_2px_0px_#1C110A]">
              SHELF V · BELOVED FAVORITES
            </span>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#FDF8EE]">
                Top Mahogany Keepsake Rack ({favoriteBooks.length} Beloved
                Volumes)
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {nonFavoriteBooks.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAddFromLibraryDrawer((prev) => !prev)}
                className="px-3 py-1.5 text-xs font-semibold bg-[#2A1A12] hover:bg-[#3E271C] text-[#F4C47C] border border-[#E8A44A] flex items-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-[#F4C47C]" />
                <span>Add Existing Book to Favorites</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddFavoriteBookModal}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border border-[#E8A44A] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#F4C47C]" />
              <span>+ Add New Favorite Book</span>
            </button>
          </div>
        </div>

        <PixelBookshelfDecorStrip
          decorations={worldCustomization?.bookshelfDecorations || []}
        />

        {/* Wooden Shelf Interior with Face-Out Beloved Books */}
        <div
          className="px-4 sm:px-6 pt-8 pb-2 min-h-[225px] flex flex-wrap items-end gap-3.5 sm:gap-5"
          style={{ backgroundColor: activeTimber.recessBg }}
        >
          {favoriteBooks.length === 0 ? (
            <div className="w-full py-10 text-center text-xs text-[#DCCBA8]">
              No books placed on the Favorites shelf yet. Add a beloved book
              above!
            </div>
          ) : (
            favoriteBooks.map((book) => (
              <div
                key={`fav-shelf-${book.id}`}
                onClick={() => onInspectBook(book.id)}
                className="group relative shrink-0 w-24 sm:w-32 cursor-pointer transition-transform hover:-translate-y-2.5"
              >
                <div className="absolute -top-3 right-2 z-20 px-1.5 py-0.5 bg-[#7A2E38] text-[#F4C47C] border border-[#E8A44A] font-pixel text-[8px] flex items-center gap-0.5 shadow">
                  <Heart className="w-2.5 h-2.5 fill-[#F4C47C]" />
                  <span>KEEPSAKE</span>
                </div>

                <div className="border-2 border-[#E8A44A] bg-[#2A1A12] shadow-[3px_0_0_#1C110A] overflow-hidden">
                  <PixelImage
                    src={book.coverImage}
                    alt={book.title}
                    fallbackTitle={book.title}
                    spineColor={book.spineColor}
                    aspectClass="aspect-[3/4]"
                  />
                  <div className="p-1.5 bg-[#2A1A12] border-t-2 border-[#754E3B]">
                    <p className="font-serif text-[11px] font-bold text-[#FDF8EE] truncate">
                      {book.title}
                    </p>
                    <div className="flex items-center justify-between text-[9px] text-[#F4C47C] mt-0.5">
                      <span className="truncate">{book.author}</span>
                      <span className="flex items-center gap-0.5 shrink-0">
                        <Star className="w-2.5 h-2.5 fill-[#F4C47C]" />
                        {book.rating || 5}.0
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div
          className="h-5 border-t-2 border-[#1C110A] flex items-center justify-between px-3 sm:px-6 overflow-hidden"
          style={{ backgroundColor: activeTimber.ledgeBg }}
        >
          <span className="w-2 h-2 bg-[#E8A44A] border border-[#1C110A] shrink-0" />
          <span className="font-pixel text-[8px] sm:text-[9px] text-[#F4C47C] tracking-wider uppercase truncate px-2">
            STORIES THAT STAY IN MY HEART LONG AFTER THE FINAL PAGE
          </span>
          <span className="w-2 h-2 bg-[#E8A44A] border border-[#1C110A] shrink-0" />
        </div>
      </section>

      {/* Drawer to promote an existing book from Library onto Favorites Shelf */}
      {showAddFromLibraryDrawer && nonFavoriteBooks.length > 0 && (
        <form
          onSubmit={handlePlaceExistingBookOnFavorites}
          className="pixel-frame bg-[#FDF8EE] p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="flex-1 space-y-1.5">
            <label className="block text-xs font-semibold text-[#2A1A12]">
              Select a Book from Your Collection to Place on the Favorites Shelf
            </label>
            <select
              value={selectedLibraryBookId || nonFavoriteBooks[0]?.id || ''}
              onChange={(e) => setSelectedLibraryBookId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            >
              {nonFavoriteBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — by {b.author} ({b.genre})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddFromLibraryDrawer(false)}
              className="px-3.5 py-2 text-xs font-semibold bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pixel-button bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-[#F4C47C] text-[#F4C47C]" />
              <span>Place on Favorites Shelf</span>
            </button>
          </div>
        </form>
      )}

      {/* 2. Detailed Favorites Keepsake Cards with Edit, Memory Note, Remove from Favorites, or Delete */}
      <div className="pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#DCCBA8] pb-4">
          <div>
            <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
              Beloved Keepsake Volumes ({filteredFavorites.length})
            </h3>
            <p className="text-xs text-[#593A2B]">
              Record why each favorite book means so much to you, edit ratings
              and covers, or open linked journal notes.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#754E3B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search favorite books..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredFavorites.map((book) => {
            const bookQuotesCount = quotes.filter(
              (q) => q.bookId === book.id
            ).length;
            const bookNotesCount = journalEntries.filter(
              (j) => j.bookId === book.id
            ).length;
            const isEditingMemory = editingMemoryBookId === book.id;

            return (
              <article
                key={book.id}
                className="p-4 sm:p-5 bg-[#F6EFE0] border-2 border-[#754E3B] shadow-[3px_3px_0px_#2A1A12] flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div
                    onClick={() => onInspectBook(book.id)}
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

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 bg-[#7A2E38] text-[#F4C47C] font-pixel text-[9px] border border-[#1C110A]">
                        FAVORITE KEEPSAKE
                      </span>

                      {/* Interactive 5-Star Rating */}
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((starVal) => (
                          <button
                            key={starVal}
                            type="button"
                            onClick={() =>
                              onUpdateBook(book.id, { rating: starVal })
                            }
                            className="cursor-pointer"
                            title={`Rate ${starVal} stars`}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                (book.rating || 5) >= starVal
                                  ? 'fill-[#D98A2B] text-[#D98A2B]'
                                  : 'text-[#DCCBA8]'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <h4
                      onClick={() => onInspectBook(book.id)}
                      className="font-serif text-lg font-bold text-[#2A1A12] hover:text-[#7A2E38] cursor-pointer"
                    >
                      {book.title}
                    </h4>
                    <p className="text-xs font-medium text-[#593A2B]">
                      by {book.author} · {book.genre} ·{' '}
                      <span className="tabular-nums">{book.totalPages} pp</span>
                    </p>

                    {/* Favorite Memory / Personal Review */}
                    {isEditingMemory ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={2}
                          value={memoryDraft}
                          onChange={(e) => setMemoryDraft(e.target.value)}
                          placeholder="Write why this book is one of your all-time favorites..."
                          className="w-full p-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                        />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBook(book.id, {
                                favoriteMemory: memoryDraft.trim(),
                                personalReview:
                                  memoryDraft.trim() || book.personalReview,
                              });
                              setEditingMemoryBookId(null);
                            }}
                            className="px-2.5 py-1 text-xs font-semibold bg-[#23422E] text-[#FDF8EE] flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3 h-3" />
                            <span>Save Memory</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMemoryBookId(null)}
                            className="px-2 py-1 text-xs bg-[#EBE0C9] text-[#2A1A12] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => {
                          setEditingMemoryBookId(book.id);
                          setMemoryDraft(
                            book.favoriteMemory ||
                              book.personalReview ||
                              book.notesPreview ||
                              ''
                          );
                        }}
                        className="p-2.5 bg-[#FDF8EE] border border-[#DCCBA8] text-xs text-[#3E271C] italic cursor-pointer hover:border-[#754E3B]"
                        title="Click to edit your personal favorite memory note"
                      >
                        “
                        {book.favoriteMemory ||
                          book.personalReview ||
                          book.notesPreview ||
                          'Click to add a favorite memory or reflection for this keepsake...'}
                        ”
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-[#754E3B]">
                      <span>{bookQuotesCount} Saved Quotes</span>
                      <span>·</span>
                      <span>{bookNotesCount} Journal Notes</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="pt-3 border-t border-[#DCCBA8] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {onOpenJournalForBook && (
                      <button
                        type="button"
                        onClick={() => onOpenJournalForBook(book.id)}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-[#23422E] text-[#FDF8EE] border border-[#1C110A] flex items-center gap-1 cursor-pointer"
                      >
                        <Feather className="w-3 h-3 text-[#F4C47C]" />
                        <span>Journal ({bookNotesCount})</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenFullEditBook(book)}
                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Book</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBook(book.id, { isFavorite: false })
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#593A2B] border border-[#754E3B] cursor-pointer"
                      title="Remove from Favorites shelf (keeps book in My Library)"
                    >
                      Unfavorite
                    </button>

                    {deleteConfirmId === book.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteBook(book.id);
                            setDeleteConfirmId(null);
                          }}
                          className="px-2 py-1.5 text-xs font-bold bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1.5 text-xs bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(book.id)}
                        className="px-2 py-1.5 text-xs font-semibold bg-[#FDF8EE] hover:bg-[#7A2E38] hover:text-[#FDF8EE] text-[#7A2E38] border border-[#754E3B] cursor-pointer"
                        title="Delete book from library"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3. Personal Quote Collection Connected to Your Books */}
      <PersonalQuoteCollection
        books={books}
        quotes={quotes}
        journalEntries={journalEntries}
        onAddQuote={onAddQuote}
        onUpdateQuote={onUpdateQuote}
        onDeleteQuote={onDeleteQuote}
        onInspectBook={onInspectBook}
      />

      {/* 4. Random Book Picker for Re-Reading a Beloved Favorite or Picking from Collection */}
      <RandomBookPicker
        books={books}
        defaultPool="favorites"
        onInspectBook={onInspectBook}
        onUpdateBook={onUpdateBook}
        onOpenJournalForBook={onOpenJournalForBook}
        compact={true}
      />
    </div>
  );
};
