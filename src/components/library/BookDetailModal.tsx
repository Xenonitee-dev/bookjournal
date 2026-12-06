import React, { useState } from 'react';
import {
  X,
  Heart,
  BookOpen,
  Star,
  Bookmark,
  Palette,
  Sparkles,
  Check,
  RotateCcw,
  Edit3,
  Trash2,
  Calendar,
} from 'lucide-react';
import {
  BookItem,
  BookSpineColor,
  BookStatus,
  JournalEntryPreview,
} from '../../types/readingWorld';
import { PixelImage } from '../ui/PixelImage';
import { BookCoverUploader } from './BookCoverUploader';

interface BookDetailModalProps {
  book: BookItem;
  journalEntries?: JournalEntryPreview[];
  onClose: () => void;
  onUpdateBook: (bookId: string, updates: Partial<BookItem>) => void;
  onDeleteBook?: (bookId: string) => void;
  onOpenFullEdit?: (book: BookItem) => void;
  onOpenJournalForBook?: (bookId: string) => void;
  onIncrementProgress: (bookId: string, pages: number) => void;
}

const SPINE_COLOR_OPTIONS: { id: BookSpineColor; label: string; swatch: string }[] = [
  { id: 'forest', label: 'Forest Moss', swatch: 'bg-[#23422E]' },
  { id: 'burgundy', label: 'Wine Burgundy', swatch: 'bg-[#5E2129]' },
  { id: 'chocolate', label: 'Walnut Timber', swatch: 'bg-[#3E271C]' },
  { id: 'gold', label: 'Antique Brass', swatch: 'bg-[#754E3B]' },
  { id: 'navy', label: 'Midnight Ink', swatch: 'bg-[#1E2D3D]' },
  { id: 'plum', label: 'Elderberry Plum', swatch: 'bg-[#4A253B]' },
  { id: 'terracotta', label: 'Kiln Terracotta', swatch: 'bg-[#7C3A27]' },
  { id: 'sage', label: 'Herbal Sage', swatch: 'bg-[#35523E]' },
];

const SHELF_STATUS_OPTIONS: { id: BookStatus; label: string }[] = [
  { id: 'reading', label: 'Currently Reading' },
  { id: 'completed', label: 'Completed' },
  { id: 'wishlist', label: 'Want to Read' },
  { id: 'on-hold', label: 'On Hold' },
];

export const BookDetailModal: React.FC<BookDetailModalProps> = ({
  book,
  journalEntries = [],
  onClose,
  onUpdateBook,
  onDeleteBook,
  onOpenFullEdit,
  onOpenJournalForBook,
  onIncrementProgress,
}) => {
  const bookNotes = journalEntries.filter(
    (entry) => entry.bookId === book.id || entry.bookTitle === book.title
  );
  const [reviewDraft, setReviewDraft] = useState(
    book.personalReview ?? book.notesPreview ?? ''
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showCoverManager, setShowCoverManager] = useState(false);

  const progressPercent = Math.min(
    100,
    Math.round((book.currentPage / Math.max(1, book.totalPages)) * 100)
  );

  const triggerSaved = (msg: string) => {
    setSavedNotice(msg);
    window.setTimeout(() => setSavedNotice(null), 2400);
  };

  const handleStatusChange = (newStatus: BookStatus) => {
    const updates: Partial<BookItem> = { status: newStatus };
    if (newStatus === 'completed') {
      updates.currentPage = book.totalPages;
      updates.completedDate = book.completedDate || '2026-12-05';
      updates.rating = book.rating || 5;
    } else if (newStatus === 'reading' && !book.startedDate) {
      updates.startedDate = '2026-12-05';
    }
    onUpdateBook(book.id, updates);
    const label = SHELF_STATUS_OPTIONS.find((s) => s.id === newStatus)?.label;
    triggerSaved(`Moved volume to "${label}" shelf!`);
  };

  const handleSaveReview = () => {
    onUpdateBook(book.id, {
      personalReview: reviewDraft,
      notesPreview: reviewDraft,
    });
    triggerSaved('Personal review saved to volume!');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FDF8EE] text-[#2A1A12] border-4 border-[#2A1A12] shadow-[6px_6px_0px_#1C110A] p-5 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Wooden Header Strip */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 mb-5 border-b-2 border-[#DCCBA8]">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#754E3B] mb-1">
              <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                EX LIBRIS · VOLUME DETAILS
              </span>
              <span aria-hidden="true">·</span>
              <span>{book.genre}</span>
              {book.startedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Started {book.startedDate}</span>
                </>
              )}
              {book.completedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Completed {book.completedDate}</span>
                </>
              )}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12]">
              {book.title}
            </h2>
            <p className="text-sm font-medium text-[#593A2B]">by {book.author}</p>
          </div>

          <div className="flex items-center gap-2">
            {onOpenFullEdit && (
              <button
                type="button"
                onClick={() => onOpenFullEdit(book)}
                className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-3 py-2 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>Edit Details</span>
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close book details"
              className="pixel-button min-h-[38px] min-w-[38px] flex items-center justify-center bg-[#3E271C] text-[#FDF8EE] hover:bg-[#593A2B]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Status Feedback Toast */}
        {savedNotice && (
          <div className="mb-4 p-3 bg-[#23422E] text-[#FDF8EE] border-2 border-[#1C110A] text-xs font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#F4C47C] shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Main Book Inspection Split */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
          {/* Left Column: Pixel Cover, Cover Upload/Crop Toggle & Shelf Orientation */}
          <div className="sm:col-span-4 space-y-3">
            <div className="w-full border-2 border-[#2A1A12] shadow-[3px_3px_0px_#2A1A12]">
              <PixelImage
                src={book.coverImage}
                alt={book.title}
                fallbackTitle={book.title}
                spineColor={book.spineColor}
                aspectClass="aspect-[3/4]"
              />
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowCoverManager((prev) => !prev)}
                className="w-full pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>
                  {showCoverManager
                    ? 'Hide Cover Studio'
                    : book.coverImage
                    ? 'Crop / Replace / Remove Cover'
                    : 'Upload Book Cover Photo'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextFav = !book.isFavorite;
                  onUpdateBook(book.id, { isFavorite: nextFav });
                  triggerSaved(
                    nextFav
                      ? 'Added to Favorites shelf!'
                      : 'Removed from Favorites shelf.'
                  );
                }}
                className={`w-full pixel-button py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  book.isFavorite
                    ? 'bg-[#7A2E38] text-[#FDF8EE]'
                    : 'bg-[#F6EFE0] text-[#2A1A12]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    book.isFavorite ? 'fill-[#F4C47C] text-[#F4C47C]' : ''
                  }`}
                />
                <span>
                  {book.isFavorite ? 'On Favorites Shelf' : 'Add to Favorites'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextFaceOut = !book.isFaceOut;
                  onUpdateBook(book.id, { isFaceOut: nextFaceOut });
                  triggerSaved(
                    nextFaceOut
                      ? 'Turned volume face-out to display cover on shelf!'
                      : 'Turned volume spine-out on shelf.'
                  );
                }}
                className="w-full pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#593A2B]" />
                <span>
                  {book.isFaceOut ? 'Showing Front Cover' : 'Showing Book Spine'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Cover Studio (when toggled), Shelf Assignment, Bookmark Progress, Dates & Review */}
          <div className="sm:col-span-8 space-y-5">
            {showCoverManager && (
              <div className="p-3 bg-[#EBE0C9] border-2 border-[#3E271C] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-pixel text-[10px] text-[#2A1A12] uppercase">
                    BOOK COVER STUDIO (UPLOAD, CROP, REPLACE, REMOVE)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCoverManager(false)}
                    className="text-xs font-semibold text-[#7A2E38] underline"
                  >
                    Done
                  </button>
                </div>
                <BookCoverUploader
                  currentCover={book.coverImage}
                  bookTitle={book.title}
                  spineColor={book.spineColor}
                  onChangeCover={(newCover) => {
                    onUpdateBook(book.id, {
                      coverImage: newCover,
                      isFaceOut: newCover ? true : book.isFaceOut,
                    });
                    triggerSaved(
                      newCover
                        ? 'Updated book cover across your entire library!'
                        : 'Removed custom book cover.'
                    );
                  }}
                />
              </div>
            )}

            {/* Move Between Shelves */}
            <div className="space-y-2">
              <label className="block font-pixel text-[10px] text-[#593A2B] uppercase">
                1. Reading Status & Bookshelf Placement
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SHELF_STATUS_OPTIONS.map((option) => {
                  const active = book.status === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleStatusChange(option.id)}
                      className={`py-2 px-3 text-xs font-semibold border-2 text-left flex items-center justify-between transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A] shadow-[2px_2px_0px_#1C110A]'
                          : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B] hover:bg-[#EBE0C9]'
                      }`}
                    >
                      <span>{option.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#F4C47C]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bookmark, Direct Page Input & Star Rating */}
            <div className="p-4 bg-[#F6EFE0] border-2 border-[#DCCBA8] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <div className="flex items-center gap-2">
                  <Bookmark className="w-3.5 h-3.5 text-[#7A2E38]" />
                  <span className="font-semibold text-[#2A1A12]">Page</span>
                  <input
                    type="number"
                    min={0}
                    max={book.totalPages}
                    value={book.currentPage}
                    onChange={(e) => {
                      const nextVal = Math.min(
                        book.totalPages,
                        Math.max(0, Number(e.target.value) || 0)
                      );
                      onUpdateBook(book.id, { currentPage: nextVal });
                    }}
                    className="w-16 px-2 py-0.5 bg-[#FDF8EE] border border-[#754E3B] text-center font-semibold"
                  />
                  <span>of {book.totalPages}</span>
                </div>
                <span className="font-pixel text-[10px] text-[#23422E]">
                  {progressPercent}% COMPLETE
                </span>
              </div>

              <div className="w-full h-3 bg-[#EBE0C9] border-2 border-[#3E271C]">
                <div
                  className="h-full bg-[#23422E] transition-all duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onIncrementProgress(book.id, 10);
                      triggerSaved('Logged +10 pages read!');
                    }}
                    className="pixel-button bg-[#23422E] text-[#FDF8EE] px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  >
                    +10 Pages
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onIncrementProgress(book.id, 25);
                      triggerSaved('Logged +25 pages read!');
                    }}
                    className="pixel-button bg-[#3E271C] text-[#FDF8EE] px-3 py-1.5 text-xs font-semibold whitespace-nowrap"
                  >
                    +25 Pages
                  </button>
                </div>

                {/* Personal Star Rating */}
                <div className="flex items-center gap-1">
                  <span className="text-xs text-[#593A2B] mr-1">
                    Personal Rating:
                  </span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => {
                        onUpdateBook(book.id, { rating: star });
                        triggerSaved(`Rated ${star}.0 stars!`);
                      }}
                      aria-label={`Rate ${star} stars`}
                      className="p-0.5 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          (book.rating || 0) >= star
                            ? 'text-[#D98A2B] fill-[#D98A2B]'
                            : 'text-[#DCCBA8]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Date & Completion Date Quick Editors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-[#DCCBA8] text-xs">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#7A2E38] shrink-0" />
                  <span className="text-[#593A2B] whitespace-nowrap">Start Date:</span>
                  <input
                    type="text"
                    value={book.startedDate || ''}
                    placeholder="Not set"
                    onChange={(e) =>
                      onUpdateBook(book.id, { startedDate: e.target.value })
                    }
                    className="flex-1 min-w-0 px-2 py-1 bg-[#FDF8EE] border border-[#DCCBA8]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-[#23422E] shrink-0" />
                  <span className="text-[#593A2B] whitespace-nowrap">Completed:</span>
                  <input
                    type="text"
                    value={book.completedDate || ''}
                    placeholder="Not set"
                    onChange={(e) =>
                      onUpdateBook(book.id, { completedDate: e.target.value })
                    }
                    className="flex-1 min-w-0 px-2 py-1 bg-[#FDF8EE] border border-[#DCCBA8]"
                  />
                </div>
              </div>
            </div>

            {/* Book Spine Binding Color Customizer */}
            <div className="space-y-2">
              <label className="block font-pixel text-[10px] text-[#593A2B] uppercase flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#7A2E38]" />
                <span>2. Book Spine Binding Color</span>
              </label>
              <div className="grid grid-cols-4 gap-2">
                {SPINE_COLOR_OPTIONS.map((c) => {
                  const selected = book.spineColor === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onUpdateBook(book.id, { spineColor: c.id });
                        triggerSaved(`Changed spine binding to ${c.label}!`);
                      }}
                      className={`p-2 text-xs font-medium border-2 flex items-center gap-2 transition-colors truncate ${
                        selected
                          ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                          : 'bg-[#F6EFE0] text-[#2A1A12] border-[#DCCBA8] hover:border-[#754E3B]'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 shrink-0 border border-black/40 ${c.swatch}`}
                      />
                      <span className="truncate text-[11px]">{c.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Review & Reading Reflections */}
            <div className="space-y-2">
              <label className="block font-pixel text-[10px] text-[#593A2B] uppercase flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#23422E]" />
                <span>3. Personal Review & Reading Reflections</span>
              </label>
              <textarea
                rows={3}
                value={reviewDraft}
                onChange={(e) => setReviewDraft(e.target.value)}
                placeholder="Write your personal review, favorite quotes, or reflections..."
                className="w-full p-3 text-xs sm:text-sm bg-[#F6EFE0] text-[#2A1A12] border-2 border-[#754E3B] focus:outline-none focus:border-[#23422E]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {onDeleteBook && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onDeleteBook(book.id);
                    }}
                    className="px-3 py-2 text-xs font-semibold text-[#7A2E38] hover:text-[#5E2129] flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Book</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveReview}
                  className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-4 py-2 text-xs font-semibold whitespace-nowrap ml-auto"
                >
                  Save Personal Review
                </button>
              </div>
            </div>

            {/* Connected Reading Journal Notes for this Volume */}
            <div className="p-4 bg-[#F6EFE0] border-2 border-[#754E3B] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                  4. CONNECTED READING JOURNAL NOTES ({bookNotes.length})
                </span>
                {onOpenJournalForBook && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenJournalForBook(book.id);
                    }}
                    className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] px-3 py-1 text-[11px] font-semibold whitespace-nowrap"
                  >
                    Open in Reading Journal
                  </button>
                )}
              </div>

              {bookNotes.length === 0 ? (
                <p className="text-xs text-[#593A2B]">
                  No journal notes recorded for this volume yet. Open the Reading
                  Journal to record chapter notes, favorite quotes, or plot theories!
                </p>
              ) : (
                <ul className="space-y-2 max-h-36 overflow-y-auto pr-1">
                  {bookNotes.map((note) => (
                    <li
                      key={note.id}
                      className="p-2.5 bg-[#FDF8EE] border border-[#DCCBA8] text-xs space-y-0.5"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#754E3B]">
                        <span className="font-semibold text-[#23422E]">
                          {note.pageOrChapter || note.chapterLabel}
                        </span>
                        <span className="tabular-nums">{note.date}</span>
                      </div>
                      <p className="font-serif font-bold text-[#2A1A12]">
                        {note.title || note.chapterLabel}
                      </p>
                      <p className="text-[#593A2B] line-clamp-2">
                        {note.content || note.excerpt}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
