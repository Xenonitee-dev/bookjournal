import React, { useState, useMemo, useEffect } from 'react';
import {
  Feather,
  BookOpen,
  Quote,
  Bookmark,
  Sparkles,
  Users,
  Compass,
  Lightbulb,
  Plus,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Trash2,
  Search,
  Calendar,
  X,
  Check,
} from 'lucide-react';
import {
  BookItem,
  JournalEntryPreview,
  JournalNoteCategory,
} from '../../types/readingWorld';
import { PixelImage } from '../ui/PixelImage';

interface ReadingJournalNotebookProps {
  books: BookItem[];
  entries: JournalEntryPreview[];
  initialBookFilterId?: string | null;
  onAddEntry: (entry: Omit<JournalEntryPreview, 'id'>) => string;
  onUpdateEntry: (id: string, updates: Partial<JournalEntryPreview>) => void;
  onDeleteEntry: (id: string) => void;
  onInspectBook?: (bookId: string) => void;
}

export interface CategoryConfig {
  id: JournalNoteCategory;
  label: string;
  shortLabel: string;
  promptHint: string;
  inkColor: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const JOURNAL_CATEGORIES: CategoryConfig[] = [
  {
    id: 'chapter-note',
    label: 'Chapter Notes',
    shortLabel: 'Chapter Note',
    promptHint: 'Summarize key events, setting details, or pacing from a chapter...',
    inkColor: 'text-[#23422E]',
    icon: BookOpen,
  },
  {
    id: 'favorite-quote',
    label: 'Favorite Quotes',
    shortLabel: 'Favorite Quote',
    promptHint: 'Transcribe a memorable line or dialogue word-for-word...',
    inkColor: 'text-[#7A2E38]',
    icon: Quote,
  },
  {
    id: 'important-passage',
    label: 'Important Passages',
    shortLabel: 'Important Passage',
    promptHint: 'Record a pivotal paragraph, world-building lore, or turning point...',
    inkColor: 'text-[#593A2B]',
    icon: Bookmark,
  },
  {
    id: 'personal-reflection',
    label: 'Personal Reflections',
    shortLabel: 'Personal Reflection',
    promptHint: 'How did this moment make you feel? What memories or moods did it evoke?',
    inkColor: 'text-[#23422E]',
    icon: Feather,
  },
  {
    id: 'character-observation',
    label: 'Character Observations',
    shortLabel: 'Character Observation',
    promptHint: 'Note character growth, subtle motives, relationships, or habits...',
    inkColor: 'text-[#4A253B]',
    icon: Users,
  },
  {
    id: 'plot-theory',
    label: 'Plot Theories',
    shortLabel: 'Plot Theory',
    promptHint: 'Write down your predictions, mystery clues, or foreshadowing hunches...',
    inkColor: 'text-[#7C3A27]',
    icon: Compass,
  },
  {
    id: 'lesson-learned',
    label: 'Lessons Learned',
    shortLabel: 'Lesson Learned',
    promptHint: 'What wisdom, perspective, or takeaway will stay with you from this book?',
    inkColor: 'text-[#1E2D3D]',
    icon: Lightbulb,
  },
];

export const ReadingJournalNotebook: React.FC<ReadingJournalNotebookProps> = ({
  books,
  entries,
  initialBookFilterId = null,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onInspectBook,
}) => {
  // Filters & Search
  const [selectedCategory, setSelectedCategory] = useState<
    JournalNoteCategory | 'all'
  >('all');
  const [selectedBookId, setSelectedBookId] = useState<string>(
    initialBookFilterId || 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sync when parent passes a specific book filter
  useEffect(() => {
    if (initialBookFilterId) {
      setSelectedBookId(initialBookFilterId);
    }
  }, [initialBookFilterId]);

  // Active Page & Page-Turn Animation State
  const [activeEntryId, setActiveEntryId] = useState<string | null>(
    entries[0]?.id || null
  );
  const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
  const [turnAnimKey, setTurnAnimKey] = useState<number>(0);

  // Create / Edit Inscription Form State
  const [isWritingMode, setIsWritingMode] = useState<boolean>(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [formTitle, setFormTitle] = useState<string>('');
  const [formCategory, setFormCategory] =
    useState<JournalNoteCategory>('chapter-note');
  const [formBookId, setFormBookId] = useState<string>(
    books[0]?.id || 'book-1'
  );
  const [formDate, setFormDate] = useState<string>('2026-12-05');
  const [formPageOrChapter, setFormPageOrChapter] = useState<string>('');
  const [formContent, setFormContent] = useState<string>('');
  const [formMood, setFormMood] = useState<string>('Cozy & Reflective');

  // Filter entries by category, book, and search query
  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (selectedCategory !== 'all' && entry.category !== selectedCategory) {
        return false;
      }
      if (selectedBookId !== 'all' && entry.bookId !== selectedBookId) {
        return false;
      }
      if (q) {
        const titleMatch = (entry.title || '').toLowerCase().includes(q);
        const contentMatch = (entry.content || entry.excerpt || '')
          .toLowerCase()
          .includes(q);
        const bookMatch = (entry.bookTitle || '').toLowerCase().includes(q);
        const refMatch = (
          entry.pageOrChapter ||
          entry.chapterLabel ||
          ''
        )
          .toLowerCase()
          .includes(q);
        if (!titleMatch && !contentMatch && !bookMatch && !refMatch) {
          return false;
        }
      }
      return true;
    });
  }, [entries, selectedCategory, selectedBookId, searchQuery]);

  // Keep activeEntryId valid within filteredEntries
  const currentEntryIndex = useMemo(() => {
    if (filteredEntries.length === 0) return -1;
    const idx = filteredEntries.findIndex((e) => e.id === activeEntryId);
    return idx >= 0 ? idx : 0;
  }, [filteredEntries, activeEntryId]);

  const activeEntry =
    currentEntryIndex >= 0 ? filteredEntries[currentEntryIndex] : null;

  const associatedBook = useMemo(() => {
    if (!activeEntry) return null;
    return (
      books.find((b) => b.id === activeEntry.bookId) ||
      books.find((b) => b.title === activeEntry.bookTitle) ||
      null
    );
  }, [activeEntry, books]);

  const triggerPageTurn = (targetId: string, dir: 'next' | 'prev') => {
    setTurnDirection(dir);
    setTurnAnimKey((prev) => prev + 1);
    setActiveEntryId(targetId);
    setConfirmDeleteId(null);
  };

  const handleTurnPrev = () => {
    if (currentEntryIndex > 0) {
      triggerPageTurn(filteredEntries[currentEntryIndex - 1].id, 'prev');
    }
  };

  const handleTurnNext = () => {
    if (
      currentEntryIndex >= 0 &&
      currentEntryIndex < filteredEntries.length - 1
    ) {
      triggerPageTurn(filteredEntries[currentEntryIndex + 1].id, 'next');
    }
  };

  const openNewNoteForm = (presetCategory?: JournalNoteCategory) => {
    const defaultBook =
      selectedBookId !== 'all'
        ? books.find((b) => b.id === selectedBookId) || books[0]
        : books.find((b) => b.status === 'reading') || books[0];

    setEditingEntryId(null);
    setFormTitle('');
    setFormCategory(
      presetCategory ||
        (selectedCategory !== 'all' ? selectedCategory : 'chapter-note')
    );
    setFormBookId(defaultBook?.id || '');
    setFormDate('2026-12-05');
    setFormPageOrChapter(
      defaultBook?.currentPage ? `Page ${defaultBook.currentPage}` : 'Chapter 1'
    );
    setFormContent('');
    setFormMood('Cozy & Reflective');
    setIsWritingMode(true);
    setTurnDirection('next');
    setTurnAnimKey((prev) => prev + 1);
  };

  const openEditNoteForm = (entry: JournalEntryPreview) => {
    setEditingEntryId(entry.id);
    setFormTitle(entry.title || entry.chapterLabel || 'Reading Note');
    setFormCategory(entry.category || 'personal-reflection');
    setFormBookId(entry.bookId || books[0]?.id || '');
    setFormDate(entry.date || '2026-12-05');
    setFormPageOrChapter(entry.pageOrChapter || entry.chapterLabel || '');
    setFormContent(entry.content || entry.excerpt || '');
    setFormMood(entry.mood || 'Peaceful & Reflective');
    setIsWritingMode(true);
    setTurnDirection('next');
    setTurnAnimKey((prev) => prev + 1);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    const targetBook = books.find((b) => b.id === formBookId) || books[0];
    const cleanContent = formContent.trim();
    const cleanRef = formPageOrChapter.trim() || 'General Note';

    const payload: Omit<JournalEntryPreview, 'id'> = {
      bookId: targetBook?.id || 'book-1',
      bookTitle: targetBook?.title || 'Unlisted Volume',
      title: formTitle.trim(),
      category: formCategory,
      date: formDate.trim() || '2026-12-05',
      pageOrChapter: cleanRef,
      content: cleanContent,
      chapterLabel: cleanRef,
      excerpt: cleanContent,
      mood: formMood.trim() || 'Reflective',
      createdAt: Date.now(),
    };

    if (editingEntryId) {
      onUpdateEntry(editingEntryId, payload);
      setActiveEntryId(editingEntryId);
    } else {
      const createdId = onAddEntry(payload);
      setActiveEntryId(createdId);
    }

    setIsWritingMode(false);
    setEditingEntryId(null);
    setTurnDirection('prev');
    setTurnAnimKey((prev) => prev + 1);
  };

  const activeCategoryConfig =
    JOURNAL_CATEGORIES.find(
      (c) => c.id === (activeEntry?.category || 'personal-reflection')
    ) || JOURNAL_CATEGORIES[3];

  const formCategoryConfig =
    JOURNAL_CATEGORIES.find((c) => c.id === formCategory) ||
    JOURNAL_CATEGORIES[0];

  return (
    <div className="space-y-6">
      {/* 1. Journal Ribbon Bookmark Tabs (7 Note Categories + Book Filter + New Entry CTA) */}
      <section
        aria-label="Journal Categories and Filters"
        className="pixel-frame bg-[#FDF8EE] p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCCBA8] pb-3">
          <div>
            <span className="font-pixel text-[10px] text-[#7A2E38] uppercase tracking-wider">
              LEATHER-BOUND READING CHRONICLE · {entries.length} INSCRIBED NOTES
            </span>
            <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
              Filter by Note Type or Associated Volume
            </h3>
          </div>

          <button
            type="button"
            onClick={() => openNewNoteForm()}
            className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2 text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 text-[#F4C47C]" />
            <span>Inscribe New Journal Entry</span>
          </button>
        </div>

        {/* 7 Ribbon Category Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setIsWritingMode(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold border-2 transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#2A1A12] text-[#F4C47C] border-[#E8A44A]'
                : 'bg-[#F6EFE0] text-[#3E271C] border-[#DCCBA8] hover:border-[#754E3B]'
            }`}
          >
            All Notes ({entries.length})
          </button>

          {JOURNAL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const count = entries.filter((e) => e.category === cat.id).length;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setIsWritingMode(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold border-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                    : 'bg-[#F6EFE0] text-[#3E271C] border-[#DCCBA8] hover:border-[#754E3B]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isSelected ? 'text-[#F4C47C]' : 'text-[#7A2E38]'
                  }`}
                />
                <span>{cat.label}</span>
                <span className="opacity-75 tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Associated Book Filter & Search Input */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#754E3B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, quotes, chapters, character names, or theories..."
              className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#754E3B] hover:text-[#2A1A12]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-6 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#23422E] shrink-0" />
            <span className="text-xs font-semibold text-[#593A2B] whitespace-nowrap">
              Connected Book:
            </span>
            <select
              aria-label="Filter Journal by Book"
              value={selectedBookId}
              onChange={(e) => {
                setSelectedBookId(e.target.value);
                setIsWritingMode(false);
              }}
              className="flex-1 min-w-0 px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
            >
              <option value="all">
                All Books in My Library ({books.length} volumes)
              </option>
              {books.map((b) => {
                const noteCount = entries.filter(
                  (e) => e.bookId === b.id || e.bookTitle === b.title
                ).length;
                return (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({noteCount}{' '}
                    {noteCount === 1 ? 'note' : 'notes'})
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </section>

      {/* 2. The Vintage Open Notebook Spread (Leather Cover + Left Index Page + Center Spine + Right Lined Page) */}
      <section
        aria-label="Vintage Reading Notebook Spread"
        className="vintage-leather-cover p-3 sm:p-5 lg:p-6 relative"
      >
        {/* Top Brass Corner Clips & Silk Bookmark Ribbon */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -top-2 right-12 w-5 h-9 bg-[#7A2E38] border-2 border-[#1C110A] shadow-[2px_2px_0px_#1C110A] z-20"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#3E271C] border-2 border-[#754E3B] overflow-hidden">
          {/* LEFT PAGE: Notebook Index & Connected Volume Ledger */}
          <div className="lg:col-span-5 vintage-notebook-page p-5 sm:p-6 flex flex-col justify-between border-b-2 lg:border-b-0 border-[#DCCBA8]">
            <div className="space-y-4">
              {/* Left Page Header */}
              <div className="flex items-center justify-between border-b-2 border-[#593A2B] pb-2.5">
                <div>
                  <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                    FOLIO I · INDEX OF INSCRIPTIONS
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#2A1A12]">
                    Notebook Table of Contents
                  </h3>
                </div>
                <span className="font-pixel text-[10px] text-[#593A2B] tabular-nums">
                  {filteredEntries.length}{' '}
                  {filteredEntries.length === 1 ? 'ENTRY' : 'ENTRIES'}
                </span>
              </div>

              {/* Scrollable List of Journal Entries */}
              {filteredEntries.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Feather className="w-7 h-7 text-[#754E3B] mx-auto" />
                  <p className="text-xs text-[#593A2B]">
                    No journal entries match your current filter yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => openNewNoteForm()}
                    className="pixel-button bg-[#23422E] text-[#FDF8EE] px-4 py-2 text-xs font-semibold"
                  >
                    Write Your First Note Here
                  </button>
                </div>
              ) : (
                <ul className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {filteredEntries.map((entry, idx) => {
                    const cat =
                      JOURNAL_CATEGORIES.find((c) => c.id === entry.category) ||
                      JOURNAL_CATEGORIES[3];
                    const CatIcon = cat.icon;
                    const isCurrent =
                      !isWritingMode && activeEntry?.id === entry.id;

                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsWritingMode(false);
                            const dir =
                              idx >= currentEntryIndex ? 'next' : 'prev';
                            triggerPageTurn(entry.id, dir);
                          }}
                          className={`w-full text-left p-3 border-2 transition-all flex items-start justify-between gap-3 ${
                            isCurrent
                              ? 'bg-[#2A1A12] text-[#FDF8EE] border-[#E8A44A] shadow-[2px_2px_0px_#1C110A]'
                              : 'bg-[#FDF8EE]/90 text-[#2A1A12] border-[#DCCBA8] hover:border-[#754E3B]'
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <CatIcon
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isCurrent ? 'text-[#F4C47C]' : 'text-[#7A2E38]'
                                }`}
                              />
                              <span
                                className={`font-pixel text-[9px] uppercase ${
                                  isCurrent ? 'text-[#F4C47C]' : 'text-[#754E3B]'
                                }`}
                              >
                                {cat.shortLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`tabular-nums ${
                                  isCurrent ? 'text-[#DCCBA8]' : 'text-[#754E3B]'
                                }`}
                              >
                                {entry.date}
                              </span>
                            </div>

                            <h4 className="font-serif text-sm font-bold truncate">
                              {entry.title || entry.chapterLabel}
                            </h4>

                            <p
                              className={`text-xs truncate ${
                                isCurrent ? 'text-[#EBE0C9]' : 'text-[#593A2B]'
                              }`}
                            >
                              {entry.bookTitle} ·{' '}
                              {entry.pageOrChapter || entry.chapterLabel}
                            </p>
                          </div>

                          <span
                            className={`font-pixel text-[10px] shrink-0 tabular-nums ${
                              isCurrent ? 'text-[#F4C47C]' : 'text-[#754E3B]'
                            }`}
                          >
                            p.{idx + 1}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Quick Category Inscription Shortcuts at Bottom of Left Page */}
            <div className="pt-4 mt-4 border-t-2 border-[#DCCBA8] space-y-2">
              <span className="font-pixel text-[9px] text-[#593A2B] uppercase block">
                QUICK INSCRIPTION SHORTCUTS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {JOURNAL_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => openNewNoteForm(cat.id)}
                    className="px-2 py-1 text-[11px] font-medium bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] whitespace-nowrap"
                  >
                    + {cat.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CENTER SPINE CREASE & STITCHING */}
          <div
            aria-hidden="true"
            className="hidden lg:flex lg:col-span-1 notebook-spine-crease flex-col items-center justify-around py-8 select-none"
          >
            <div className="w-3 h-1.5 bg-[#593A2B] border border-[#1C110A]" />
            <div className="w-3 h-1.5 bg-[#593A2B] border border-[#1C110A]" />
            <div className="w-3 h-1.5 bg-[#593A2B] border border-[#1C110A]" />
            <div className="w-3 h-1.5 bg-[#593A2B] border border-[#1C110A]" />
            <div className="w-3 h-1.5 bg-[#593A2B] border border-[#1C110A]" />
          </div>

          {/* RIGHT PAGE: Active Lined Notebook Leaf OR Handwritten Note Editor with Page-Turn Animation */}
          <div className="lg:col-span-6 vintage-notebook-page p-5 sm:p-7 flex flex-col justify-between min-h-[520px]">
            <div
              key={`${turnAnimKey}-${isWritingMode ? 'write' : activeEntry?.id || 'empty'}`}
              className={
                turnDirection === 'next'
                  ? 'animate-page-turn-next flex-1 flex flex-col justify-between'
                  : 'animate-page-turn-prev flex-1 flex flex-col justify-between'
              }
            >
              {isWritingMode ? (
                /* INSCRIPTION / EDIT FORM ON LINED PAPER */
                <form
                  onSubmit={handleSaveNote}
                  className="space-y-4 flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b-2 border-[#593A2B] pb-2.5">
                      <div>
                        <span className="font-pixel text-[10px] text-[#23422E] uppercase">
                          {editingEntryId
                            ? 'REVISING NOTEBOOK PAGE'
                            : 'NEW HANDWRITTEN ENTRY'}
                        </span>
                        <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                          {editingEntryId
                            ? 'Edit Journal Note'
                            : 'Inscribe in Reading Journal'}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsWritingMode(false)}
                        className="text-xs font-semibold text-[#7A2E38] underline"
                      >
                        Cancel
                      </button>
                    </div>

                    {/* Note Category Selector */}
                    <div>
                      <label className="block text-xs font-semibold text-[#2A1A12] mb-1.5">
                        Note Category *
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {JOURNAL_CATEGORIES.map((cat) => {
                          const Icon = cat.icon;
                          const active = formCategory === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setFormCategory(cat.id)}
                              className={`p-2 text-xs font-semibold border text-left flex items-center gap-1.5 truncate ${
                                active
                                  ? 'bg-[#23422E] text-[#FDF8EE] border-[#1C110A]'
                                  : 'bg-[#FDF8EE] text-[#2A1A12] border-[#754E3B]'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0 text-[#F4C47C]" />
                              <span className="truncate">{cat.shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Associated Book & Date */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                          Associated Book *
                        </label>
                        <select
                          required
                          value={formBookId}
                          onChange={(e) => setFormBookId(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
                        >
                          {books.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.title} ({b.author})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                          Entry Date *
                        </label>
                        <input
                          type="text"
                          required
                          value={formDate}
                          onChange={(e) => setFormDate(e.target.value)}
                          placeholder="YYYY-MM-DD"
                          className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
                        />
                      </div>
                    </div>

                    {/* Note Title & Page / Chapter Reference */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-7">
                        <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                          Note Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={formTitle}
                          onChange={(e) => setFormTitle(e.target.value)}
                          placeholder="e.g., The Midnight Conservatory Discovery"
                          className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
                        />
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                          Page or Chapter Reference *
                        </label>
                        <input
                          type="text"
                          required
                          value={formPageOrChapter}
                          onChange={(e) => setFormPageOrChapter(e.target.value)}
                          placeholder="e.g., Chapter 7 · Page 142"
                          className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] text-[#2A1A12]"
                        />
                      </div>
                    </div>

                    {/* Main Note Content */}
                    <div>
                      <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                        Journal Content *
                      </label>
                      <textarea
                        rows={6}
                        required
                        value={formContent}
                        onChange={(e) => setFormContent(e.target.value)}
                        placeholder={formCategoryConfig.promptHint}
                        className="w-full p-3 text-xs sm:text-sm bg-[#FDF8EE]/90 border-2 border-[#754E3B] text-[#2A1A12] leading-relaxed focus:outline-none focus:border-[#23422E]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-3 border-t-2 border-[#593A2B]">
                    <button
                      type="button"
                      onClick={() => setIsWritingMode(false)}
                      className="pixel-button bg-[#F6EFE0] text-[#2A1A12] px-4 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-5 py-2 text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5 text-[#F4C47C]" />
                      <span>
                        {editingEntryId ? 'Save Updated Page' : 'Inscribe Page'}
                      </span>
                    </button>
                  </div>
                </form>
              ) : activeEntry ? (
                /* ACTIVE VINTAGE NOTEBOOK PAGE LEAF */
                <div className="flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    {/* Top Page Margin Header: Category Kicker, Date & Page Number */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#593A2B] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-pixel text-[10px] px-2.5 py-1 bg-[#2A1A12] text-[#F4C47C] border border-[#E8A44A]">
                          {activeCategoryConfig.label.toUpperCase()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#593A2B] tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#7A2E38]" />
                        <span>{activeEntry.date}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-pixel text-[10px] text-[#7A2E38]">
                          PAGE {currentEntryIndex + 1} OF {filteredEntries.length}
                        </span>
                      </div>
                    </div>

                    {/* Connected Book Stamp Card */}
                    <div className="p-3 bg-[#FDF8EE]/95 border-2 border-[#754E3B] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 shrink-0 border border-[#2A1A12]">
                          <PixelImage
                            src={associatedBook?.coverImage}
                            alt={activeEntry.bookTitle}
                            fallbackTitle={activeEntry.bookTitle}
                            spineColor={associatedBook?.spineColor || 'forest'}
                            aspectClass="aspect-[3/4]"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-pixel text-[9px] text-[#7A2E38] uppercase block">
                            CONNECTED VOLUME & REFERENCE
                          </span>
                          <h4 className="font-serif text-sm font-bold text-[#2A1A12] truncate">
                            {activeEntry.bookTitle}
                          </h4>
                          <p className="text-xs font-semibold text-[#23422E] truncate">
                            {activeEntry.pageOrChapter || activeEntry.chapterLabel}
                          </p>
                        </div>
                      </div>

                      {associatedBook && onInspectBook && (
                        <button
                          type="button"
                          onClick={() => onInspectBook(associatedBook.id)}
                          className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0"
                        >
                          Open Volume
                        </button>
                      )}
                    </div>

                    {/* Handwritten Entry Title */}
                    <div className="pt-1">
                      <h3 className="font-serif text-2xl font-bold text-[#2A1A12] leading-snug">
                        {activeEntry.title || activeEntry.chapterLabel}
                      </h3>
                    </div>

                    {/* Ruled Paper Content Body */}
                    <div className="py-2">
                      {activeEntry.category === 'favorite-quote' ||
                      activeEntry.category === 'important-passage' ? (
                        <blockquote className="p-4 bg-[#FDF8EE]/90 border-2 border-[#7A2E38] font-serif text-base italic text-[#2A1A12] leading-[28px]">
                          {activeEntry.content || activeEntry.excerpt}
                        </blockquote>
                      ) : (
                        <p className="text-sm sm:text-base text-[#2A1A12] leading-[28px] whitespace-pre-line font-normal">
                          {activeEntry.content || activeEntry.excerpt}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bottom Page Margin: Edit, Delete & Page-Turning Controls */}
                  <div className="pt-4 border-t-2 border-[#593A2B] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {/* Edit & Delete Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditNoteForm(activeEntry)}
                          className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-3 py-1.5 text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#23422E]" />
                          <span>Edit Note</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteEntry(activeEntry.id)}
                          className="px-2.5 py-1.5 text-xs font-semibold text-[#7A2E38] hover:text-[#5E2129] flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>

                      {/* Subtle Page-Turning Buttons */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={currentEntryIndex <= 0}
                          onClick={handleTurnPrev}
                          className="pixel-button bg-[#3E271C] disabled:opacity-40 text-[#FDF8EE] px-3 py-1.5 text-xs font-semibold flex items-center gap-1"
                        >
                          <ChevronLeft className="w-3.5 h-3.5 text-[#F4C47C]" />
                          <span>Prev Page</span>
                        </button>
                        <button
                          type="button"
                          disabled={
                            currentEntryIndex < 0 ||
                            currentEntryIndex >= filteredEntries.length - 1
                          }
                          onClick={handleTurnNext}
                          className="pixel-button bg-[#3E271C] disabled:opacity-40 text-[#FDF8EE] px-3 py-1.5 text-xs font-semibold flex items-center gap-1"
                        >
                          <span>Next Page</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#F4C47C]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-3">
                  <Sparkles className="w-8 h-8 text-[#7A2E38]" />
                  <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
                    A Fresh Lined Page Awaits Your Quill
                  </h4>
                  <p className="text-xs text-[#593A2B] max-w-sm">
                    Record chapter notes, favorite quotes, important passages,
                    personal reflections, character observations, plot theories,
                    or lessons learned.
                  </p>
                  <button
                    type="button"
                    onClick={() => openNewNoteForm()}
                    className="pixel-button bg-[#23422E] text-[#FDF8EE] px-4 py-2 text-xs font-semibold"
                  >
                    Inscribe First Note
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
