import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Plus,
  BookOpen,
  Search,
  Pencil,
  Trash2,
  Heart,
  ArrowRight,
  Bookmark,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import {
  BookItem,
  BookSpineColor,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { BOOKSHELF_TIMBER_STYLES } from '../../data/worldCustomizationCatalog';
import { PixelBookshelfDecorStrip } from '../customize/PixelPropSprite';
import { PixelImage } from '../ui/PixelImage';
import { RandomBookPicker } from './RandomBookPicker';

interface WishlistSanctuarySuiteProps {
  books: BookItem[];
  worldCustomization?: WorldCustomizationConfig;
  onAddBook: (newBook: Omit<BookItem, 'id'>) => string;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onDeleteBook: (bookId: string) => void;
  onInspectBook: (bookId: string) => void;
  onOpenFullEditBook: (book: BookItem) => void;
  onOpenAddBookWithCover: () => void;
  onOpenJournalForBook?: (bookId: string) => void;
}

const PRIORITY_BADGES: Record<
  NonNullable<BookItem['wishlistPriority']>,
  { label: string; bg: string }
> = {
  high: {
    label: 'High Priority · Next Up',
    bg: 'bg-[#7A2E38] text-[#FDF8EE] border-[#E8A44A]',
  },
  medium: {
    label: 'Anticipated Read',
    bg: 'bg-[#23422E] text-[#F4C47C] border-[#E8A44A]',
  },
  'cozy-someday': {
    label: 'Rainy Someday Shelf',
    bg: 'bg-[#3E271C] text-[#DCCBA8] border-[#754E3B]',
  },
};

export const WishlistSanctuarySuite: React.FC<WishlistSanctuarySuiteProps> = ({
  books,
  worldCustomization,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
  onInspectBook,
  onOpenFullEditBook,
  onOpenAddBookWithCover,
  onOpenJournalForBook,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<
    'all' | NonNullable<BookItem['wishlistPriority']>
  >('all');
  const [showQuickAddForm, setShowQuickAddForm] = useState<boolean>(false);
  const [quickTitle, setQuickTitle] = useState<string>('');
  const [quickAuthor, setQuickAuthor] = useState<string>('');
  const [quickGenre, setQuickGenre] = useState<string>('Cozy Fantasy');
  const [quickPages, setQuickPages] = useState<number>(300);
  const [quickPriority, setQuickPriority] =
    useState<NonNullable<BookItem['wishlistPriority']>>('high');
  const [quickReason, setQuickReason] = useState<string>('');
  const [quickSpineColor, setQuickSpineColor] =
    useState<BookSpineColor>('forest');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  const activeTimber =
    BOOKSHELF_TIMBER_STYLES.find(
      (t) => t.id === worldCustomization?.bookshelfTimber
    ) || BOOKSHELF_TIMBER_STYLES[0];

  const wishlistBooks = useMemo(
    () => books.filter((b) => b.status === 'wishlist'),
    [books]
  );

  const filteredWishlist = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return wishlistBooks.filter((b) => {
      const bookPriority = b.wishlistPriority || 'medium';
      if (priorityFilter !== 'all' && bookPriority !== priorityFilter) {
        return false;
      }
      if (q) {
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchAuthor = b.author.toLowerCase().includes(q);
        const matchGenre = b.genre.toLowerCase().includes(q);
        const matchNotes = (
          b.wishlistReason ||
          b.personalReview ||
          b.notesPreview ||
          ''
        )
          .toLowerCase()
          .includes(q);
        if (!matchTitle && !matchAuthor && !matchGenre && !matchNotes) {
          return false;
        }
      }
      return true;
    });
  }, [wishlistBooks, priorityFilter, searchQuery]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || !quickAuthor.trim()) return;

    onAddBook({
      title: quickTitle.trim(),
      author: quickAuthor.trim(),
      genre: quickGenre.trim() || 'Cozy Fiction',
      totalPages: Math.max(1, Number(quickPages) || 280),
      currentPage: 0,
      status: 'wishlist',
      spineColor: quickSpineColor,
      wishlistPriority: quickPriority,
      wishlistReason: quickReason.trim() || undefined,
      notesPreview:
        quickReason.trim() || 'Added to my personal Want to Read wishlist.',
      personalReview: quickReason.trim() || '',
      isFavorite: false,
      isFaceOut: true,
    });

    setBannerMessage(
      `Added "${quickTitle.trim()}" to your Want to Read Wishlist shelf!`
    );
    setQuickTitle('');
    setQuickAuthor('');
    setQuickReason('');
    setShowQuickAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Interactive Random Book Picker (Connected to Wishlist & Full Collection) */}
      <RandomBookPicker
        books={books}
        defaultPool="wishlist"
        onInspectBook={onInspectBook}
        onUpdateBook={onUpdateBook}
        onOpenJournalForBook={onOpenJournalForBook}
      />

      {/* 2. Wooden Wishlist Shelf Showcase */}
      <section
        aria-label="Want to Read Wooden Shelf"
        className="border-4 shadow-[5px_5px_0px_#1C110A] overflow-hidden"
        style={{
          backgroundColor: activeTimber.outerBg,
          borderColor: activeTimber.borderHex,
        }}
      >
        <div className="wood-beam-header px-5 py-3.5 border-b-4 border-[#1C110A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-pixel text-[10px] px-2.5 py-1 bg-[#7A2E38] text-[#FDF8EE] border border-[#E8A44A]">
              SHELF III · WANT TO READ WISHLIST
            </span>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#FDF8EE]">
                Anticipated Volumes Waiting for a Rainy Evening (
                {wishlistBooks.length})
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowQuickAddForm((prev) => !prev)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#2A1A12] hover:bg-[#3E271C] text-[#F4C47C] border border-[#E8A44A] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Quick Add Wishlist Entry</span>
            </button>
            <button
              type="button"
              onClick={onOpenAddBookWithCover}
              className="px-3 py-1.5 text-xs font-semibold bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border border-[#E8A44A] flex items-center gap-1.5 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#F4C47C]" />
              <span>+ Add with Uploaded Cover</span>
            </button>
          </div>
        </div>

        <PixelBookshelfDecorStrip
          decorations={worldCustomization?.bookshelfDecorations || []}
        />

        {/* Visual Wooden Shelf Row of Wishlist Covers */}
        <div
          className="px-4 sm:px-6 pt-6 pb-2 min-h-[195px] flex flex-wrap items-end gap-3.5 sm:gap-4"
          style={{ backgroundColor: activeTimber.recessBg }}
        >
          {wishlistBooks.length === 0 ? (
            <div className="w-full py-10 text-center text-xs text-[#DCCBA8]">
              Your Wishlist shelf is ready for future stories. Click “Quick Add
              Wishlist Entry” above to add a book you want to read!
            </div>
          ) : (
            wishlistBooks.map((book) => (
              <div
                key={`shelf-wish-${book.id}`}
                onClick={() => onInspectBook(book.id)}
                className="group relative shrink-0 w-24 sm:w-28 cursor-pointer transition-transform hover:-translate-y-2"
              >
                <div className="border-2 border-[#1C110A] bg-[#2A1A12] shadow-[3px_0_0_#1C110A] overflow-hidden">
                  <PixelImage
                    src={book.coverImage}
                    alt={book.title}
                    fallbackTitle={book.title}
                    spineColor={book.spineColor}
                    aspectClass="aspect-[3/4]"
                  />
                  <div className="p-1.5 bg-[#2A1A12] border-t border-[#754E3B]">
                    <p className="font-serif text-[11px] font-bold text-[#FDF8EE] truncate">
                      {book.title}
                    </p>
                    <p className="text-[9px] text-[#F4C47C] truncate">
                      {book.author}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div
          className="h-4 border-t-2 border-[#1C110A]"
          style={{ backgroundColor: activeTimber.ledgeBg }}
        />
      </section>

      {bannerMessage && (
        <div className="pixel-frame bg-[#23422E] text-[#FDF8EE] px-4 py-3 text-xs flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F4C47C]" />
            {bannerMessage}
          </span>
          <button
            type="button"
            onClick={() => setBannerMessage(null)}
            className="text-[#F4C47C] underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 3. Quick Add Wishlist Form Drawer */}
      {showQuickAddForm && (
        <form
          onSubmit={handleQuickAddSubmit}
          className="pixel-frame bg-[#FDF8EE] p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-2.5">
            <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
              Add a Book to Your Wishlist
            </h4>
            <button
              type="button"
              onClick={onOpenAddBookWithCover}
              className="text-xs font-semibold text-[#23422E] underline cursor-pointer"
            >
              Want to upload a photo cover too? Open Full Book Adder →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Book Title *
              </label>
              <input
                type="text"
                required
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="e.g., The Midnight Bookbinder"
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Author *
              </label>
              <input
                type="text"
                required
                value={quickAuthor}
                onChange={(e) => setQuickAuthor(e.target.value)}
                placeholder="e.g., Clara V. Thorne"
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Genre
                </label>
                <input
                  type="text"
                  value={quickGenre}
                  onChange={(e) => setQuickGenre(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Est. Pages
                </label>
                <input
                  type="number"
                  min={1}
                  value={quickPages}
                  onChange={(e) => setQuickPages(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Reading Priority
              </label>
              <select
                value={quickPriority}
                onChange={(e) =>
                  setQuickPriority(
                    e.target.value as NonNullable<BookItem['wishlistPriority']>
                  )
                }
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
              >
                <option value="high">High Priority · Read Next</option>
                <option value="medium">Anticipated Read</option>
                <option value="cozy-someday">Rainy Someday Shelf</option>
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Why I Want to Read This / Where I Found It
              </label>
              <input
                type="text"
                value={quickReason}
                onChange={(e) => setQuickReason(e.target.value)}
                placeholder="e.g., Spotted in a cozy second-hand bookshop..."
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Spine Color
              </label>
              <select
                value={quickSpineColor}
                onChange={(e) =>
                  setQuickSpineColor(e.target.value as BookSpineColor)
                }
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
              >
                <option value="forest">Forest Green</option>
                <option value="burgundy">Muted Burgundy</option>
                <option value="chocolate">Chocolate Walnut</option>
                <option value="gold">Antique Gold</option>
                <option value="navy">Midnight Navy</option>
                <option value="plum">Twilight Plum</option>
                <option value="terracotta">Terracotta</option>
                <option value="sage">Botanical Sage</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowQuickAddForm(false)}
              className="px-4 py-2 text-xs font-semibold bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-[#F4C47C]" />
              <span>Save to Wishlist Shelf</span>
            </button>
          </div>
        </form>
      )}

      {/* 4. Filter & Search Wishlist Ledger */}
      <div className="pixel-frame bg-[#FDF8EE] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b-2 border-[#DCCBA8] pb-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#754E3B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your Wishlist by title, author, genre, or note..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[#593A2B] flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#7A2E38]" />
              Priority:
            </span>
            {(
              [
                { id: 'all', label: `All (${wishlistBooks.length})` },
                { id: 'high', label: 'High Priority' },
                { id: 'medium', label: 'Anticipated' },
                { id: 'cozy-someday', label: 'Rainy Someday' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPriorityFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  priorityFilter === tab.id
                    ? 'bg-[#2A1A12] text-[#F4C47C] border-[#E8A44A]'
                    : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Wishlist Cards Grid */}
        {filteredWishlist.length === 0 ? (
          <div className="p-8 text-center bg-[#F6EFE0] border-2 border-dashed border-[#754E3B] space-y-2">
            <Bookmark className="w-6 h-6 text-[#7A2E38] mx-auto" />
            <p className="font-serif text-base font-bold text-[#2A1A12]">
              No Wishlist books match this filter.
            </p>
            <button
              type="button"
              onClick={() => setShowQuickAddForm(true)}
              className="pixel-button bg-[#23422E] text-[#FDF8EE] px-4 py-1.5 text-xs font-semibold"
            >
              + Add a Book to Your Wishlist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredWishlist.map((book) => {
              const priorityKey = book.wishlistPriority || 'medium';
              const priorityBadge = PRIORITY_BADGES[priorityKey];

              return (
                <article
                  key={book.id}
                  className="p-4 sm:p-5 bg-[#F6EFE0] border-2 border-[#754E3B] shadow-[3px_3px_0px_#2A1A12] flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div
                      onClick={() => onInspectBook(book.id)}
                      className="w-24 shrink-0 border-2 border-[#2A1A12] shadow-[2px_2px_0px_#2A1A12] cursor-pointer hover:-translate-y-1 transition-transform"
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
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`px-2 py-0.5 font-pixel text-[9px] border ${priorityBadge.bg}`}
                        >
                          {priorityBadge.label}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBook(book.id, {
                              isFavorite: !book.isFavorite,
                            })
                          }
                          title="Mark as Favorite Keepsake"
                          className="text-[#7A2E38] hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              book.isFavorite ? 'fill-[#7A2E38]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      <h4
                        onClick={() => onInspectBook(book.id)}
                        className="font-serif text-lg font-bold text-[#2A1A12] hover:text-[#7A2E38] cursor-pointer"
                      >
                        {book.title}
                      </h4>
                      <p className="text-xs font-medium text-[#593A2B]">
                        by {book.author} · {book.genre} ·{' '}
                        <span className="tabular-nums">
                          {book.totalPages} pages
                        </span>
                      </p>

                      {(book.wishlistReason ||
                        book.personalReview ||
                        book.notesPreview) && (
                        <p className="text-xs text-[#3E271C] italic bg-[#FDF8EE] p-2.5 border border-[#DCCBA8]">
                          “
                          {book.wishlistReason ||
                            book.personalReview ||
                            book.notesPreview}
                          ”
                        </p>
                      )}

                      {/* Quick Priority Switcher */}
                      <div className="pt-1 flex items-center gap-1.5">
                        <span className="text-[11px] text-[#754E3B]">
                          Priority:
                        </span>
                        {(
                          [
                            { id: 'high', label: 'High' },
                            { id: 'medium', label: 'Medium' },
                            { id: 'cozy-someday', label: 'Someday' },
                          ] as const
                        ).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              onUpdateBook(book.id, { wishlistPriority: p.id })
                            }
                            className={`px-2 py-0.5 text-[10px] font-semibold border cursor-pointer ${
                              priorityKey === p.id
                                ? 'bg-[#2A1A12] text-[#F4C47C] border-[#1C110A]'
                                : 'bg-[#FDF8EE] text-[#593A2B] border-[#DCCBA8]'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Start Reading Now, Edit, Delete */}
                  <div className="pt-3 border-t border-[#DCCBA8] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateBook(book.id, {
                          status: 'reading',
                          startedDate: 'Dec 05, 2026',
                        });
                        setBannerMessage(
                          `Moved "${book.title}" from Wishlist to your Currently Reading shelf!`
                        );
                      }}
                      className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Start Reading Now</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#F4C47C]" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenFullEditBook(book)}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit / Cover</span>
                      </button>

                      {deleteConfirmId === book.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteBook(book.id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-2.5 py-1.5 text-xs font-bold bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] cursor-pointer"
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
                          className="px-2.5 py-1.5 text-xs font-semibold bg-[#FDF8EE] hover:bg-[#7A2E38] hover:text-[#FDF8EE] text-[#7A2E38] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
