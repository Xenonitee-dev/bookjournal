import {
  BookItem,
  CompanionPet,
  CustomAchievementItem,
  CustomReadingGoal,
  JournalEntryPreview,
  PersonalQuoteItem,
  ReaderCharacter,
  ReadingSession,
  SectionId,
  WorldCustomizationConfig,
} from '../types/readingWorld';
import {
  INITIAL_BOOKS,
  INITIAL_CHARACTER,
  INITIAL_CUSTOM_ACHIEVEMENTS,
  INITIAL_CUSTOM_GOALS,
  INITIAL_JOURNAL_ENTRIES,
  INITIAL_PERSONAL_QUOTES,
  INITIAL_PETS,
  INITIAL_READING_SESSIONS,
} from '../data/initialReadingData';
import { INITIAL_WORLD_CUSTOMIZATION } from '../data/worldCustomizationCatalog';

export const DB_NAME = 'MyLittleReadingWorldDB';
export const DB_VERSION = 8;

// IndexedDB Object Stores for Books, Uploaded Covers, Notes, Quotes, Reading History, Pets, and Larger Data
export const STORE_BOOKS = 'books_store';
export const STORE_COVERS = 'uploaded_covers_store';
export const STORE_JOURNAL = 'journal_store';
export const STORE_QUOTES = 'quotes_store';
export const STORE_SESSIONS = 'sessions_store';
export const STORE_PETS = 'pets_store';
export const STORE_CUSTOMIZATION = 'customization_store';
export const STORE_CUSTOM_GOALS = 'custom_goals_store';
export const STORE_CUSTOM_ACHIEVEMENTS = 'custom_achievements_store';
export const STORE_BACKUP_SNAPSHOTS = 'backup_snapshots_store';

// localStorage keys for lightweight settings & fallbacks
const LS_INITIALIZED_FLAG_KEY = 'mlrw_db_seeded_v1';
const LS_LIGHTWEIGHT_SETTINGS_KEY = 'mlrw_lightweight_settings_v1';
const LS_CHARACTER_SETTINGS_KEY = 'mlrw_character_settings_v1';
const LS_GOALS_KEY = 'mlrw_goals_persistent_v1';
const LS_LAST_SAVED_KEY = 'mlrw_last_saved_timestamp_v1';
const LS_LAST_EXPORT_KEY = 'mlrw_last_backup_exported_v1';

const LS_FALLBACK_KEY = 'mlrw_books_persistent_v1';
const LS_JOURNAL_FALLBACK_KEY = 'mlrw_journal_persistent_v1';
const LS_SESSIONS_FALLBACK_KEY = 'mlrw_sessions_persistent_v1';
const LS_PETS_FALLBACK_KEY = 'mlrw_pets_persistent_v2';
const LS_CUSTOMIZATION_KEY = 'mlrw_world_customization_v1';
const LS_QUOTES_KEY = 'mlrw_personal_quotes_v1';
const LS_CUSTOM_GOALS_KEY = 'mlrw_custom_goals_v1';
const LS_CUSTOM_ACHIEVEMENTS_KEY = 'mlrw_custom_achievements_v1';

export interface StoredReadingGoals {
  yearlyBookGoal: number;
  yearlyPageGoal: number;
}

export interface LightweightAppSettings {
  lanternWarmth: boolean;
  ambientSound: boolean;
  lastActiveSection: SectionId;
  confirmBeforeDelete: boolean;
}

export interface UploadedCoverRecord {
  bookId: string;
  coverDataUrl: string;
  bookTitle?: string;
  updatedAt: number;
}

export interface ReadingWorldBackupPayload {
  app: 'Anoin’s Reading space' | 'My Little Reading World';
  schemaVersion: number;
  exportedAt: string;
  exportedTimestamp: number;
  deviceNotice: string;
  data: {
    books: BookItem[];
    uploadedCovers: UploadedCoverRecord[];
    journalEntries: JournalEntryPreview[];
    personalQuotes: PersonalQuoteItem[];
    readingSessions: ReadingSession[];
    pets: CompanionPet[];
    worldCustomization: WorldCustomizationConfig;
    customGoals: CustomReadingGoal[];
    customAchievements: CustomAchievementItem[];
    yearlyGoals: StoredReadingGoals;
    character: ReaderCharacter;
    lightweightSettings: LightweightAppSettings;
  };
}

export interface LocalRestoreSnapshot {
  id: string;
  label: string;
  createdAt: number;
  createdDateDisplay: string;
  reason: 'manual' | 'pre-import' | 'pre-restore' | 'pre-reset';
  summary: {
    booksCount: number;
    uploadedCoversCount: number;
    notesCount: number;
    quotesCount: number;
    sessionsCount: number;
    petsCount: number;
  };
  payload: ReadingWorldBackupPayload;
}

function recordLastSavedTimestamp(): void {
  try {
    window.localStorage.setItem(LS_LAST_SAVED_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}

export function getLastSavedTimestamp(): number | null {
  try {
    const raw = window.localStorage.getItem(LS_LAST_SAVED_KEY);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

export function getLastExportedTimestamp(): number | null {
  try {
    const raw = window.localStorage.getItem(LS_LAST_EXPORT_KEY);
    return raw ? Number(raw) : null;
  } catch {
    return null;
  }
}

export function setLastExportedTimestamp(ts: number = Date.now()): void {
  try {
    window.localStorage.setItem(LS_LAST_EXPORT_KEY, String(ts));
  } catch {
    // Ignore errors
  }
}

function isDatabaseAlreadySeeded(): boolean {
  try {
    return window.localStorage.getItem(LS_INITIALIZED_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

function markDatabaseSeeded(): void {
  try {
    window.localStorage.setItem(LS_INITIALIZED_FLAG_KEY, 'true');
  } catch {
    // Ignore error
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_BOOKS)) {
        db.createObjectStore(STORE_BOOKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_COVERS)) {
        db.createObjectStore(STORE_COVERS, { keyPath: 'bookId' });
      }
      if (!db.objectStoreNames.contains(STORE_JOURNAL)) {
        db.createObjectStore(STORE_JOURNAL, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
        db.createObjectStore(STORE_SESSIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PETS)) {
        db.createObjectStore(STORE_PETS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CUSTOMIZATION)) {
        db.createObjectStore(STORE_CUSTOMIZATION, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_QUOTES)) {
        db.createObjectStore(STORE_QUOTES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CUSTOM_GOALS)) {
        db.createObjectStore(STORE_CUSTOM_GOALS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CUSTOM_ACHIEVEMENTS)) {
        db.createObjectStore(STORE_CUSTOM_ACHIEVEMENTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_BACKUP_SNAPSHOTS)) {
        db.createObjectStore(STORE_BACKUP_SNAPSHOTS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ============================================================================
// 1. UPLOADED COVERS STORE (Dedicated IndexedDB Store for Book Cover Images)
// ============================================================================

export async function loadUploadedCoversMap(): Promise<
  Record<string, UploadedCoverRecord>
> {
  const map: Record<string, UploadedCoverRecord> = {};
  try {
    const db = await openDatabase();
    const items = await new Promise<UploadedCoverRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_COVERS, 'readonly');
      const store = tx.objectStore(STORE_COVERS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as UploadedCoverRecord[]);
      req.onerror = () => reject(req.error);
    });
    db.close();
    for (const item of items || []) {
      if (item && item.bookId && item.coverDataUrl) {
        map[item.bookId] = item;
      }
    }
  } catch {
    // Ignore if IndexedDB unavailable
  }
  return map;
}

export async function syncUploadedCoversStore(books: BookItem[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_COVERS, 'readwrite');
      const store = tx.objectStore(STORE_COVERS);
      store.clear();
      for (const book of books) {
        if (book.coverImage && book.coverImage.trim().length > 0) {
          const record: UploadedCoverRecord = {
            bookId: book.id,
            coverDataUrl: book.coverImage,
            bookTitle: book.title,
            updatedAt: Date.now(),
          };
          store.put(record);
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore errors
  }
}

// ============================================================================
// 2. BOOKS & UPLOADED COVERS (IndexedDB Primary + Safe localStorage Fallback)
// ============================================================================

export async function loadPersistentBooks(): Promise<BookItem[]> {
  const coverMap = await loadUploadedCoversMap();

  try {
    const db = await openDatabase();
    const items = await new Promise<BookItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_BOOKS, 'readonly');
      const store = tx.objectStore(STORE_BOOKS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as BookItem[]);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (items && (items.length > 0 || isDatabaseAlreadySeeded())) {
      const hydrated = items.map((book) => ({
        ...book,
        coverImage:
          book.coverImage || coverMap[book.id]?.coverDataUrl || undefined,
      }));
      markDatabaseSeeded();
      return hydrated.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
  } catch {
    // Fallback to localStorage if IndexedDB is restricted
  }

  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BookItem[];
      if (Array.isArray(parsed) && (parsed.length > 0 || isDatabaseAlreadySeeded())) {
        return parsed.map((book) => ({
          ...book,
          coverImage:
            book.coverImage || coverMap[book.id]?.coverDataUrl || undefined,
        }));
      }
    }
  } catch {
    // Ignore parse errors
  }

  const seeded = INITIAL_BOOKS.map((book, idx) => ({
    ...book,
    personalReview: book.personalReview ?? book.notesPreview ?? '',
    createdAt: Date.now() - idx * 60000,
  }));
  markDatabaseSeeded();
  await savePersistentBooks(seeded);
  return seeded;
}

export async function savePersistentBooks(books: BookItem[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_BOOKS, STORE_COVERS], 'readwrite');
      const bookStore = tx.objectStore(STORE_BOOKS);
      const coverStore = tx.objectStore(STORE_COVERS);
      bookStore.clear();
      coverStore.clear();

      for (const book of books) {
        bookStore.put(book);
        if (book.coverImage && book.coverImage.trim().length > 0) {
          coverStore.put({
            bookId: book.id,
            coverDataUrl: book.coverImage,
            bookTitle: book.title,
            updatedAt: Date.now(),
          } satisfies UploadedCoverRecord);
        }
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB errors
  }

  // Save to localStorage fallback; if large uploaded covers exceed 5MB localStorage quota,
  // store lightweight metadata in localStorage while IndexedDB retains full cover images.
  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(books));
  } catch {
    try {
      const lightweightBooks = books.map((b) => ({
        ...b,
        coverImage: b.coverImage?.startsWith('data:') ? undefined : b.coverImage,
      }));
      window.localStorage.setItem(
        LS_FALLBACK_KEY,
        JSON.stringify(lightweightBooks)
      );
    } catch {
      // Ignore quota errors
    }
  }
  recordLastSavedTimestamp();
}

// ============================================================================
// 3. READING JOURNAL NOTES (IndexedDB)
// ============================================================================

export async function loadPersistentJournalEntries(): Promise<
  JournalEntryPreview[]
> {
  try {
    const db = await openDatabase();
    const items = await new Promise<JournalEntryPreview[]>((resolve, reject) => {
      const tx = db.transaction(STORE_JOURNAL, 'readonly');
      const store = tx.objectStore(STORE_JOURNAL);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as JournalEntryPreview[]);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (items && (items.length > 0 || isDatabaseAlreadySeeded())) {
      return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_JOURNAL_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as JournalEntryPreview[];
      if (Array.isArray(parsed) && (parsed.length > 0 || isDatabaseAlreadySeeded())) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  const seeded = INITIAL_JOURNAL_ENTRIES.map((entry, idx) => ({
    ...entry,
    createdAt: entry.createdAt || Date.now() - idx * 60000,
  }));
  await savePersistentJournalEntries(seeded);
  return seeded;
}

export async function savePersistentJournalEntries(
  entries: JournalEntryPreview[]
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_JOURNAL, 'readwrite');
      const store = tx.objectStore(STORE_JOURNAL);
      store.clear();
      for (const entry of entries) {
        store.put(entry);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(LS_JOURNAL_FALLBACK_KEY, JSON.stringify(entries));
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

// ============================================================================
// 4. READING HISTORY & SESSIONS (IndexedDB)
// ============================================================================

export async function loadPersistentReadingSessions(): Promise<
  ReadingSession[]
> {
  try {
    const db = await openDatabase();
    const items = await new Promise<ReadingSession[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SESSIONS, 'readonly');
      const store = tx.objectStore(STORE_SESSIONS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as ReadingSession[]);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (items && (items.length > 0 || isDatabaseAlreadySeeded())) {
      return items.sort((a, b) => b.timestamp - a.timestamp);
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_SESSIONS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ReadingSession[];
      if (Array.isArray(parsed) && (parsed.length > 0 || isDatabaseAlreadySeeded())) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  await savePersistentReadingSessions(INITIAL_READING_SESSIONS);
  return INITIAL_READING_SESSIONS;
}

export async function savePersistentReadingSessions(
  sessions: ReadingSession[]
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SESSIONS, 'readwrite');
      const store = tx.objectStore(STORE_SESSIONS);
      store.clear();
      for (const session of sessions) {
        store.put(session);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(
      LS_SESSIONS_FALLBACK_KEY,
      JSON.stringify(sessions)
    );
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

// ============================================================================
// 5. COMPANION PETS (IndexedDB)
// ============================================================================

export async function loadPersistentPets(): Promise<CompanionPet[]> {
  try {
    const db = await openDatabase();
    const items = await new Promise<CompanionPet[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PETS, 'readonly');
      const store = tx.objectStore(STORE_PETS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as CompanionPet[]);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (items && items.length > 0) {
      return items.sort((a, b) => (a.adoptedAt || 0) - (b.adoptedAt || 0));
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_PETS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CompanionPet[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  await savePersistentPets(INITIAL_PETS);
  return INITIAL_PETS;
}

export async function savePersistentPets(pets: CompanionPet[]): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PETS, 'readwrite');
      const store = tx.objectStore(STORE_PETS);
      store.clear();
      for (const pet of pets) {
        store.put(pet);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(LS_PETS_FALLBACK_KEY, JSON.stringify(pets));
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

// ============================================================================
// 6. WORLD CUSTOMIZATION & LARGER SANCTUARY DATA (IndexedDB)
// ============================================================================

export async function loadPersistentWorldCustomization(): Promise<WorldCustomizationConfig> {
  try {
    const db = await openDatabase();
    const record = await new Promise<
      (WorldCustomizationConfig & { id: string }) | undefined
    >((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOMIZATION, 'readonly');
      const store = tx.objectStore(STORE_CUSTOMIZATION);
      const req = store.get('main_sanctuary');
      req.onsuccess = () =>
        resolve(
          req.result as (WorldCustomizationConfig & { id: string }) | undefined
        );
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (record && record.environmentTheme) {
      const { id: _unused, ...rest } = record;
      return { ...INITIAL_WORLD_CUSTOMIZATION, ...rest };
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_CUSTOMIZATION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorldCustomizationConfig;
      if (parsed && parsed.environmentTheme) {
        return { ...INITIAL_WORLD_CUSTOMIZATION, ...parsed };
      }
    }
  } catch {
    // Ignore parse errors
  }

  await savePersistentWorldCustomization(INITIAL_WORLD_CUSTOMIZATION);
  return INITIAL_WORLD_CUSTOMIZATION;
}

export async function savePersistentWorldCustomization(
  config: WorldCustomizationConfig
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOMIZATION, 'readwrite');
      const store = tx.objectStore(STORE_CUSTOMIZATION);
      store.put({ ...config, id: 'main_sanctuary' });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(LS_CUSTOMIZATION_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

// ============================================================================
// 7. PERSONAL QUOTES, CUSTOM GOALS & CUSTOM ACHIEVEMENTS (IndexedDB)
// ============================================================================

export async function loadPersistentPersonalQuotes(): Promise<
  PersonalQuoteItem[]
> {
  try {
    const db = await openDatabase();
    const items = await new Promise<PersonalQuoteItem[]>((resolve, reject) => {
      const tx = db.transaction(STORE_QUOTES, 'readonly');
      const store = tx.objectStore(STORE_QUOTES);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as PersonalQuoteItem[]);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (items && (items.length > 0 || isDatabaseAlreadySeeded())) {
      return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_QUOTES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersonalQuoteItem[];
      if (Array.isArray(parsed) && (parsed.length > 0 || isDatabaseAlreadySeeded())) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  await savePersistentPersonalQuotes(INITIAL_PERSONAL_QUOTES);
  return INITIAL_PERSONAL_QUOTES;
}

export async function savePersistentPersonalQuotes(
  quotes: PersonalQuoteItem[]
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_QUOTES, 'readwrite');
      const store = tx.objectStore(STORE_QUOTES);
      store.clear();
      for (const quote of quotes) {
        store.put(quote);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(LS_QUOTES_KEY, JSON.stringify(quotes));
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

export async function loadPersistentCustomGoals(): Promise<
  CustomReadingGoal[]
> {
  try {
    const db = await openDatabase();
    const items = await new Promise<CustomReadingGoal[]>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_GOALS, 'readonly');
      const store = tx.objectStore(STORE_CUSTOM_GOALS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result as CustomReadingGoal[]);
      req.onerror = () => reject(req.error);
    });
    db.close();

    if (items && (items.length > 0 || isDatabaseAlreadySeeded())) {
      return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_CUSTOM_GOALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CustomReadingGoal[];
      if (Array.isArray(parsed) && (parsed.length > 0 || isDatabaseAlreadySeeded())) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  await savePersistentCustomGoals(INITIAL_CUSTOM_GOALS);
  return INITIAL_CUSTOM_GOALS;
}

export async function savePersistentCustomGoals(
  goals: CustomReadingGoal[]
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_GOALS, 'readwrite');
      const store = tx.objectStore(STORE_CUSTOM_GOALS);
      store.clear();
      for (const goal of goals) {
        store.put(goal);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(LS_CUSTOM_GOALS_KEY, JSON.stringify(goals));
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

export async function loadPersistentCustomAchievements(): Promise<
  CustomAchievementItem[]
> {
  try {
    const db = await openDatabase();
    const items = await new Promise<CustomAchievementItem[]>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_CUSTOM_ACHIEVEMENTS, 'readonly');
        const store = tx.objectStore(STORE_CUSTOM_ACHIEVEMENTS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as CustomAchievementItem[]);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();

    if (items && (items.length > 0 || isDatabaseAlreadySeeded())) {
      return items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
  } catch {
    // Fallback to localStorage
  }

  try {
    const raw = window.localStorage.getItem(LS_CUSTOM_ACHIEVEMENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CustomAchievementItem[];
      if (Array.isArray(parsed) && (parsed.length > 0 || isDatabaseAlreadySeeded())) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }

  await savePersistentCustomAchievements(INITIAL_CUSTOM_ACHIEVEMENTS);
  return INITIAL_CUSTOM_ACHIEVEMENTS;
}

export async function savePersistentCustomAchievements(
  achievements: CustomAchievementItem[]
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CUSTOM_ACHIEVEMENTS, 'readwrite');
      const store = tx.objectStore(STORE_CUSTOM_ACHIEVEMENTS);
      store.clear();
      for (const ach of achievements) {
        store.put(ach);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore IndexedDB error
  }

  try {
    window.localStorage.setItem(
      LS_CUSTOM_ACHIEVEMENTS_KEY,
      JSON.stringify(achievements)
    );
  } catch {
    // Ignore quota errors
  }
  recordLastSavedTimestamp();
}

// ============================================================================
// 8. LIGHTWEIGHT SETTINGS IN LOCALSTORAGE (Goals, Lantern, Sound, Character, Room)
// ============================================================================

export function loadStoredGoals(): StoredReadingGoals {
  try {
    const raw = window.localStorage.getItem(LS_GOALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredReadingGoals;
      if (parsed.yearlyBookGoal && parsed.yearlyPageGoal) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse error
  }
  return {
    yearlyBookGoal: 12,
    yearlyPageGoal: 3500,
  };
}

export function saveStoredGoals(goals: StoredReadingGoals): void {
  try {
    window.localStorage.setItem(LS_GOALS_KEY, JSON.stringify(goals));
    recordLastSavedTimestamp();
  } catch {
    // Ignore error
  }
}

export function loadLightweightSettings(): LightweightAppSettings {
  try {
    const raw = window.localStorage.getItem(LS_LIGHTWEIGHT_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LightweightAppSettings>;
      return {
        lanternWarmth:
          typeof parsed.lanternWarmth === 'boolean'
            ? parsed.lanternWarmth
            : true,
        ambientSound:
          typeof parsed.ambientSound === 'boolean'
            ? parsed.ambientSound
            : false,
        lastActiveSection: parsed.lastActiveSection || 'home',
        confirmBeforeDelete:
          typeof parsed.confirmBeforeDelete === 'boolean'
            ? parsed.confirmBeforeDelete
            : true,
      };
    }
  } catch {
    // Ignore parse error
  }
  return {
    lanternWarmth: true,
    ambientSound: false,
    lastActiveSection: 'home',
    confirmBeforeDelete: true,
  };
}

export function saveLightweightSettings(
  settings: LightweightAppSettings
): void {
  try {
    window.localStorage.setItem(
      LS_LIGHTWEIGHT_SETTINGS_KEY,
      JSON.stringify(settings)
    );
    recordLastSavedTimestamp();
  } catch {
    // Ignore error
  }
}

export function loadStoredCharacter(): ReaderCharacter {
  try {
    const raw = window.localStorage.getItem(LS_CHARACTER_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ReaderCharacter>;
      return {
        ...INITIAL_CHARACTER,
        ...parsed,
      };
    }
  } catch {
    // Ignore parse error
  }
  return INITIAL_CHARACTER;
}

export function saveStoredCharacter(character: ReaderCharacter): void {
  try {
    window.localStorage.setItem(
      LS_CHARACTER_SETTINGS_KEY,
      JSON.stringify(character)
    );
    recordLastSavedTimestamp();
  } catch {
    // Ignore error
  }
}

// ============================================================================
// 9. EXPORT BACKUP, IMPORT BACKUP & LOCAL RESTORE SNAPSHOTS
// ============================================================================

export function buildFullBackupPayload(state: {
  books: BookItem[];
  journalEntries: JournalEntryPreview[];
  personalQuotes: PersonalQuoteItem[];
  readingSessions: ReadingSession[];
  pets: CompanionPet[];
  worldCustomization: WorldCustomizationConfig;
  customGoals: CustomReadingGoal[];
  customAchievements: CustomAchievementItem[];
  yearlyGoals: StoredReadingGoals;
  character: ReaderCharacter;
  lightweightSettings: LightweightAppSettings;
}): ReadingWorldBackupPayload {
  const uploadedCovers: UploadedCoverRecord[] = state.books
    .filter((b) => Boolean(b.coverImage && b.coverImage.trim().length > 0))
    .map((b) => ({
      bookId: b.id,
      coverDataUrl: b.coverImage!,
      bookTitle: b.title,
      updatedAt: Date.now(),
    }));

  return {
    app: 'Anoin’s Reading space',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    exportedTimestamp: Date.now(),
    deviceNotice:
      'Local data is stored on this device using IndexedDB and localStorage and is not automatically synchronized to other devices. Import this backup file on any device to restore your complete reading world and uploaded book covers.',
    data: {
      books: state.books,
      uploadedCovers,
      journalEntries: state.journalEntries,
      personalQuotes: state.personalQuotes,
      readingSessions: state.readingSessions,
      pets: state.pets,
      worldCustomization: state.worldCustomization,
      customGoals: state.customGoals,
      customAchievements: state.customAchievements,
      yearlyGoals: state.yearlyGoals,
      character: state.character,
      lightweightSettings: state.lightweightSettings,
    },
  };
}

export function validateAndNormalizeBackupPayload(
  rawJson: unknown
): ReadingWorldBackupPayload | null {
  if (!rawJson || typeof rawJson !== 'object') return null;
  const candidate = rawJson as Partial<ReadingWorldBackupPayload>;
  if (!candidate.data || typeof candidate.data !== 'object') return null;

  const d = candidate.data;
  if (!Array.isArray(d.books)) return null;

  // Re-attach any uploaded covers from uploadedCovers array onto matching books so no cover is ever lost
  const coverMap: Record<string, string> = {};
  if (Array.isArray(d.uploadedCovers)) {
    for (const c of d.uploadedCovers) {
      if (c && c.bookId && c.coverDataUrl) {
        coverMap[c.bookId] = c.coverDataUrl;
      }
    }
  }

  const normalizedBooks: BookItem[] = d.books.map((book) => ({
    ...book,
    coverImage: book.coverImage || coverMap[book.id] || undefined,
  }));

  const normalizedCovers: UploadedCoverRecord[] = normalizedBooks
    .filter((b) => Boolean(b.coverImage))
    .map((b) => ({
      bookId: b.id,
      coverDataUrl: b.coverImage!,
      bookTitle: b.title,
      updatedAt: Date.now(),
    }));

  return {
    app: 'Anoin’s Reading space',
    schemaVersion: candidate.schemaVersion || DB_VERSION,
    exportedAt: candidate.exportedAt || new Date().toISOString(),
    exportedTimestamp: candidate.exportedTimestamp || Date.now(),
    deviceNotice:
      candidate.deviceNotice ||
      'Local data is stored on this device and is not automatically synchronized to other devices.',
    data: {
      books: normalizedBooks,
      uploadedCovers: normalizedCovers,
      journalEntries: Array.isArray(d.journalEntries)
        ? d.journalEntries
        : INITIAL_JOURNAL_ENTRIES,
      personalQuotes: Array.isArray(d.personalQuotes)
        ? d.personalQuotes
        : INITIAL_PERSONAL_QUOTES,
      readingSessions: Array.isArray(d.readingSessions)
        ? d.readingSessions
        : INITIAL_READING_SESSIONS,
      pets:
        Array.isArray(d.pets) && d.pets.length > 0 ? d.pets : INITIAL_PETS,
      worldCustomization: d.worldCustomization?.environmentTheme
        ? { ...INITIAL_WORLD_CUSTOMIZATION, ...d.worldCustomization }
        : INITIAL_WORLD_CUSTOMIZATION,
      customGoals: Array.isArray(d.customGoals)
        ? d.customGoals
        : INITIAL_CUSTOM_GOALS,
      customAchievements: Array.isArray(d.customAchievements)
        ? d.customAchievements
        : INITIAL_CUSTOM_ACHIEVEMENTS,
      yearlyGoals:
        d.yearlyGoals?.yearlyBookGoal && d.yearlyGoals?.yearlyPageGoal
          ? d.yearlyGoals
          : { yearlyBookGoal: 12, yearlyPageGoal: 3500 },
      character: d.character
        ? { ...INITIAL_CHARACTER, ...d.character }
        : INITIAL_CHARACTER,
      lightweightSettings: {
        lanternWarmth:
          typeof d.lightweightSettings?.lanternWarmth === 'boolean'
            ? d.lightweightSettings.lanternWarmth
            : true,
        ambientSound:
          typeof d.lightweightSettings?.ambientSound === 'boolean'
            ? d.lightweightSettings.ambientSound
            : false,
        lastActiveSection: d.lightweightSettings?.lastActiveSection || 'home',
        confirmBeforeDelete:
          typeof d.lightweightSettings?.confirmBeforeDelete === 'boolean'
            ? d.lightweightSettings.confirmBeforeDelete
            : true,
      },
    },
  };
}

export async function loadLocalRestoreSnapshots(): Promise<
  LocalRestoreSnapshot[]
> {
  try {
    const db = await openDatabase();
    const items = await new Promise<LocalRestoreSnapshot[]>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_BACKUP_SNAPSHOTS, 'readonly');
        const store = tx.objectStore(STORE_BACKUP_SNAPSHOTS);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result as LocalRestoreSnapshot[]);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();
    if (Array.isArray(items)) {
      return items.sort((a, b) => b.createdAt - a.createdAt);
    }
  } catch {
    // Ignore errors
  }
  return [];
}

export async function saveLocalRestoreSnapshot(
  label: string,
  reason: LocalRestoreSnapshot['reason'],
  payload: ReadingWorldBackupPayload
): Promise<LocalRestoreSnapshot> {
  const uploadedCoversCount = payload.data.books.filter((b) =>
    Boolean(b.coverImage && b.coverImage.startsWith('data:image/'))
  ).length;

  const snapshot: LocalRestoreSnapshot = {
    id: `snapshot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label,
    createdAt: Date.now(),
    createdDateDisplay: new Date().toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    reason,
    summary: {
      booksCount: payload.data.books.length,
      uploadedCoversCount,
      notesCount: payload.data.journalEntries.length,
      quotesCount: payload.data.personalQuotes.length,
      sessionsCount: payload.data.readingSessions.length,
      petsCount: payload.data.pets.length,
    },
    payload,
  };

  try {
    const existing = await loadLocalRestoreSnapshots();
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BACKUP_SNAPSHOTS, 'readwrite');
      const store = tx.objectStore(STORE_BACKUP_SNAPSHOTS);
      store.put(snapshot);
      // Keep up to 8 most recent snapshots so IndexedDB stays tidy
      const overflow = existing.slice(7);
      for (const old of overflow) {
        store.delete(old.id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore errors
  }

  return snapshot;
}

export async function deleteLocalRestoreSnapshot(
  snapshotId: string
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_BACKUP_SNAPSHOTS, 'readwrite');
      const store = tx.objectStore(STORE_BACKUP_SNAPSHOTS);
      store.delete(snapshotId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore errors
  }
}

export async function persistFullBackupPayloadToStorage(
  payload: ReadingWorldBackupPayload
): Promise<void> {
  markDatabaseSeeded();
  await Promise.all([
    savePersistentBooks(payload.data.books),
    savePersistentJournalEntries(payload.data.journalEntries),
    savePersistentPersonalQuotes(payload.data.personalQuotes),
    savePersistentReadingSessions(payload.data.readingSessions),
    savePersistentPets(payload.data.pets),
    savePersistentWorldCustomization(payload.data.worldCustomization),
    savePersistentCustomGoals(payload.data.customGoals),
    savePersistentCustomAchievements(payload.data.customAchievements),
  ]);
  saveStoredGoals(payload.data.yearlyGoals);
  saveStoredCharacter(payload.data.character);
  saveLightweightSettings(payload.data.lightweightSettings);
}
