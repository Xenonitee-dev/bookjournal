import React, { useState } from 'react';
import {
  X,
  Star,
  BookOpen,
  Heart,
  Calendar,
  Check,
  Palette,
} from 'lucide-react';
import {
  BookItem,
  BookSpineColor,
  BookStatus,
} from '../../types/readingWorld';
import { BookCoverUploader } from './BookCoverUploader';

interface BookFormModalProps {
  initialBook?: BookItem;
  defaultStatus?: BookStatus;
  defaultFavorite?: boolean;
  onClose: () => void;
  onSave: (bookData: Omit<BookItem, 'id'>, existingId?: string) => void;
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

const GENRE_SUGGESTIONS = [
  'Cozy Fantasy',
  'Slice of Life',
  'Historical Mystery',
  'Literary Fiction',
  'Japanese Essays',
  'Folklore',
  'Sci-Fi & Speculative',
  'Natural History',
  'Biography & Memoir',
  'Poetry',
];

export const BookFormModal: React.FC<BookFormModalProps> = ({
  initialBook,
  defaultStatus = 'reading',
  defaultFavorite = false,
  onClose,
  onSave,
}) => {
  const isEditing = Boolean(initialBook);

  const [title, setTitle] = useState(initialBook?.title || '');
  const [author, setAuthor] = useState(initialBook?.author || '');
  const [genre, setGenre] = useState(initialBook?.genre || 'Cozy Fantasy');
  const [totalPages, setTotalPages] = useState<number>(
    initialBook?.totalPages || 280
  );
  const [currentPage, setCurrentPage] = useState<number>(
    initialBook?.currentPage || 0
  );
  const [status, setStatus] = useState<BookStatus>(
    initialBook?.status || defaultStatus
  );
  const [startedDate, setStartedDate] = useState(
    initialBook?.startedDate || '2026-12-05'
  );
  const [completedDate, setCompletedDate] = useState(
    initialBook?.completedDate || ''
  );
  const [rating, setRating] = useState<number>(initialBook?.rating || 0);
  const [personalReview, setPersonalReview] = useState(
    initialBook?.personalReview ?? initialBook?.notesPreview ?? ''
  );
  const [coverImage, setCoverImage] = useState<string | undefined>(
    initialBook?.coverImage
  );
  const [spineColor, setSpineColor] = useState<BookSpineColor>(
    initialBook?.spineColor || 'forest'
  );
  const [isFavorite, setIsFavorite] = useState<boolean>(
    initialBook?.isFavorite ?? defaultFavorite
  );
  const [isFaceOut, setIsFaceOut] = useState<boolean>(
    initialBook?.isFaceOut ?? Boolean(initialBook?.coverImage || true)
  );

  const handleStatusSelect = (nextStatus: BookStatus) => {
    setStatus(nextStatus);
    if (nextStatus === 'completed') {
      setCurrentPage(totalPages);
      if (!completedDate) {
        setCompletedDate('2026-12-05');
      }
    }
  };

  const handleCoverChange = (newCover: string | undefined) => {
    setCoverImage(newCover);
    if (newCover) {
      setIsFaceOut(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const validTotalPages = Math.max(1, Number(totalPages) || 1);
    const validCurrentPage =
      status === 'completed'
        ? validTotalPages
        : Math.min(validTotalPages, Math.max(0, Number(currentPage) || 0));

    const reviewText = personalReview.trim();

    onSave(
      {
        title: title.trim(),
        author: author.trim() || 'Unknown Author',
        genre: genre.trim() || 'General',
        totalPages: validTotalPages,
        currentPage: validCurrentPage,
        status,
        startedDate: startedDate.trim() || undefined,
        completedDate: completedDate.trim() || undefined,
        rating: rating > 0 ? rating : undefined,
        personalReview: reviewText || undefined,
        notesPreview: reviewText || undefined,
        coverImage,
        spineColor,
        isFavorite,
        isFaceOut,
        createdAt: initialBook?.createdAt || Date.now(),
      },
      initialBook?.id
    );
    onClose();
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
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b-2 border-[#DCCBA8]">
          <div>
            <span className="font-pixel text-[10px] text-[#23422E] uppercase">
              {isEditing
                ? 'EDIT SANCTUARY VOLUME'
                : 'ADD NEW VOLUME TO VIRTUAL BOOKSHELF'}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12]">
              {isEditing ? `Edit "${initialBook?.title}"` : 'Add Book to My Library'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="pixel-button min-h-[40px] min-w-[40px] flex items-center justify-center bg-[#3E271C] text-[#FDF8EE] hover:bg-[#593A2B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Custom Book Cover Upload, Preview, Cropping, Replace & Remove */}
          <div>
            <label className="block font-pixel text-[10px] text-[#593A2B] uppercase mb-2">
              1. Personal Book Cover Image (Upload, Preview & 3:4 Crop)
            </label>
            <BookCoverUploader
              currentCover={coverImage}
              bookTitle={title}
              spineColor={spineColor}
              onChangeCover={handleCoverChange}
            />
          </div>

          {/* 2. Core Book Details: Title, Author, Genre */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Book Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter book title..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Author *
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author name..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Genre
              </label>
              <input
                type="text"
                list="sanctuary-genre-list"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="e.g., Cozy Fantasy"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
              />
              <datalist id="sanctuary-genre-list">
                {GENRE_SUGGESTIONS.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>
          </div>

          {/* 3. Reading Status & Shelf Placement */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1.5">
                Reading Status (Bookshelf)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'reading', label: 'Currently Reading' },
                    { id: 'completed', label: 'Completed' },
                    { id: 'wishlist', label: 'Want to Read' },
                    { id: 'on-hold', label: 'On Hold' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleStatusSelect(item.id)}
                    className={`py-2 px-3 text-xs font-semibold border-2 text-left flex items-center justify-between transition-colors ${
                      status === item.id
                        ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                        : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {status === item.id && (
                      <Check className="w-3.5 h-3.5 text-[#F4C47C]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Favorites & Face-Out Shelf Orientation */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1.5">
                Bookshelf Display Options
              </label>
              <button
                type="button"
                onClick={() => setIsFavorite((prev) => !prev)}
                className={`w-full py-2 px-3 text-xs font-semibold border-2 flex items-center justify-between ${
                  isFavorite
                    ? 'bg-[#7A2E38] text-[#FDF8EE] border-[#1C110A]'
                    : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isFavorite ? 'fill-[#F4C47C] text-[#F4C47C]' : ''
                    }`}
                  />
                  <span>Include on 5. Favorites Shelf</span>
                </span>
                <span>{isFavorite ? 'Yes' : 'No'}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFaceOut((prev) => !prev)}
                className={`w-full py-2 px-3 text-xs font-semibold border-2 flex items-center justify-between ${
                  isFaceOut
                    ? 'bg-[#3E271C] text-[#FDF8EE] border-[#1C110A]'
                    : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-[#F4C47C]" />
                  <span>Show Cover Face-Out on Virtual Shelf</span>
                </span>
                <span>{isFaceOut ? 'Cover Display' : 'Spine Only'}</span>
              </button>
            </div>
          </div>

          {/* 4. Pages, Start Date, Completion Date, and Personal Rating */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-[#F6EFE0] border-2 border-[#DCCBA8]">
            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Total Pages *
              </label>
              <input
                type="number"
                min={1}
                max={5000}
                required
                value={totalPages}
                onChange={(e) => setTotalPages(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Current Page
              </label>
              <input
                type="number"
                min={0}
                max={totalPages}
                value={currentPage}
                onChange={(e) =>
                  setCurrentPage(
                    Math.min(totalPages, Math.max(0, Number(e.target.value)))
                  )
                }
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#7A2E38]" />
                <span>Start Date</span>
              </label>
              <input
                type="text"
                value={startedDate}
                onChange={(e) => setStartedDate(e.target.value)}
                placeholder="e.g., Dec 05, 2026"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#23422E]" />
                <span>Completion Date</span>
              </label>
              <input
                type="text"
                value={completedDate}
                onChange={(e) => setCompletedDate(e.target.value)}
                placeholder="e.g., Dec 20, 2026"
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
              />
            </div>
          </div>

          {/* 5. Personal Star Rating & Spine Color */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-5 p-3.5 bg-[#F6EFE0] border-2 border-[#DCCBA8]">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-2">
                Personal Rating
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star === rating ? 0 : star)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        rating >= star
                          ? 'text-[#D98A2B] fill-[#D98A2B]'
                          : 'text-[#DCCBA8]'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-[#593A2B] ml-1 tabular-nums">
                  {rating > 0 ? `${rating}.0 / 5.0` : 'Unrated'}
                </span>
              </div>
            </div>

            <div className="sm:col-span-7 p-3.5 bg-[#F6EFE0] border-2 border-[#DCCBA8]">
              <label className="block text-xs font-semibold text-[#2A1A12] mb-2 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-[#7A2E38]" />
                <span>Book Spine Color</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {SPINE_COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSpineColor(c.id)}
                    className={`px-2 py-1.5 text-[11px] font-medium border flex items-center gap-1.5 truncate ${
                      spineColor === c.id
                        ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A]'
                        : 'bg-[#FDF8EE] text-[#2A1A12] border-[#DCCBA8]'
                    }`}
                  >
                    <span className={`w-3 h-3 shrink-0 ${c.swatch}`} />
                    <span className="truncate">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 6. Personal Review & Reading Thoughts */}
          <div>
            <label className="block text-xs font-semibold text-[#2A1A12] mb-1.5">
              Personal Review & Reading Notes
            </label>
            <textarea
              rows={4}
              value={personalReview}
              onChange={(e) => setPersonalReview(e.target.value)}
              placeholder="Write your personal review, favorite moments, or reflections on this book..."
              className="w-full p-3 text-xs sm:text-sm bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
            />
          </div>

          {/* Submit Footer */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-[#DCCBA8]">
            <button
              type="button"
              onClick={onClose}
              className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-4 py-2.5 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-6 py-2.5 text-xs sm:text-sm font-semibold"
            >
              {isEditing ? 'Save Changes to Volume' : 'Add Book to My Library'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
