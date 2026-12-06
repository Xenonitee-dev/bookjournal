/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { Flame, BookOpen, Feather } from 'lucide-react';
import {
  INITIAL_BOOKS,
  INITIAL_CHARACTER,
  INITIAL_CUSTOM_ACHIEVEMENTS,
  INITIAL_CUSTOM_GOALS,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_PERSONAL_QUOTES,
  INITIAL_PETS,
  INITIAL_READING_SESSIONS,
  INITIAL_STATS,
  NAVIGATION_SECTIONS,
} from './data/initialReadingData';
import {
  BookItem,
  BookStatus,
  CompanionPet,
  CustomAchievementItem,
  CustomReadingGoal,
  JournalEntryPreview,
  PersonalQuoteItem,
  ReaderCharacter,
  ReadingSession,
  SectionId,
  WorldCustomizationConfig,
} from './types/readingWorld';
import {
  INITIAL_WORLD_CUSTOMIZATION,
  getEnvironmentThemeMeta,
} from './data/worldCustomizationCatalog';
import {
  loadPersistentBooks,
  savePersistentBooks,
  loadPersistentJournalEntries,
  savePersistentJournalEntries,
  loadPersistentReadingSessions,
  savePersistentReadingSessions,
  loadPersistentPets,
  savePersistentPets,
  loadPersistentWorldCustomization,
  savePersistentWorldCustomization,
  loadPersistentPersonalQuotes,
  savePersistentPersonalQuotes,
  loadPersistentCustomGoals,
  savePersistentCustomGoals,
  loadPersistentCustomAchievements,
  savePersistentCustomAchievements,
  loadStoredGoals,
  saveStoredGoals,
  loadLightweightSettings,
  saveLightweightSettings,
  loadStoredCharacter,
  saveStoredCharacter,
  loadLocalRestoreSnapshots,
  saveLocalRestoreSnapshot,
  deleteLocalRestoreSnapshot,
  buildFullBackupPayload,
  persistFullBackupPayloadToStorage,
  getLastSavedTimestamp,
  getLastExportedTimestamp,
  setLastExportedTimestamp,
  LocalRestoreSnapshot,
  ReadingWorldBackupPayload,
} from './utils/persistentStorage';
import {
  computeLiveReadingStatistics,
  computeReadingAchievements,
} from './utils/readingStatsEngine';
import { Sidebar } from './components/layout/Sidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { HomeView } from './components/sections/HomeView';
import { SanctuarySectionView } from './components/sections/SanctuarySectionView';
import {
  ConfirmActionConfig,
  ConfirmActionModal,
} from './components/ui/ConfirmActionModal';
import { OfflineIndicator } from './components/pwa/PWAInstallButton';

const formatTodayDisplay = () => 'Dec 05, 2026';
const formatTodayIso = () => '2026-12-05';

export default function App() {
  const initialLightweight = useMemo(() => loadLightweightSettings(), []);
  const [activeSection, setActiveSection] = useState<SectionId>(
    initialLightweight.lastActiveSection || 'home'
  );
  const [books, setBooks] = useState<BookItem[]>(INITIAL_BOOKS);
  const [journalEntries, setJournalEntries] = useState<JournalEntryPreview[]>(
    INITIAL_JOURNAL_ENTRIES
  );
  const [readingSessions, setReadingSessions] = useState<ReadingSession[]>(
    INITIAL_READING_SESSIONS
  );
  const [pets, setPets] = useState<CompanionPet[]>(INITIAL_PETS);
  const [worldCustomization, setWorldCustomization] =
    useState<WorldCustomizationConfig>(INITIAL_WORLD_CUSTOMIZATION);
  const [personalQuotes, setPersonalQuotes] = useState<PersonalQuoteItem[]>(
    INITIAL_PERSONAL_QUOTES
  );
  const [customGoals, setCustomGoals] =
    useState<CustomReadingGoal[]>(INITIAL_CUSTOM_GOALS);
  const [customAchievements, setCustomAchievements] = useState<
    CustomAchievementItem[]
  >(INITIAL_CUSTOM_ACHIEVEMENTS);
  const [yearlyGoals, setYearlyGoals] = useState<{
    yearlyBookGoal: number;
    yearlyPageGoal: number;
  }>(() => loadStoredGoals());
  const [celebrationBookTitle, setCelebrationBookTitle] = useState<
    string | null
  >(null);
  const [focusedJournalBookId, setFocusedJournalBookId] = useState<
    string | null
  >(null);
  const [isStorageHydrated, setIsStorageHydrated] = useState<boolean>(false);
  const [character, setCharacter] = useState<ReaderCharacter>(() =>
    loadStoredCharacter()
  );
  const [lanternWarmth, setLanternWarmth] = useState<boolean>(
    initialLightweight.lanternWarmth
  );
  const [ambientSound, setAmbientSound] = useState<boolean>(
    initialLightweight.ambientSound
  );
  const [confirmBeforeDelete, setConfirmBeforeDelete] = useState<boolean>(
    initialLightweight.confirmBeforeDelete
  );
  const [restoreSnapshots, setRestoreSnapshots] = useState<
    LocalRestoreSnapshot[]
  >([]);
  const [lastSavedTimestamp, setLastSavedTimestamp] = useState<number | null>(
    () => getLastSavedTimestamp()
  );
  const [lastExportedTimestamp, setLastExportedTimestampState] = useState<
    number | null
  >(() => getLastExportedTimestamp());
  const [pendingConfirmModal, setPendingConfirmModal] =
    useState<ConfirmActionConfig | null>(null);

  // Hydrate books, covers, journal notes, reading sessions, adopted pets, world customization, quotes, goals, achievements, and snapshots from persistent IndexedDB storage on mount
  useEffect(() => {
    let mounted = true;
    Promise.all([
      loadPersistentBooks(),
      loadPersistentJournalEntries(),
      loadPersistentReadingSessions(),
      loadPersistentPets(),
      loadPersistentWorldCustomization(),
      loadPersistentPersonalQuotes(),
      loadPersistentCustomGoals(),
      loadPersistentCustomAchievements(),
      loadLocalRestoreSnapshots(),
    ]).then(
      ([
        storedBooks,
        storedJournal,
        storedSessions,
        storedPets,
        storedCustomization,
        storedQuotes,
        storedGoals,
        storedAchievements,
        storedSnapshots,
      ]) => {
        if (!mounted) return;
        setBooks(storedBooks);
        setJournalEntries(storedJournal);
        setReadingSessions(storedSessions);
        if (storedPets.length > 0) {
          setPets(storedPets);
        }
        if (storedCustomization) {
          setWorldCustomization(storedCustomization);
        }
        setPersonalQuotes(storedQuotes);
        setCustomGoals(storedGoals);
        setCustomAchievements(storedAchievements);
        setRestoreSnapshots(storedSnapshots);
        setLastSavedTimestamp(getLastSavedTimestamp() || Date.now());
        setIsStorageHydrated(true);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  // Automatically persist any book or uploaded cover change to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentBooks(books).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [books, isStorageHydrated]);

  // Automatically persist any Reading Journal entry change to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentJournalEntries(journalEntries).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [journalEntries, isStorageHydrated]);

  // Automatically persist Reading Sessions to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentReadingSessions(readingSessions).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [readingSessions, isStorageHydrated]);

  // Automatically persist Adopted Pets & their customization to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentPets(pets).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [pets, isStorageHydrated]);

  // Automatically persist World Customization settings (themes, furniture, lamps, plants, paintings, wallpaper, floor, chair, bookshelf decor)
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentWorldCustomization(worldCustomization).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [worldCustomization, isStorageHydrated]);

  // Automatically persist Personal Quote Collection to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentPersonalQuotes(personalQuotes).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [personalQuotes, isStorageHydrated]);

  // Automatically persist Custom Reading Goals to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentCustomGoals(customGoals).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [customGoals, isStorageHydrated]);

  // Automatically persist Custom Reading Achievements to IndexedDB & LocalStorage
  useEffect(() => {
    if (!isStorageHydrated) return;
    savePersistentCustomAchievements(customAchievements).then(() => {
      setLastSavedTimestamp(Date.now());
    });
  }, [customAchievements, isStorageHydrated]);

  // Automatically persist lightweight settings (lanternWarmth, ambientSound, activeSection, confirmBeforeDelete) to localStorage
  useEffect(() => {
    saveLightweightSettings({
      lanternWarmth,
      ambientSound,
      lastActiveSection: activeSection,
      confirmBeforeDelete,
    });
  }, [lanternWarmth, ambientSound, activeSection, confirmBeforeDelete]);

  // Automatically persist Character preferences (pose, beverage, mood) to localStorage
  useEffect(() => {
    saveStoredCharacter(character);
  }, [character]);

  // Automatically recompute live reading statistics whenever books, sessions, or yearly goals change
  const liveStats = useMemo(
    () =>
      computeLiveReadingStatistics(
        books,
        readingSessions,
        yearlyGoals.yearlyBookGoal,
        yearlyGoals.yearlyPageGoal
      ),
    [books, readingSessions, yearlyGoals]
  );

  // Automatically recompute reading achievements whenever books, sessions, or stats change
  const achievements = useMemo(
    () => computeReadingAchievements(liveStats, books),
    [liveStats, books]
  );

  // Gentle synthesized pixel chime when ambient sound is enabled
  const playCozyChime = useCallback(() => {
    if (!ambientSound) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }, [ambientSound]);

  // Celebratory 3-note fanfare when completing a book
  const playCelebrationFanfare = useCallback(() => {
    if (!ambientSound) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        const start = ctx.currentTime + idx * 0.11;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.05, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.22);
      });
    } catch {
      // Ignore audio errors
    }
  }, [ambientSound]);

  const handleSelectSection = (section: SectionId) => {
    playCozyChime();
    if (section !== 'journal') {
      setFocusedJournalBookId(null);
    }
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenJournalForBook = (bookId: string) => {
    playCozyChime();
    setFocusedJournalBookId(bookId);
    setActiveSection('journal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Unified progress updater that automatically logs a session when pages advance and triggers celebration on 100% completion
  const handleUpdateBookProgress = useCallback(
    (
      bookId: string,
      newCurrentPage: number,
      newTotalPages?: number,
      newStatus?: BookStatus,
      sessionMinutes?: number,
      sessionNote?: string
    ) => {
      const targetBook = books.find((b) => b.id === bookId);
      if (!targetBook) return;

      const resolvedTotal = Math.max(
        1,
        newTotalPages !== undefined ? newTotalPages : targetBook.totalPages
      );
      const clampedCurrent = Math.max(
        0,
        Math.min(resolvedTotal, Math.round(newCurrentPage))
      );
      const reachedEnd = clampedCurrent >= resolvedTotal;
      const resolvedStatus: BookStatus =
        newStatus !== undefined
          ? newStatus
          : reachedEnd
          ? 'completed'
          : targetBook.status === 'completed' && clampedCurrent < resolvedTotal
          ? 'reading'
          : targetBook.status;

      const finalCurrentPage =
        resolvedStatus === 'completed' ? resolvedTotal : clampedCurrent;
      const pagesDelta = Math.max(0, finalCurrentPage - targetBook.currentPage);
      const justCompleted =
        targetBook.status !== 'completed' && resolvedStatus === 'completed';

      setBooks((prevBooks) =>
        prevBooks.map((book) => {
          if (book.id !== bookId) return book;
          return {
            ...book,
            currentPage: finalCurrentPage,
            totalPages: resolvedTotal,
            status: resolvedStatus,
            startedDate:
              book.startedDate ||
              (finalCurrentPage > 0 ? formatTodayDisplay() : undefined),
            completedDate:
              resolvedStatus === 'completed'
                ? book.completedDate || formatTodayDisplay()
                : book.completedDate,
          };
        })
      );

      if (pagesDelta > 0) {
        const estimatedMinutes =
          sessionMinutes !== undefined
            ? sessionMinutes
            : Math.max(10, Math.round(pagesDelta * 1.4));
        const newSession: ReadingSession = {
          id: `session-${Date.now()}`,
          bookId: targetBook.id,
          bookTitle: targetBook.title,
          date: formatTodayIso(),
          pagesRead: pagesDelta,
          durationMinutes: estimatedMinutes,
          startPage: targetBook.currentPage,
          endPage: finalCurrentPage,
          note:
            sessionNote ||
            (justCompleted
              ? `Finished reading ${targetBook.title}!`
              : `Read to page ${finalCurrentPage} of ${resolvedTotal}.`),
          timestamp: Date.now(),
        };
        setReadingSessions((prev) => [newSession, ...prev]);
      }

      if (justCompleted) {
        playCelebrationFanfare();
        setCelebrationBookTitle(targetBook.title);
      } else {
        playCozyChime();
      }
    },
    [books, playCelebrationFanfare, playCozyChime]
  );

  const handleIncrementProgress = (bookId: string, pagesToAdd: number) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (!targetBook) return;
    const nextPages = Math.min(
      targetBook.totalPages,
      targetBook.currentPage + pagesToAdd
    );
    handleUpdateBookProgress(bookId, nextPages);
  };

  const handleLogReadingSession = (
    bookId: string,
    pagesRead: number,
    durationMinutes: number,
    date: string,
    note?: string
  ) => {
    const targetBook = books.find((b) => b.id === bookId);
    if (!targetBook) return;

    const cleanPages = Math.max(1, Math.round(pagesRead));
    const cleanMinutes = Math.max(5, Math.round(durationMinutes));
    const nextPage = Math.min(
      targetBook.totalPages,
      targetBook.currentPage + cleanPages
    );
    const reachedCompletion = nextPage >= targetBook.totalPages;
    const justCompleted =
      targetBook.status !== 'completed' && reachedCompletion;

    const loggedSession: ReadingSession = {
      id: `session-${Date.now()}`,
      bookId: targetBook.id,
      bookTitle: targetBook.title,
      date: date || formatTodayIso(),
      pagesRead: cleanPages,
      durationMinutes: cleanMinutes,
      startPage: targetBook.currentPage,
      endPage: nextPage,
      note:
        note?.trim() ||
        (justCompleted
          ? `Completed the final pages of ${targetBook.title}!`
          : `Cozy reading session (${cleanPages} pages).`),
      timestamp: Date.now(),
    };

    setReadingSessions((prev) => [loggedSession, ...prev]);

    setBooks((prev) =>
      prev.map((book) => {
        if (book.id !== bookId) return book;
        const nextStatus: BookStatus = reachedCompletion
          ? 'completed'
          : book.status === 'wishlist' || book.status === 'on-hold'
          ? 'reading'
          : book.status;
        return {
          ...book,
          currentPage: nextPage,
          status: nextStatus,
          startedDate: book.startedDate || formatTodayDisplay(),
          completedDate: reachedCompletion
            ? book.completedDate || formatTodayDisplay()
            : book.completedDate,
        };
      })
    );

    if (justCompleted) {
      playCelebrationFanfare();
      setCelebrationBookTitle(targetBook.title);
    } else {
      playCozyChime();
    }
  };

  const handleUpdateGoals = (
    yearlyBookGoal: number,
    yearlyPageGoal: number
  ) => {
    playCozyChime();
    const updated = {
      yearlyBookGoal: Math.max(1, Math.round(yearlyBookGoal)),
      yearlyPageGoal: Math.max(100, Math.round(yearlyPageGoal)),
    };
    setYearlyGoals(updated);
    saveStoredGoals(updated);
  };

  const handleUpdateCharacter = (updates: Partial<ReaderCharacter>) => {
    playCozyChime();
    setCharacter((prev) => ({ ...prev, ...updates }));
  };

  const handleUpdateBook = (bookId: string, updates: Partial<BookItem>) => {
    const existingBook = books.find((b) => b.id === bookId);
    const totalPages = updates.totalPages ?? existingBook?.totalPages ?? 1;
    const rawCurrentPage = updates.currentPage ?? existingBook?.currentPage ?? 0;
    const isNowCompleted =
      updates.status === 'completed' ||
      (totalPages > 0 && rawCurrentPage >= totalPages);
    const finalCurrentPage = isNowCompleted
      ? totalPages
      : Math.min(totalPages, Math.max(0, rawCurrentPage));
    const becameCompleted =
      Boolean(existingBook) &&
      existingBook!.status !== 'completed' &&
      isNowCompleted;
    const pagesDelta = existingBook
      ? Math.max(0, finalCurrentPage - existingBook.currentPage)
      : 0;

    setBooks((prevBooks) =>
      prevBooks.map((book) => {
        if (book.id !== bookId) return book;
        const merged = { ...book, ...updates };
        if (merged.currentPage >= merged.totalPages && merged.totalPages > 0) {
          merged.status = 'completed';
          merged.currentPage = merged.totalPages;
          merged.completedDate = merged.completedDate || formatTodayDisplay();
        } else if (merged.status === 'completed') {
          merged.currentPage = merged.totalPages;
          merged.completedDate = merged.completedDate || formatTodayDisplay();
        }
        return merged;
      })
    );

    if (pagesDelta > 0 && existingBook) {
      const updatedTitle = updates.title || existingBook.title;
      const newSession: ReadingSession = {
        id: `session-${Date.now()}`,
        bookId: existingBook.id,
        bookTitle: updatedTitle,
        date: formatTodayIso(),
        pagesRead: pagesDelta,
        durationMinutes: Math.max(10, Math.round(pagesDelta * 1.4)),
        startPage: existingBook.currentPage,
        endPage: finalCurrentPage,
        note: becameCompleted
          ? `Finished reading ${updatedTitle}!`
          : `Read to page ${finalCurrentPage} of ${totalPages}.`,
        timestamp: Date.now(),
      };
      setReadingSessions((prev) => [newSession, ...prev]);
    }

    if (becameCompleted && existingBook) {
      playCelebrationFanfare();
      setCelebrationBookTitle(updates.title || existingBook.title);
    } else {
      playCozyChime();
    }

    // Keep journal entries, reading sessions, personal quotes, and custom goals/achievements in sync if the book title was edited
    if (updates.title) {
      setJournalEntries((prevEntries) =>
        prevEntries.map((entry) =>
          entry.bookId === bookId
            ? { ...entry, bookTitle: updates.title! }
            : entry
        )
      );
      setReadingSessions((prevSessions) =>
        prevSessions.map((session) =>
          session.bookId === bookId
            ? { ...session, bookTitle: updates.title! }
            : session
        )
      );
      setPersonalQuotes((prevQuotes) =>
        prevQuotes.map((q) =>
          q.bookId === bookId
            ? {
                ...q,
                bookTitle: updates.title!,
                bookAuthor: updates.author || q.bookAuthor,
              }
            : q
        )
      );
    }
  };

  const handleAddBook = (newBookData: Omit<BookItem, 'id'>): string => {
    const newId = `book-${Date.now()}`;
    const isCompleted =
      newBookData.status === 'completed' ||
      (newBookData.totalPages > 0 &&
        newBookData.currentPage >= newBookData.totalPages);

    const createdBook: BookItem = {
      ...newBookData,
      id: newId,
      status: isCompleted ? 'completed' : newBookData.status,
      currentPage: isCompleted
        ? newBookData.totalPages
        : newBookData.currentPage,
      completedDate: isCompleted
        ? newBookData.completedDate || formatTodayDisplay()
        : newBookData.completedDate,
      createdAt: Date.now(),
    };
    setBooks((prev) => [createdBook, ...prev]);

    if (createdBook.currentPage > 0) {
      const initialSession: ReadingSession = {
        id: `session-${Date.now()}`,
        bookId: newId,
        bookTitle: createdBook.title,
        date: formatTodayIso(),
        pagesRead: createdBook.currentPage,
        durationMinutes: Math.max(15, Math.round(createdBook.currentPage * 1.3)),
        startPage: 0,
        endPage: createdBook.currentPage,
        note: isCompleted
          ? `Added & completed ${createdBook.title}!`
          : `Started reading ${createdBook.title}.`,
        timestamp: Date.now(),
      };
      setReadingSessions((prev) => [initialSession, ...prev]);
    }

    if (isCompleted) {
      playCelebrationFanfare();
      setCelebrationBookTitle(createdBook.title);
    } else {
      playCozyChime();
    }
    return newId;
  };

  // Helper to guard destructive actions with a confirmation modal when confirmBeforeDelete is enabled
  const requestConfirmationOrExecute = useCallback(
    (config: ConfirmActionConfig) => {
      if (!confirmBeforeDelete && config.variant !== 'restore') {
        config.onConfirm();
        return;
      }
      setPendingConfirmModal(config);
    },
    [confirmBeforeDelete]
  );

  const handleDeleteBook = (bookId: string) => {
    const target = books.find((b) => b.id === bookId);
    const titleLabel = target ? `${target.title} by ${target.author}` : 'Book';
    requestConfirmationOrExecute({
      title: 'Delete Book from Library?',
      itemLabel: titleLabel,
      description:
        'Are you sure you want to remove this book and its uploaded cover from your wooden shelves? This action will permanently delete it from your local IndexedDB collection.',
      confirmButtonText: 'Yes, Delete Book',
      onConfirm: () => {
        playCozyChime();
        setBooks((prev) => prev.filter((b) => b.id !== bookId));
      },
    });
  };

  const handleAddJournalEntry = (
    entryData: Omit<JournalEntryPreview, 'id'>
  ): string => {
    playCozyChime();
    const newId = `entry-${Date.now()}`;
    const createdEntry: JournalEntryPreview = {
      ...entryData,
      id: newId,
      createdAt: Date.now(),
    };
    setJournalEntries((prev) => [createdEntry, ...prev]);
    return newId;
  };

  const handleUpdateJournalEntry = (
    entryId: string,
    updates: Partial<JournalEntryPreview>
  ) => {
    playCozyChime();
    setJournalEntries((prev) =>
      prev.map((entry) =>
        entry.id === entryId ? { ...entry, ...updates } : entry
      )
    );
  };

  const handleDeleteJournalEntry = (entryId: string) => {
    const target = journalEntries.find((e) => e.id === entryId);
    const label = target
      ? `${target.title || target.chapterLabel} (${target.bookTitle})`
      : 'Journal Note';
    requestConfirmationOrExecute({
      title: 'Delete Reading Journal Note?',
      itemLabel: label,
      description:
        'Are you sure you want to tear this page from your Reading Journal? Deleting this note removes it from your local IndexedDB notebook.',
      confirmButtonText: 'Yes, Delete Note',
      onConfirm: () => {
        playCozyChime();
        setJournalEntries((prev) => prev.filter((e) => e.id !== entryId));
      },
    });
  };

  const handleAdoptPet = (newPetData: Omit<CompanionPet, 'id'>): string => {
    playCelebrationFanfare();
    const newId = `pet-${Date.now()}`;
    const createdPet: CompanionPet = {
      ...newPetData,
      id: newId,
      adoptedAt: Date.now(),
    };
    setPets((prev) => [...prev, createdPet]);
    return newId;
  };

  const handleUpdatePet = (
    petId: string,
    updates: Partial<CompanionPet>
  ) => {
    playCozyChime();
    setPets((prev) =>
      prev.map((pet) => (pet.id === petId ? { ...pet, ...updates } : pet))
    );
  };

  const handleRemovePet = (petId: string) => {
    if (pets.length <= 1) return;
    const target = pets.find((p) => p.id === petId);
    requestConfirmationOrExecute({
      title: 'Send Companion Pet to Rest?',
      itemLabel: target ? `${target.name} (${target.species})` : 'Companion Pet',
      description:
        'Are you sure you want to remove this companion pet from your active library room?',
      confirmButtonText: 'Yes, Remove Pet',
      onConfirm: () => {
        playCozyChime();
        setPets((prev) =>
          prev.length > 1 ? prev.filter((p) => p.id !== petId) : prev
        );
      },
    });
  };

  const handleUpdateWorldCustomization = (next: WorldCustomizationConfig) => {
    playCozyChime();
    setWorldCustomization(next);
  };

  // Personal Quote Collection CRUD Handlers
  const handleAddPersonalQuote = (
    quoteData: Omit<PersonalQuoteItem, 'id' | 'createdAt'>
  ): string => {
    playCozyChime();
    const newId = `quote-${Date.now()}`;
    const createdQuote: PersonalQuoteItem = {
      ...quoteData,
      id: newId,
      createdAt: Date.now(),
    };
    setPersonalQuotes((prev) => [createdQuote, ...prev]);
    return newId;
  };

  const handleUpdatePersonalQuote = (
    quoteId: string,
    updates: Partial<PersonalQuoteItem>
  ) => {
    playCozyChime();
    setPersonalQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, ...updates } : q))
    );
  };

  const handleDeletePersonalQuote = (quoteId: string) => {
    const target = personalQuotes.find((q) => q.id === quoteId);
    requestConfirmationOrExecute({
      title: 'Delete Saved Quote?',
      itemLabel: target
        ? `${target.quoteText.slice(0, 68)}... (${target.bookTitle})`
        : 'Personal Quote',
      description:
        'Are you sure you want to delete this passage from your Personal Quote Collection?',
      confirmButtonText: 'Yes, Delete Quote',
      onConfirm: () => {
        playCozyChime();
        setPersonalQuotes((prev) => prev.filter((q) => q.id !== quoteId));
      },
    });
  };

  // Custom Reading Goals CRUD Handlers
  const handleAddCustomGoal = (
    goalData: Omit<CustomReadingGoal, 'id' | 'createdAt'>
  ): string => {
    playCozyChime();
    const newId = `goal-${Date.now()}`;
    const createdGoal: CustomReadingGoal = {
      ...goalData,
      id: newId,
      createdAt: Date.now(),
    };
    setCustomGoals((prev) => [createdGoal, ...prev]);
    return newId;
  };

  const handleUpdateCustomGoal = (
    goalId: string,
    updates: Partial<CustomReadingGoal>
  ) => {
    playCozyChime();
    setCustomGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, ...updates } : g))
    );
  };

  const handleDeleteCustomGoal = (goalId: string) => {
    const target = customGoals.find((g) => g.id === goalId);
    requestConfirmationOrExecute({
      title: 'Delete Reading Goal?',
      itemLabel: target?.title || 'Reading Goal',
      description:
        'Are you sure you want to delete this personal reading goal from your sanctuary ledger?',
      confirmButtonText: 'Yes, Delete Goal',
      onConfirm: () => {
        playCozyChime();
        setCustomGoals((prev) => prev.filter((g) => g.id !== goalId));
      },
    });
  };

  // Custom Reading Achievements CRUD Handlers
  const handleAddCustomAchievement = (
    achievementData: Omit<CustomAchievementItem, 'id' | 'createdAt'>
  ): string => {
    if (achievementData.unlocked) {
      playCelebrationFanfare();
    } else {
      playCozyChime();
    }
    const newId = `custom-ach-${Date.now()}`;
    const createdAchievement: CustomAchievementItem = {
      ...achievementData,
      id: newId,
      createdAt: Date.now(),
    };
    setCustomAchievements((prev) => [createdAchievement, ...prev]);
    return newId;
  };

  const handleUpdateCustomAchievement = (
    achievementId: string,
    updates: Partial<CustomAchievementItem>
  ) => {
    if (updates.unlocked) {
      playCelebrationFanfare();
    } else {
      playCozyChime();
    }
    setCustomAchievements((prev) =>
      prev.map((a) => (a.id === achievementId ? { ...a, ...updates } : a))
    );
  };

  const handleDeleteCustomAchievement = (achievementId: string) => {
    const target = customAchievements.find((a) => a.id === achievementId);
    requestConfirmationOrExecute({
      title: 'Delete Personal Achievement Badge?',
      itemLabel: target?.title || 'Achievement Badge',
      description:
        'Are you sure you want to remove this custom achievement badge from your showcase?',
      confirmButtonText: 'Yes, Delete Badge',
      onConfirm: () => {
        playCozyChime();
        setCustomAchievements((prev) =>
          prev.filter((a) => a.id !== achievementId)
        );
      },
    });
  };

  // ============================================================================
  // BACKUP EXPORT, IMPORT & RESTORE HANDLERS
  // ============================================================================

  const getCurrentBackupPayload = useCallback((): ReadingWorldBackupPayload => {
    return buildFullBackupPayload({
      books,
      journalEntries,
      personalQuotes,
      readingSessions,
      pets,
      worldCustomization,
      customGoals,
      customAchievements,
      yearlyGoals,
      character,
      lightweightSettings: {
        lanternWarmth,
        ambientSound,
        lastActiveSection: activeSection,
        confirmBeforeDelete,
      },
    });
  }, [
    books,
    journalEntries,
    personalQuotes,
    readingSessions,
    pets,
    worldCustomization,
    customGoals,
    customAchievements,
    yearlyGoals,
    character,
    lanternWarmth,
    ambientSound,
    activeSection,
    confirmBeforeDelete,
  ]);

  const handleExportBackupFile = useCallback(() => {
    playCozyChime();
    const payload = getCurrentBackupPayload();
    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `anoins-reading-space-backup-${dateStamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);

    const now = Date.now();
    setLastExportedTimestamp(now);
    setLastExportedTimestampState(now);
  }, [getCurrentBackupPayload, playCozyChime]);

  const handleCreateRestoreSnapshot = useCallback(
    async (label: string) => {
      playCozyChime();
      const payload = getCurrentBackupPayload();
      await saveLocalRestoreSnapshot(label, 'manual', payload);
      const updated = await loadLocalRestoreSnapshots();
      setRestoreSnapshots(updated);
    },
    [getCurrentBackupPayload, playCozyChime]
  );

  const handleApplyImportedOrRestoredBackup = useCallback(
    (payload: ReadingWorldBackupPayload, sourceLabel: string) => {
      setPendingConfirmModal({
        title: 'Restore Sanctuary from Backup?',
        itemLabel: sourceLabel,
        variant: 'restore',
        description: `This will restore ${payload.data.books.length} books (including ${payload.data.uploadedCovers.length} preserved book covers), ${payload.data.journalEntries.length} journal notes, ${payload.data.personalQuotes.length} quotes, ${payload.data.readingSessions.length} reading sessions, and ${payload.data.pets.length} pets. An automatic safety snapshot of your current library will be saved first.`,
        confirmButtonText: 'Restore Backup Now',
        onConfirm: async () => {
          playCelebrationFanfare();
          // Save an automatic safety snapshot before overwriting
          const currentPayload = getCurrentBackupPayload();
          await saveLocalRestoreSnapshot(
            'Auto Safety Snapshot (Before Restore)',
            'pre-restore',
            currentPayload
          );

          await persistFullBackupPayloadToStorage(payload);

          setBooks(payload.data.books);
          setJournalEntries(payload.data.journalEntries);
          setPersonalQuotes(payload.data.personalQuotes);
          setReadingSessions(payload.data.readingSessions);
          setPets(payload.data.pets);
          setWorldCustomization(payload.data.worldCustomization);
          setCustomGoals(payload.data.customGoals);
          setCustomAchievements(payload.data.customAchievements);
          setYearlyGoals(payload.data.yearlyGoals);
          setCharacter(payload.data.character);
          setLanternWarmth(payload.data.lightweightSettings.lanternWarmth);
          setAmbientSound(payload.data.lightweightSettings.ambientSound);
          setConfirmBeforeDelete(
            payload.data.lightweightSettings.confirmBeforeDelete
          );

          const updatedSnapshots = await loadLocalRestoreSnapshots();
          setRestoreSnapshots(updatedSnapshots);
          setLastSavedTimestamp(Date.now());
        },
      });
    },
    [getCurrentBackupPayload, playCelebrationFanfare]
  );

  const handleDeleteRestoreSnapshot = useCallback(
    (snapshotId: string, label: string) => {
      requestConfirmationOrExecute({
        title: 'Delete Saved Restore Point?',
        itemLabel: label,
        description:
          'Are you sure you want to delete this saved restore point snapshot from your device storage?',
        confirmButtonText: 'Yes, Delete Snapshot',
        onConfirm: async () => {
          playCozyChime();
          await deleteLocalRestoreSnapshot(snapshotId);
          const updated = await loadLocalRestoreSnapshots();
          setRestoreSnapshots(updated);
        },
      });
    },
    [playCozyChime, requestConfirmationOrExecute]
  );

  const handleRestoreStarterLibraryDefaults = useCallback(() => {
    setPendingConfirmModal({
      title: 'Reset to Starter Library Defaults?',
      itemLabel: 'Default Sample Library & Starter Sanctuary',
      description:
        'Are you sure you want to reset your library to the initial starter books, notes, quotes, and pets? An automatic safety snapshot of your current data and uploaded covers will be saved in Restore Points first so you can undo this anytime.',
      confirmButtonText: 'Yes, Reset to Starter',
      onConfirm: async () => {
        playCozyChime();
        const currentPayload = getCurrentBackupPayload();
        await saveLocalRestoreSnapshot(
          'Auto Safety Snapshot (Before Starter Reset)',
          'pre-reset',
          currentPayload
        );

        const defaultPayload = buildFullBackupPayload({
          books: INITIAL_BOOKS,
          journalEntries: INITIAL_JOURNAL_ENTRIES,
          personalQuotes: INITIAL_PERSONAL_QUOTES,
          readingSessions: INITIAL_READING_SESSIONS,
          pets: INITIAL_PETS,
          worldCustomization: INITIAL_WORLD_CUSTOMIZATION,
          customGoals: INITIAL_CUSTOM_GOALS,
          customAchievements: INITIAL_CUSTOM_ACHIEVEMENTS,
          yearlyGoals: { yearlyBookGoal: 12, yearlyPageGoal: 3500 },
          character: INITIAL_CHARACTER,
          lightweightSettings: {
            lanternWarmth: true,
            ambientSound: false,
            lastActiveSection: 'settings',
            confirmBeforeDelete: true,
          },
        });

        await persistFullBackupPayloadToStorage(defaultPayload);
        setBooks(INITIAL_BOOKS);
        setJournalEntries(INITIAL_JOURNAL_ENTRIES);
        setPersonalQuotes(INITIAL_PERSONAL_QUOTES);
        setReadingSessions(INITIAL_READING_SESSIONS);
        setPets(INITIAL_PETS);
        setWorldCustomization(INITIAL_WORLD_CUSTOMIZATION);
        setCustomGoals(INITIAL_CUSTOM_GOALS);
        setCustomAchievements(INITIAL_CUSTOM_ACHIEVEMENTS);
        setYearlyGoals({ yearlyBookGoal: 12, yearlyPageGoal: 3500 });
        setCharacter(INITIAL_CHARACTER);

        const updatedSnapshots = await loadLocalRestoreSnapshots();
        setRestoreSnapshots(updatedSnapshots);
        setLastSavedTimestamp(Date.now());
      },
    });
  }, [getCurrentBackupPayload, playCozyChime]);

  const currentSectionMeta = NAVIGATION_SECTIONS.find(
    (s) => s.id === activeSection
  )!;
  const activeThemeMeta = getEnvironmentThemeMeta(
    worldCustomization.environmentTheme
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row parchment-texture text-[#2A1A12] relative">
      {/* Soft Golden Lantern & Environment Theme Ambient Lighting Overlay */}
      {lanternWarmth && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 transition-all duration-500"
          style={{
            background: activeThemeMeta.roomOverlayStyle,
          }}
        />
      )}

      {/* Desktop Wooden Bookshelf Sidebar */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        lanternWarmth={lanternWarmth}
        onToggleLantern={() => setLanternWarmth((prev) => !prev)}
        ambientSound={ambientSound}
        onToggleSound={() => setAmbientSound((prev) => !prev)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-10">
        {/* Top Wooden Beam Bar (Follows 3-Zone Contract: 1-line Brand/Room Wordmark — Quick Room Links — 1 Primary Action) */}
        <header className="wood-beam-header text-[#FDF8EE] border-b-4 border-[#1C110A] px-3 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-6 w-full max-w-full overflow-hidden sticky top-0 z-30">
          {/* Zone 1: Single text element wordmark */}
          <button
            onClick={() => handleSelectSection('home')}
            className="font-serif text-sm sm:text-lg font-bold tracking-tight text-[#FDF8EE] truncate min-w-0 flex-1 sm:flex-initial text-left focus:outline-none"
          >
            Anoin’s Reading space
          </button>

          {/* Zone 2: Concise single-line text navigation links */}
          <nav
            aria-label="Quick Sanctuary Shortcuts"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-[#EBE0C9]"
          >
            <button
              onClick={() => handleSelectSection('home')}
              className={`hover:text-[#F4C47C] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'home' ? 'text-[#F4C47C] underline underline-offset-4' : ''
              }`}
            >
              Home Study
            </button>
            <button
              onClick={() => handleSelectSection('library')}
              className={`hover:text-[#F4C47C] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'library' ? 'text-[#F4C47C] underline underline-offset-4' : ''
              }`}
            >
              My Library
            </button>
            <button
              onClick={() => handleSelectSection('currently-reading')}
              className={`hover:text-[#F4C47C] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'currently-reading'
                  ? 'text-[#F4C47C] underline underline-offset-4'
                  : ''
              }`}
            >
              Reading Desk
            </button>
            <button
              onClick={() => handleSelectSection('journal')}
              className={`hover:text-[#F4C47C] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'journal' ? 'text-[#F4C47C] underline underline-offset-4' : ''
              }`}
            >
              Journal
            </button>
            <button
              onClick={() => handleSelectSection('pets')}
              className={`hover:text-[#F4C47C] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'pets' ? 'text-[#F4C47C] underline underline-offset-4' : ''
              }`}
            >
              My Pets
            </button>
            <button
              onClick={() => handleSelectSection('customize')}
              className={`hover:text-[#F4C47C] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'customize' ? 'text-[#F4C47C] underline underline-offset-4' : ''
              }`}
            >
              Customize World
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Fitted inside brown bar on mobile & desktop) */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() =>
                handleSelectSection(
                  activeSection === 'currently-reading' ? 'journal' : 'currently-reading'
                )
              }
              className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0"
            >
              {activeSection === 'currently-reading' ? (
                <>
                  <Feather className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F4C47C] shrink-0" />
                  <span>Open Journal</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F4C47C] shrink-0" />
                  <span>Current Book</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Active Room Viewport Container */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-6 pb-12">
          {activeSection === 'home' ? (
            <HomeView
              character={character}
              stats={liveStats}
              books={books}
              journalEntries={journalEntries}
              pet={pets[0] || INITIAL_PETS[0]}
              pets={pets}
              onUpdatePet={handleUpdatePet}
              worldCustomization={worldCustomization}
              onUpdateWorldCustomization={handleUpdateWorldCustomization}
              celebrationBookTitle={celebrationBookTitle}
              onDismissCelebration={() => setCelebrationBookTitle(null)}
              onNavigate={handleSelectSection}
              onOpenJournalForBook={handleOpenJournalForBook}
              onIncrementProgress={handleIncrementProgress}
              onUpdateBook={handleUpdateBook}
              onAddBook={handleAddBook}
              onDeleteBook={handleDeleteBook}
            />
          ) : (
            <SanctuarySectionView
              sectionId={activeSection}
              books={books}
              journalEntries={journalEntries}
              readingSessions={readingSessions}
              achievements={achievements}
              personalQuotes={personalQuotes}
              customGoals={customGoals}
              customAchievements={customAchievements}
              celebrationBookTitle={celebrationBookTitle}
              onDismissCelebration={() => setCelebrationBookTitle(null)}
              focusedJournalBookId={focusedJournalBookId}
              pets={pets}
              character={character}
              stats={liveStats}
              lanternWarmth={lanternWarmth}
              onToggleLantern={() => setLanternWarmth((prev) => !prev)}
              onUpdateCharacter={handleUpdateCharacter}
              onUpdateBook={handleUpdateBook}
              onUpdateBookProgress={handleUpdateBookProgress}
              onLogReadingSession={handleLogReadingSession}
              onUpdateGoals={handleUpdateGoals}
              onAddBook={handleAddBook}
              onDeleteBook={handleDeleteBook}
              onAdoptPet={handleAdoptPet}
              onUpdatePet={handleUpdatePet}
              onRemovePet={handleRemovePet}
              onAddJournalEntry={handleAddJournalEntry}
              onUpdateJournalEntry={handleUpdateJournalEntry}
              onDeleteJournalEntry={handleDeleteJournalEntry}
              onAddPersonalQuote={handleAddPersonalQuote}
              onUpdatePersonalQuote={handleUpdatePersonalQuote}
              onDeletePersonalQuote={handleDeletePersonalQuote}
              onAddCustomGoal={handleAddCustomGoal}
              onUpdateCustomGoal={handleUpdateCustomGoal}
              onDeleteCustomGoal={handleDeleteCustomGoal}
              onAddCustomAchievement={handleAddCustomAchievement}
              onUpdateCustomAchievement={handleUpdateCustomAchievement}
              onDeleteCustomAchievement={handleDeleteCustomAchievement}
              onOpenJournalForBook={handleOpenJournalForBook}
              onIncrementProgress={handleIncrementProgress}
              onNavigateHome={() => handleSelectSection('home')}
              onSelectSection={handleSelectSection}
              worldCustomization={worldCustomization}
              onUpdateWorldCustomization={handleUpdateWorldCustomization}
              yearlyGoals={yearlyGoals}
              lightweightSettings={{
                lanternWarmth,
                ambientSound,
                lastActiveSection: activeSection,
                confirmBeforeDelete,
              }}
              restoreSnapshots={restoreSnapshots}
              lastSavedTimestamp={lastSavedTimestamp}
              lastExportedTimestamp={lastExportedTimestamp}
              onToggleSound={() => setAmbientSound((prev) => !prev)}
              onToggleConfirmBeforeDelete={() =>
                setConfirmBeforeDelete((prev) => !prev)
              }
              onExportBackupFile={handleExportBackupFile}
              onCreateRestoreSnapshot={handleCreateRestoreSnapshot}
              onApplyImportedOrRestoredBackup={
                handleApplyImportedOrRestoredBackup
              }
              onDeleteRestoreSnapshot={handleDeleteRestoreSnapshot}
              onRestoreStarterLibraryDefaults={
                handleRestoreStarterLibraryDefaults
              }
            />
          )}
        </main>

        {/* Quiet Sanctuary Footer with Device-Local Storage Explanation */}
        <footer className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 border-t border-[#DCCBA8] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#593A2B]">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[#2A1A12]">
              <Flame className="w-3.5 h-3.5 text-[#D98A2B] shrink-0" />
              <span>
                Anoin’s Reading space · Handcrafted Private Reading Sanctuary
              </span>
            </div>
            <p className="text-[11px] text-[#754E3B]">
              Local data (books, uploaded covers, notes, quotes, history & pets)
              is stored on this device via IndexedDB &amp; localStorage and is
              not automatically synchronized to other devices.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectSection('settings')}
              className="underline hover:text-[#2A1A12] font-semibold"
            >
              Backup &amp; Restore Vault
            </button>
            <span aria-hidden="true">·</span>
            <span>Room: {currentSectionMeta.label}</span>
          </div>
        </footer>
      </div>

      {/* Global Confirmation Modal before Deleting Important Information or Restoring Backups */}
      <ConfirmActionModal
        config={pendingConfirmModal}
        onClose={() => setPendingConfirmModal(null)}
      />

      {/* Offline PWA Indicator */}
      <OfflineIndicator />

      {/* Mobile-Friendly Bottom Navigation Bar */}
      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        lanternWarmth={lanternWarmth}
        onToggleLantern={() => setLanternWarmth((prev) => !prev)}
      />
    </div>
  );
}
