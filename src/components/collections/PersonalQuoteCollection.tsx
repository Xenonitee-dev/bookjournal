import React, { useState, useMemo } from 'react';
import {
  Quote,
  Plus,
  Heart,
  Pencil,
  Trash2,
  BookOpen,
  Search,
  Sparkles,
  Dices,
  Check,
  X,
} from 'lucide-react';
import {
  BookItem,
  JournalEntryPreview,
  PersonalQuoteItem,
} from '../../types/readingWorld';

interface PersonalQuoteCollectionProps {
  books: BookItem[];
  quotes: PersonalQuoteItem[];
  journalEntries?: JournalEntryPreview[];
  onAddQuote: (quote: Omit<PersonalQuoteItem, 'id' | 'createdAt'>) => string;
  onUpdateQuote: (id: string, updates: Partial<PersonalQuoteItem>) => void;
  onDeleteQuote: (id: string) => void;
  onInspectBook: (bookId: string) => void;
  defaultBookFilterId?: string;
}

export const PersonalQuoteCollection: React.FC<
  PersonalQuoteCollectionProps
> = ({
  books,
  quotes,
  onAddQuote,
  onUpdateQuote,
  onDeleteQuote,
  onInspectBook,
  defaultBookFilterId = 'all',
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [bookFilterId, setBookFilterId] = useState<string>(defaultBookFilterId);
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [spotlightQuoteId, setSpotlightQuoteId] = useState<string | null>(
    quotes[0]?.id || null
  );

  // Add / Edit Form State
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [formBookId, setFormBookId] = useState<string>(books[0]?.id || '');
  const [formQuoteText, setFormQuoteText] = useState<string>('');
  const [formSpeaker, setFormSpeaker] = useState<string>('');
  const [formPageRef, setFormPageRef] = useState<string>('');
  const [formNote, setFormNote] = useState<string>('');
  const [formTag, setFormTag] = useState<string>('Memorable Passage');
  const [formIsFavorite, setFormIsFavorite] = useState<boolean>(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return quotes.filter((item) => {
      if (bookFilterId !== 'all' && item.bookId !== bookFilterId) return false;
      if (favoritesOnly && !item.isFavorite) return false;
      if (q) {
        const matchesQuote = item.quoteText.toLowerCase().includes(q);
        const matchesBook = item.bookTitle.toLowerCase().includes(q);
        const matchesAuthor = item.bookAuthor.toLowerCase().includes(q);
        const matchesSpeaker = (item.speakerOrCharacter || '')
          .toLowerCase()
          .includes(q);
        const matchesTag = (item.tag || '').toLowerCase().includes(q);
        const matchesNote = (item.personalNote || '').toLowerCase().includes(q);
        if (
          !matchesQuote &&
          !matchesBook &&
          !matchesAuthor &&
          !matchesSpeaker &&
          !matchesTag &&
          !matchesNote
        ) {
          return false;
        }
      }
      return true;
    });
  }, [quotes, bookFilterId, favoritesOnly, searchQuery]);

  const spotlightQuote = useMemo(() => {
    return (
      quotes.find((q) => q.id === spotlightQuoteId) ||
      filteredQuotes[0] ||
      quotes[0] ||
      null
    );
  }, [quotes, spotlightQuoteId, filteredQuotes]);

  const handleOpenAddForm = () => {
    setEditingQuoteId(null);
    setFormBookId(
      bookFilterId !== 'all' ? bookFilterId : books[0]?.id || ''
    );
    setFormQuoteText('');
    setFormSpeaker('');
    setFormPageRef('');
    setFormNote('');
    setFormTag('Comfort & Wisdom');
    setFormIsFavorite(true);
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (quote: PersonalQuoteItem) => {
    setEditingQuoteId(quote.id);
    setFormBookId(quote.bookId);
    setFormQuoteText(quote.quoteText);
    setFormSpeaker(quote.speakerOrCharacter || '');
    setFormPageRef(quote.pageOrChapter || '');
    setFormNote(quote.personalNote || '');
    setFormTag(quote.tag || 'Memorable Passage');
    setFormIsFavorite(quote.isFavorite);
    setIsFormOpen(true);
  };

  const handleSaveQuoteForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQuoteText.trim()) return;

    const targetBook =
      books.find((b) => b.id === formBookId) || books[0];
    const cleanText = formQuoteText.trim().replace(/^["“]|["”]$/g, '');

    if (editingQuoteId) {
      onUpdateQuote(editingQuoteId, {
        bookId: targetBook?.id || formBookId,
        bookTitle: targetBook?.title || 'Personal Library Volume',
        bookAuthor: targetBook?.author || 'Unknown Author',
        quoteText: cleanText,
        speakerOrCharacter: formSpeaker.trim() || undefined,
        pageOrChapter: formPageRef.trim() || undefined,
        personalNote: formNote.trim() || undefined,
        tag: formTag.trim() || undefined,
        isFavorite: formIsFavorite,
      });
    } else {
      const createdId = onAddQuote({
        bookId: targetBook?.id || formBookId,
        bookTitle: targetBook?.title || 'Personal Library Volume',
        bookAuthor: targetBook?.author || 'Unknown Author',
        quoteText: cleanText,
        speakerOrCharacter: formSpeaker.trim() || undefined,
        pageOrChapter: formPageRef.trim() || undefined,
        personalNote: formNote.trim() || undefined,
        tag: formTag.trim() || undefined,
        isFavorite: formIsFavorite,
        dateAdded: '2026-12-05',
      });
      setSpotlightQuoteId(createdId);
    }

    setIsFormOpen(false);
    setEditingQuoteId(null);
  };

  const handleDrawRandomQuote = () => {
    if (quotes.length === 0) return;
    const pool =
      quotes.length > 1 && spotlightQuote
        ? quotes.filter((q) => q.id !== spotlightQuote.id)
        : quotes;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setSpotlightQuoteId(picked.id);
    }
  };

  return (
    <section
      aria-label="Personal Quote Collection"
      className="space-y-5"
    >
      {/* Top Quote Treasury Header & Spotlight Quote of the Evening */}
      <div className="pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#DCCBA8] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#7A2E38] mb-1">
              <Quote className="w-3.5 h-3.5" />
              <span className="font-pixel text-[10px] uppercase tracking-wider">
                PERSONAL QUOTE COLLECTION · TREASURED LINES
              </span>
            </div>
            <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
              My Personal Quote Collection ({quotes.length} Saved Quotes)
            </h3>
            <p className="text-xs text-[#593A2B]">
              Cherished lines, dialogue, and passages connected directly to the
              books on your shelves.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {quotes.length > 1 && (
              <button
                type="button"
                onClick={handleDrawRandomQuote}
                className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Dices className="w-3.5 h-3.5 text-[#7A2E38]" />
                <span>Random Quote</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#F4C47C]" />
              <span>+ Add New Quote</span>
            </button>
          </div>
        </div>

        {/* Featured Parchment Quote Plaque */}
        {spotlightQuote && (
          <div className="p-4 sm:p-5 bg-[#2A1A12] text-[#FDF8EE] border-2 border-[#E8A44A] shadow-[4px_4px_0px_#1C110A] relative">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-pixel text-[10px] text-[#F4C47C] uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E8A44A]" />
                LANTERN SPOTLIGHT QUOTE
              </span>
              {spotlightQuote.tag && (
                <span className="px-2 py-0.5 bg-[#23422E] text-[#F4C47C] font-pixel text-[9px] border border-[#E8A44A]">
                  {spotlightQuote.tag}
                </span>
              )}
            </div>

            <blockquote className="font-serif text-lg sm:text-xl italic text-[#FDF8EE] leading-relaxed">
              “{spotlightQuote.quoteText}”
            </blockquote>

            <div className="mt-3 pt-2.5 border-t border-[#593A2B] flex flex-wrap items-center justify-between gap-2 text-xs text-[#DCCBA8]">
              <div className="flex flex-wrap items-center gap-2">
                {spotlightQuote.speakerOrCharacter && (
                  <span className="font-semibold text-[#F4C47C]">
                    — {spotlightQuote.speakerOrCharacter}
                  </span>
                )}
                <span>in</span>
                <button
                  type="button"
                  onClick={() => onInspectBook(spotlightQuote.bookId)}
                  className="font-serif font-bold text-[#FDF8EE] underline hover:text-[#F4C47C] cursor-pointer"
                >
                  {spotlightQuote.bookTitle}
                </button>
                {spotlightQuote.pageOrChapter && (
                  <span className="text-[#DCCBA8]">
                    ({spotlightQuote.pageOrChapter})
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleOpenEditForm(spotlightQuote)}
                className="text-xs text-[#F4C47C] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit Quote</span>
              </button>
            </div>
          </div>
        )}

        {/* Add / Edit Quote Form Drawer */}
        {isFormOpen && (
          <form
            onSubmit={handleSaveQuoteForm}
            className="p-4 sm:p-5 bg-[#F6EFE0] border-2 border-[#2A1A12] shadow-[4px_4px_0px_#2A1A12] space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DCCBA8] pb-2.5">
              <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
                {editingQuoteId
                  ? 'Edit Personal Quote'
                  : 'Add Quote to Personal Collection'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingQuoteId(null);
                }}
                className="text-[#593A2B] hover:text-[#2A1A12] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Associated Book from Your Collection *
                </label>
                <select
                  value={formBookId}
                  onChange={(e) => setFormBookId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
                >
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} — {b.author}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                    Speaker / Character
                  </label>
                  <input
                    type="text"
                    value={formSpeaker}
                    onChange={(e) => setFormSpeaker(e.target.value)}
                    placeholder="e.g., Old Master Kobori"
                    className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                    Page or Chapter
                  </label>
                  <input
                    type="text"
                    value={formPageRef}
                    onChange={(e) => setFormPageRef(e.target.value)}
                    placeholder="e.g., Ch. 6 · Page 118"
                    className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Quote Text *
              </label>
              <textarea
                rows={3}
                required
                value={formQuoteText}
                onChange={(e) => setFormQuoteText(e.target.value)}
                placeholder="Type or paste the memorable passage or quote here..."
                className="w-full px-3 py-2 text-xs sm:text-sm bg-[#FDF8EE] border-2 border-[#754E3B] font-serif"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Personal Reflection / Why You Love It
                </label>
                <input
                  type="text"
                  value={formNote}
                  onChange={(e) => setFormNote(e.target.value)}
                  placeholder="e.g., Reminds me of reading on rainy autumn evenings..."
                  className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Theme / Tag
                </label>
                <input
                  type="text"
                  value={formTag}
                  onChange={(e) => setFormTag(e.target.value)}
                  placeholder="e.g., Comfort & Wisdom"
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-3 pt-4">
                <button
                  type="button"
                  onClick={() => setFormIsFavorite((prev) => !prev)}
                  className={`w-full px-3 py-2 text-xs font-semibold border-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                    formIsFavorite
                      ? 'bg-[#7A2E38] text-[#FDF8EE] border-[#1C110A]'
                      : 'bg-[#FDF8EE] text-[#2A1A12] border-[#754E3B]'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      formIsFavorite ? 'fill-[#F4C47C] text-[#F4C47C]' : ''
                    }`}
                  />
                  <span>{formIsFavorite ? 'Beloved Quote' : 'Mark Beloved'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false);
                  setEditingQuoteId(null);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>
                  {editingQuoteId ? 'Save Quote Changes' : 'Save to Quote Collection'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Filter & Search Bar */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#754E3B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quotes by text, book, character, or tag..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            />
          </div>

          <div className="md:col-span-4">
            <select
              aria-label="Filter quotes by book"
              value={bookFilterId}
              onChange={(e) => setBookFilterId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            >
              <option value="all">All Books in Collection ({quotes.length})</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setFavoritesOnly((prev) => !prev)}
              className={`w-full px-3 py-2 text-xs font-semibold border-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                favoritesOnly
                  ? 'bg-[#7A2E38] text-[#FDF8EE] border-[#1C110A]'
                  : 'bg-[#F6EFE0] text-[#2A1A12] border-[#754E3B]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  favoritesOnly ? 'fill-[#F4C47C] text-[#F4C47C]' : ''
                }`}
              />
              <span>
                {favoritesOnly ? 'Showing Beloved Quotes' : 'Filter Beloved Only'}
              </span>
            </button>
          </div>
        </div>

        {/* Quote Cards Grid */}
        {filteredQuotes.length === 0 ? (
          <div className="p-8 text-center bg-[#F6EFE0] border-2 border-dashed border-[#754E3B] space-y-2">
            <Quote className="w-6 h-6 text-[#7A2E38] mx-auto" />
            <p className="text-sm font-serif font-bold text-[#2A1A12]">
              No quotes match your current filter.
            </p>
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="pixel-button bg-[#23422E] text-[#FDF8EE] px-4 py-1.5 text-xs font-semibold mt-1"
            >
              + Add Your First Quote Here
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredQuotes.map((quote) => {
              const linkedBook = books.find((b) => b.id === quote.bookId);
              return (
                <article
                  key={quote.id}
                  className="p-4 sm:p-5 bg-[#F6EFE0] border-2 border-[#754E3B] shadow-[3px_3px_0px_#2A1A12] flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {quote.tag && (
                          <span className="px-2 py-0.5 bg-[#2A1A12] text-[#F4C47C] font-pixel text-[9px]">
                            {quote.tag}
                          </span>
                        )}
                        {quote.pageOrChapter && (
                          <span className="text-[11px] font-medium text-[#754E3B]">
                            {quote.pageOrChapter}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuote(quote.id, {
                            isFavorite: !quote.isFavorite,
                          })
                        }
                        title="Toggle favorite quote"
                        className="p-1 text-[#7A2E38] hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Heart
                          className={`w-4 h-4 ${
                            quote.isFavorite
                              ? 'fill-[#7A2E38] text-[#7A2E38]'
                              : 'text-[#754E3B]'
                          }`}
                        />
                      </button>
                    </div>

                    <blockquote className="font-serif text-base sm:text-lg text-[#2A1A12] leading-relaxed italic">
                      “{quote.quoteText}”
                    </blockquote>

                    {quote.speakerOrCharacter && (
                      <p className="text-xs font-semibold text-[#7A2E38]">
                        — {quote.speakerOrCharacter}
                      </p>
                    )}

                    {quote.personalNote && (
                      <p className="text-xs text-[#3E271C] bg-[#FDF8EE] p-2.5 border border-[#DCCBA8]">
                        <strong className="text-[#2A1A12]">Note:</strong>{' '}
                        {quote.personalNote}
                      </p>
                    )}
                  </div>

                  {/* Connected Book Footer + Edit & Delete Controls */}
                  <div className="pt-3 border-t border-[#DCCBA8] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onInspectBook(quote.bookId)}
                      className="flex items-center gap-1.5 text-xs font-serif font-bold text-[#23422E] hover:underline text-left cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#7A2E38]" />
                      <span className="truncate max-w-[210px]">
                        {linkedBook?.title || quote.bookTitle}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditForm(quote)}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      {deleteConfirmId === quote.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteQuote(quote.id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-2 py-1 text-[11px] font-bold bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 text-[11px] bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(quote.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-[#FDF8EE] hover:bg-[#7A2E38] hover:text-[#FDF8EE] text-[#7A2E38] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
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
    </section>
  );
};
