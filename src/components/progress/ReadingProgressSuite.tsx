import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Bookmark,
  Calendar as CalendarIcon,
  Clock,
  Flame,
  Trophy,
  Target,
  CheckCircle2,
  Plus,
  Star,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Award,
  TrendingUp,
} from 'lucide-react';
import {
  BookItem,
  BookStatus,
  CompanionPet,
  CustomAchievementItem,
  CustomReadingGoal,
  ReaderCharacter,
  ReadingAchievement,
  ReadingSession,
  ReadingStatistics,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import { PixelImage } from '../ui/PixelImage';
import { PixelCharacterStage } from '../character/PixelCharacterStage';
import { CustomGoalsAndAchievementsPanel } from './CustomGoalsAndAchievementsPanel';

interface ReadingProgressSuiteProps {
  activeTabMode: 'currently-reading' | 'history' | 'goals';
  books: BookItem[];
  sessions: ReadingSession[];
  stats: ReadingStatistics;
  achievements: ReadingAchievement[];
  customGoals: CustomReadingGoal[];
  customAchievements: CustomAchievementItem[];
  character: ReaderCharacter;
  pets?: CompanionPet[];
  worldCustomization?: WorldCustomizationConfig;
  celebrationBookTitle: string | null;
  onDismissCelebration: () => void;
  onUpdateBookProgress: (
    bookId: string,
    newCurrentPage: number,
    newTotalPages?: number,
    newStatus?: BookStatus,
    sessionMinutes?: number,
    sessionNote?: string
  ) => void;
  onLogReadingSession: (
    bookId: string,
    pagesRead: number,
    durationMinutes: number,
    date: string,
    note?: string
  ) => void;
  onUpdateGoals: (yearlyBookGoal: number, yearlyPageGoal: number) => void;
  onAddCustomGoal: (
    goal: Omit<CustomReadingGoal, 'id' | 'createdAt'>
  ) => string;
  onUpdateCustomGoal: (
    id: string,
    updates: Partial<CustomReadingGoal>
  ) => void;
  onDeleteCustomGoal: (id: string) => void;
  onAddCustomAchievement: (
    ach: Omit<CustomAchievementItem, 'id' | 'createdAt'>
  ) => string;
  onUpdateCustomAchievement: (
    id: string,
    updates: Partial<CustomAchievementItem>
  ) => void;
  onDeleteCustomAchievement: (id: string) => void;
  onInspectBook: (bookId: string) => void;
}

const STATUS_LABELS: Record<BookStatus, string> = {
  reading: 'Currently Reading',
  completed: 'Completed',
  wishlist: 'Want to Read',
  'on-hold': 'On Hold',
};

export const ReadingProgressSuite: React.FC<ReadingProgressSuiteProps> = ({
  activeTabMode,
  books,
  sessions,
  stats,
  achievements,
  customGoals,
  customAchievements,
  character,
  pets = [],
  worldCustomization,
  celebrationBookTitle,
  onDismissCelebration,
  onUpdateBookProgress,
  onLogReadingSession,
  onUpdateGoals,
  onAddCustomGoal,
  onUpdateCustomGoal,
  onDeleteCustomGoal,
  onAddCustomAchievement,
  onUpdateCustomAchievement,
  onDeleteCustomAchievement,
  onInspectBook,
}) => {
  // Quick Session Logger Form State
  const [sessionBookId, setSessionBookId] = useState<string>(
    books.find((b) => b.status === 'reading')?.id || books[0]?.id || ''
  );
  const [sessionPages, setSessionPages] = useState<number>(20);
  const [sessionMinutes, setSessionMinutes] = useState<number>(30);
  const [sessionDate, setSessionDate] = useState<string>('2026-12-05');
  const [sessionNote, setSessionNote] = useState<string>('');
  const [sessionSavedBanner, setSessionSavedBanner] = useState<string | null>(
    null
  );

  // Per-book direct page input state map
  const [pageDrafts, setPageDrafts] = useState<Record<string, number>>({});

  // Reading Calendar Month & Selected Date State (Default Dec 2026)
  const [calendarMonth, setCalendarMonth] = useState<{
    year: number;
    month: number; // 0-indexed (11 = December)
  }>({ year: 2026, month: 11 });
  const [selectedCalendarDate, setSelectedCalendarDate] =
    useState<string>('2026-12-05');

  // Yearly Goal Editor State
  const [isEditingGoals, setIsEditingGoals] = useState<boolean>(false);
  const [bookGoalInput, setBookGoalInput] = useState<number>(
    stats.yearlyBookGoal
  );
  const [pageGoalInput, setPageGoalInput] = useState<number>(
    stats.yearlyPageGoal
  );

  // Filter books for progress tracking
  const activeReadingBooks = books.filter((b) => b.status === 'reading');
  const completedBooks = books.filter((b) => b.status === 'completed');

  // Map YYYY-MM-DD -> total pages & sessions for the Reading Calendar
  const calendarDayMap = useMemo(() => {
    const map: Record<
      string,
      { totalPages: number; totalMinutes: number; sessions: ReadingSession[] }
    > = {};
    sessions.forEach((s) => {
      if (!map[s.date]) {
        map[s.date] = { totalPages: 0, totalMinutes: 0, sessions: [] };
      }
      map[s.date].totalPages += s.pagesRead;
      map[s.date].totalMinutes += s.durationMinutes;
      map[s.date].sessions.push(s);
    });
    return map;
  }, [sessions]);

  // Generate calendar grid days for calendarMonth
  const calendarDaysGrid = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: {
      dayNumber: number | null;
      dateStr: string | null;
      pagesRead: number;
      sessionCount: number;
    }[] = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({
        dayNumber: null,
        dateStr: null,
        pagesRead: 0,
        sessionCount: 0,
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${year}-${mm}-${dd}`;
      const dayInfo = calendarDayMap[dateStr];
      cells.push({
        dayNumber: d,
        dateStr,
        pagesRead: dayInfo?.totalPages || 0,
        sessionCount: dayInfo?.sessions.length || 0,
      });
    }

    return cells;
  }, [calendarMonth, calendarDayMap]);

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const handleLogSessionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionBookId || sessionPages <= 0) return;
    onLogReadingSession(
      sessionBookId,
      Number(sessionPages),
      Number(sessionMinutes) || 25,
      sessionDate || '2026-12-05',
      sessionNote.trim() || undefined
    );
    const targetBook = books.find((b) => b.id === sessionBookId);
    setSessionSavedBanner(
      `Logged +${sessionPages} pages for "${
        targetBook?.title || 'Book'
      }" on ${sessionDate}!`
    );
    setSessionNote('');
    window.setTimeout(() => setSessionSavedBanner(null), 3000);
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(
      Math.max(1, Number(bookGoalInput) || 12),
      Math.max(100, Number(pageGoalInput) || 3500)
    );
    setIsEditingGoals(false);
  };

  const bookGoalPercent = Math.min(
    100,
    Math.round((stats.booksCompletedThisYear / stats.yearlyBookGoal) * 100)
  );
  const pageGoalPercent = Math.min(
    100,
    Math.round((stats.totalPagesRead / stats.yearlyPageGoal) * 100)
  );

  const selectedDayInfo = calendarDayMap[selectedCalendarDate];

  return (
    <div className="space-y-8">
      {/* 1. Pixel Character Book Completion Celebration Banner (Triggers when completing any book) */}
      {celebrationBookTitle && (
        <section
          aria-label="Book Completion Celebration"
          className="pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE] p-5 sm:p-6 border-4 border-[#E8A44A] shadow-[6px_6px_0px_#1C110A]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#23422E] border border-[#E8A44A] font-pixel text-[10px] text-[#F4C47C]">
                <Trophy className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>VOLUME COMPLETED · 100% READ!</span>
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#FDF8EE]">
                Hooray! You finished “{celebrationBookTitle}”!
              </h3>
              <p className="text-xs sm:text-sm text-[#EBE0C9] leading-relaxed">
                Your pixel character is cheering beside the lantern! The book has
                been marked <strong>100% Completed</strong>, moved to your Completed
                wooden shelf, and your reading statistics & achievements have
                updated automatically.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onDismissCelebration}
                  className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2 text-xs font-semibold"
                >
                  Celebrate & Continue Reading
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <PixelCharacterStage
                character={character}
                followingPets={pets.filter((p) => p.isFollowingCharacter)}
                worldCustomization={worldCustomization}
                celebrationBookTitle={celebrationBookTitle}
                defaultPose="celebrating"
                showPortraitCard={false}
              />
            </div>
          </div>
        </section>
      )}

      {/* 2. Live Reading Statistics Summary Bar (Updates Automatically on Every Book Change) */}
      <section aria-label="Live Reading Statistics Overview">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="pixel-frame bg-[#FDF8EE] p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#593A2B]">
              <span>Total Pages Read</span>
              <BookOpen className="w-3.5 h-3.5 text-[#23422E]" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12] tabular-nums">
              {stats.totalPagesRead.toLocaleString()}
            </p>
            <p className="text-[11px] text-[#754E3B] tabular-nums">
              {stats.pagesReadThisMonth} pages this month
            </p>
          </div>

          <div className="pixel-frame bg-[#FDF8EE] p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#593A2B]">
              <span>Books Completed</span>
              <Trophy className="w-3.5 h-3.5 text-[#D98A2B]" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12] tabular-nums">
              {stats.totalBooksCompleted}
            </p>
            <p className="text-[11px] text-[#23422E] font-medium tabular-nums">
              {bookGoalPercent}% of {stats.yearlyBookGoal}-book goal
            </p>
          </div>

          <div className="pixel-frame bg-[#FDF8EE] p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#593A2B]">
              <span>Reading Streak</span>
              <Flame className="w-3.5 h-3.5 text-[#7A2E38]" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12] tabular-nums">
              {stats.currentStreakDays} Days
            </p>
            <p className="text-[11px] text-[#754E3B]">
              Consecutive daily reading
            </p>
          </div>

          <div className="pixel-frame bg-[#FDF8EE] p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#593A2B]">
              <span>Reading Sessions</span>
              <Clock className="w-3.5 h-3.5 text-[#23422E]" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12] tabular-nums">
              {stats.totalSessionsLogged}
            </p>
            <p className="text-[11px] text-[#754E3B] tabular-nums">
              ~{stats.cozyHoursLogged} cozy study hours
            </p>
          </div>

          <div className="col-span-2 lg:col-span-1 pixel-frame bg-[#FDF8EE] p-4 space-y-1">
            <div className="flex items-center justify-between text-xs text-[#593A2B]">
              <span>Achievements</span>
              <Award className="w-3.5 h-3.5 text-[#7A2E38]" />
            </div>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-[#2A1A12] tabular-nums">
              {achievements.filter((a) => a.unlocked).length} /{' '}
              {achievements.length}
            </p>
            <p className="text-[11px] text-[#23422E] font-medium">
              Badges unlocked
            </p>
          </div>
        </div>
      </section>

      {/* 3. Book-by-Book Progress Tracker & Easy Progress Updater */}
      {(activeTabMode === 'currently-reading' || activeTabMode === 'goals') && (
        <section
          aria-label="Active Reading Desk Progress Tracker"
          className="space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#DCCBA8] pb-3">
            <div>
              <span className="font-pixel text-[10px] text-[#23422E] uppercase">
                LIVE BOOK PROGRESS TRACKER
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
                Update Current Page, Total Pages, Percentage & Status
              </h3>
            </div>
            <span className="text-xs text-[#593A2B]">
              Completing any book triggers a celebration with your pixel character!
            </span>
          </div>

          <div className="space-y-4">
            {(activeReadingBooks.length > 0 ? activeReadingBooks : books).map(
              (book) => {
                const pct = Math.min(
                  100,
                  Math.round(
                    (book.currentPage / Math.max(1, book.totalPages)) * 100
                  )
                );
                const draftPage =
                  pageDrafts[book.id] !== undefined
                    ? pageDrafts[book.id]
                    : book.currentPage;

                return (
                  <article
                    key={book.id}
                    className="pixel-frame bg-[#FDF8EE] p-5 flex flex-col lg:flex-row gap-5 items-start lg:items-center"
                  >
                    {/* Cover */}
                    <div
                      onClick={() => onInspectBook(book.id)}
                      className="w-24 sm:w-28 shrink-0 border-2 border-[#2A1A12] shadow-[2px_2px_0px_#2A1A12] cursor-pointer hover:-translate-y-1 transition-transform"
                    >
                      <PixelImage
                        src={book.coverImage}
                        alt={book.title}
                        fallbackTitle={book.title}
                        spineColor={book.spineColor}
                      />
                    </div>

                    {/* Book Title, Status Selector, Page Slider & Direct Input */}
                    <div className="flex-1 min-w-0 space-y-3 w-full">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#754E3B]">
                            <span>{book.genre}</span>
                            {book.startedDate && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Started {book.startedDate}</span>
                              </>
                            )}
                          </div>
                          <h4
                            onClick={() => onInspectBook(book.id)}
                            className="font-serif text-xl font-bold text-[#2A1A12] hover:text-[#7A2E38] cursor-pointer"
                          >
                            {book.title}
                          </h4>
                          <p className="text-xs text-[#593A2B]">
                            by {book.author}
                          </p>
                        </div>

                        {/* Direct Reading Status Selector */}
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-semibold text-[#593A2B]">
                            Status:
                          </label>
                          <select
                            aria-label={`Reading status for ${book.title}`}
                            value={book.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as BookStatus;
                              const nextCurr =
                                nextStatus === 'completed'
                                  ? book.totalPages
                                  : book.currentPage;
                              onUpdateBookProgress(
                                book.id,
                                nextCurr,
                                book.totalPages,
                                nextStatus
                              );
                            }}
                            className="px-2.5 py-1.5 text-xs font-semibold bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
                          >
                            {(
                              [
                                'reading',
                                'completed',
                                'wishlist',
                                'on-hold',
                              ] as const
                            ).map((st) => (
                              <option key={st} value={st}>
                                {STATUS_LABELS[st]}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Percentage Progress Bar + Range Slider */}
                      <div className="p-3.5 bg-[#F6EFE0] border border-[#DCCBA8] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                          <div className="flex items-center gap-2">
                            <Bookmark className="w-3.5 h-3.5 text-[#7A2E38]" />
                            <span className="font-semibold text-[#2A1A12]">
                              Current Page:
                            </span>
                            <input
                              type="number"
                              min={0}
                              max={book.totalPages}
                              value={draftPage}
                              onChange={(e) => {
                                const val = Math.min(
                                  book.totalPages,
                                  Math.max(0, Number(e.target.value) || 0)
                                );
                                setPageDrafts((prev) => ({
                                  ...prev,
                                  [book.id]: val,
                                }));
                              }}
                              onBlur={() => {
                                if (draftPage !== book.currentPage) {
                                  onUpdateBookProgress(
                                    book.id,
                                    draftPage,
                                    book.totalPages
                                  );
                                }
                              }}
                              className="w-16 px-2 py-1 bg-[#FDF8EE] border border-[#754E3B] text-center font-bold text-[#2A1A12]"
                            />
                            <span>of</span>
                            <input
                              type="number"
                              min={1}
                              max={5000}
                              value={book.totalPages}
                              onChange={(e) => {
                                const newTotal = Math.max(
                                  1,
                                  Number(e.target.value) || 1
                                );
                                onUpdateBookProgress(
                                  book.id,
                                  Math.min(book.currentPage, newTotal),
                                  newTotal
                                );
                              }}
                              className="w-16 px-2 py-1 bg-[#FDF8EE] border border-[#754E3B] text-center font-semibold text-[#593A2B]"
                            />
                            <span>pages</span>
                          </div>

                          <span className="font-pixel text-xs text-[#23422E] px-2 py-0.5 bg-[#EBE0C9] border border-[#3E271C]">
                            {pct}% COMPLETED
                          </span>
                        </div>

                        {/* Visual Progress Bar */}
                        <div className="w-full h-3.5 bg-[#EBE0C9] border-2 border-[#3E271C] overflow-hidden">
                          <div
                            className="h-full bg-[#23422E] transition-all duration-150"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        {/* Interactive Range Slider for Smooth Page Dragging */}
                        <input
                          type="range"
                          min={0}
                          max={book.totalPages}
                          value={book.currentPage}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setPageDrafts((prev) => ({
                              ...prev,
                              [book.id]: val,
                            }));
                            onUpdateBookProgress(book.id, val, book.totalPages);
                          }}
                          aria-label={`Slide page progress for ${book.title}`}
                          className="w-full accent-[#23422E] cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Quick Progress Increment Buttons & Complete Trigger */}
                    <div className="flex flex-wrap lg:flex-col gap-2 w-full lg:w-auto justify-end">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookProgress(
                              book.id,
                              Math.min(book.totalPages, book.currentPage + 5),
                              book.totalPages
                            )
                          }
                          className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-3 py-2 text-xs font-semibold whitespace-nowrap"
                        >
                          +5 pp
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookProgress(
                              book.id,
                              Math.min(book.totalPages, book.currentPage + 10),
                              book.totalPages
                            )
                          }
                          className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-3 py-2 text-xs font-semibold whitespace-nowrap"
                        >
                          +10 pp
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookProgress(
                              book.id,
                              Math.min(book.totalPages, book.currentPage + 25),
                              book.totalPages
                            )
                          }
                          className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] px-3 py-2 text-xs font-semibold whitespace-nowrap"
                        >
                          +25 pp
                        </button>
                      </div>

                      {book.status !== 'completed' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateBookProgress(
                              book.id,
                              book.totalPages,
                              book.totalPages,
                              'completed'
                            )
                          }
                          className="pixel-button bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] border-[#E8A44A] px-3.5 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#F4C47C]" />
                          <span>Complete Book (100%)</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              }
            )}
          </div>
        </section>
      )}

      {/* 4. Yearly Reading Goals & Reading Achievements Grid */}
      {(activeTabMode === 'goals' || activeTabMode === 'currently-reading') && (
        <section
          aria-label="Yearly Reading Goals and Achievements"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left 5 Columns: Yearly Reading Goals Card with Custom Target Editor */}
          <div className="lg:col-span-5 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
              <div>
                <span className="font-pixel text-[10px] text-[#23422E] uppercase">
                  2026 SANCTUARY QUESTS
                </span>
                <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                  Yearly Reading Goals
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBookGoalInput(stats.yearlyBookGoal);
                  setPageGoalInput(stats.yearlyPageGoal);
                  setIsEditingGoals((prev) => !prev);
                }}
                className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-3 py-1.5 text-xs font-semibold"
              >
                {isEditingGoals ? 'Cancel' : 'Edit Targets'}
              </button>
            </div>

            {isEditingGoals ? (
              <form
                onSubmit={handleSaveGoals}
                className="p-4 bg-[#F6EFE0] border-2 border-[#754E3B] space-y-3"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                    Yearly Books Goal (2026)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={bookGoalInput}
                    onChange={(e) => setBookGoalInput(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                    Yearly Pages Goal (2026)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={100000}
                    step={100}
                    value={pageGoalInput}
                    onChange={(e) => setPageGoalInput(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B] tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full pixel-button bg-[#23422E] text-[#FDF8EE] py-2 text-xs font-semibold"
                >
                  Save Reading Goals
                </button>
              </form>
            ) : (
              <div className="space-y-5">
                {/* Annual Book Goal Meter */}
                <div className="p-4 bg-[#F6EFE0] border border-[#DCCBA8] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2A1A12] flex items-center gap-1.5">
                      <Target className="w-4 h-4 text-[#23422E]" />
                      <span>Annual Books Completed</span>
                    </span>
                    <span className="font-pixel text-[10px] text-[#23422E]">
                      {bookGoalPercent}%
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-2xl font-bold text-[#2A1A12] tabular-nums">
                      {stats.booksCompletedThisYear} / {stats.yearlyBookGoal}{' '}
                      Books
                    </span>
                    <span className="text-xs text-[#593A2B] tabular-nums">
                      {Math.max(
                        0,
                        stats.yearlyBookGoal - stats.booksCompletedThisYear
                      )}{' '}
                      left
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-[#EBE0C9] border-2 border-[#3E271C]">
                    <div
                      className="h-full bg-[#23422E] transition-all duration-150"
                      style={{ width: `${bookGoalPercent}%` }}
                    />
                  </div>
                </div>

                {/* Annual Page Goal Meter */}
                <div className="p-4 bg-[#F6EFE0] border border-[#DCCBA8] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2A1A12] flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-[#7A2E38]" />
                      <span>Annual Pages Turned</span>
                    </span>
                    <span className="font-pixel text-[10px] text-[#7A2E38]">
                      {pageGoalPercent}%
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-2xl font-bold text-[#2A1A12] tabular-nums">
                      {stats.totalPagesRead.toLocaleString()} /{' '}
                      {stats.yearlyPageGoal.toLocaleString()} pp
                    </span>
                    <span className="text-xs text-[#593A2B] tabular-nums">
                      {Math.max(
                        0,
                        stats.yearlyPageGoal - stats.totalPagesRead
                      ).toLocaleString()}{' '}
                      pp left
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-[#EBE0C9] border-2 border-[#3E271C]">
                    <div
                      className="h-full bg-[#7A2E38] transition-all duration-150"
                      style={{ width: `${pageGoalPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right 7 Columns: Pixel-Art Reading Achievements Showcase */}
          <div className="lg:col-span-7 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
              <div>
                <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                  SANCTUARY BADGES & MILESTONES
                </span>
                <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                  Reading Achievements
                </h3>
              </div>
              <span className="font-pixel text-[10px] text-[#23422E] tabular-nums">
                {achievements.filter((a) => a.unlocked).length} OF{' '}
                {achievements.length} UNLOCKED
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {achievements.map((ach) => (
                <div
                  key={ach.id}
                  className={`p-3.5 border-2 transition-colors flex flex-col justify-between space-y-2.5 ${
                    ach.unlocked
                      ? 'bg-[#F6EFE0] border-[#23422E] shadow-[2px_2px_0px_#2A1A12]'
                      : 'bg-[#F6EFE0]/50 border-[#DCCBA8] opacity-80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 shrink-0 border-2 flex items-center justify-center ${
                          ach.unlocked
                            ? 'bg-[#23422E] border-[#1C110A] text-[#F4C47C]'
                            : 'bg-[#EBE0C9] border-[#754E3B] text-[#754E3B]'
                        }`}
                      >
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-serif text-sm font-bold text-[#2A1A12]">
                          {ach.title}
                        </h4>
                        <span className="font-pixel text-[9px] text-[#7A2E38] uppercase">
                          {ach.unlocked ? 'UNLOCKED' : 'IN PROGRESS'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#593A2B] leading-snug">
                    {ach.description}
                  </p>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-[#593A2B] tabular-nums">
                      <span>{ach.progressText}</span>
                      <span className="font-pixel text-[9px]">
                        {ach.progressPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#EBE0C9] border border-[#3E271C]">
                      <div
                        className={`h-full ${
                          ach.unlocked ? 'bg-[#23422E]' : 'bg-[#D98A2B]'
                        }`}
                        style={{ width: `${ach.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4B. Personal Reading Goals & Custom Achievements Manager (Add, Edit, Delete) */}
      {(activeTabMode === 'goals' || activeTabMode === 'currently-reading') && (
        <CustomGoalsAndAchievementsPanel
          books={books}
          autoAchievements={achievements}
          customGoals={customGoals}
          customAchievements={customAchievements}
          onAddCustomGoal={onAddCustomGoal}
          onUpdateCustomGoal={onUpdateCustomGoal}
          onDeleteCustomGoal={onDeleteCustomGoal}
          onAddCustomAchievement={onAddCustomAchievement}
          onUpdateCustomAchievement={onUpdateCustomAchievement}
          onDeleteCustomAchievement={onDeleteCustomAchievement}
          onInspectBook={onInspectBook}
        />
      )}

      {/* 5. Interactive Reading Calendar & Reading Sessions Logger */}
      <section
        aria-label="Reading Calendar and Reading Sessions"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left 7 Columns: Interactive Monthly Reading Calendar */}
        <div className="lg:col-span-7 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#DCCBA8] pb-3">
            <div>
              <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                DAILY HABIT & STREAK CALENDAR
              </span>
              <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                Reading Calendar ({monthNames[calendarMonth.month]}{' '}
                {calendarMonth.year})
              </h3>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth((prev) =>
                    prev.month === 0
                      ? { year: prev.year - 1, month: 11 }
                      : { year: prev.year, month: prev.month - 1 }
                  )
                }
                aria-label="Previous month"
                className="pixel-button bg-[#F6EFE0] text-[#2A1A12] p-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCalendarMonth({ year: 2026, month: 11 })}
                className="px-2.5 py-1 text-xs font-semibold bg-[#F6EFE0] border border-[#754E3B] text-[#2A1A12]"
              >
                Dec 2026
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth((prev) =>
                    prev.month === 11
                      ? { year: prev.year + 1, month: 0 }
                      : { year: prev.year, month: prev.month + 1 }
                  )
                }
                aria-label="Next month"
                className="pixel-button bg-[#F6EFE0] text-[#2A1A12] p-1.5"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1.5 text-center font-pixel text-[10px] text-[#593A2B]">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDaysGrid.map((cell, idx) => {
              if (!cell.dayNumber || !cell.dateStr) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="h-14 sm:h-16 bg-[#F6EFE0]/40 border border-transparent"
                  />
                );
              }

              const isSelected = selectedCalendarDate === cell.dateStr;
              const hasReading = cell.pagesRead > 0;

              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  onClick={() => setSelectedCalendarDate(cell.dateStr!)}
                  className={`h-14 sm:h-16 p-1.5 border-2 flex flex-col items-start justify-between transition-colors text-left ${
                    isSelected
                      ? 'border-[#E8A44A] bg-[#2A1A12] text-[#FDF8EE] shadow-[2px_2px_0px_#1C110A]'
                      : hasReading
                      ? 'border-[#23422E] bg-[#23422E] text-[#FDF8EE]'
                      : 'border-[#DCCBA8] bg-[#F6EFE0] text-[#2A1A12] hover:border-[#754E3B]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span className="text-xs font-bold tabular-nums">
                      {cell.dayNumber}
                    </span>
                    {hasReading && (
                      <Flame className="w-3 h-3 text-[#F4C47C] shrink-0" />
                    )}
                  </div>
                  {hasReading ? (
                    <span className="font-pixel text-[9px] text-[#F4C47C] tabular-nums truncate w-full">
                      {cell.pagesRead} pp
                    </span>
                  ) : (
                    <span className="text-[9px] opacity-40">—</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Calendar Day Activity Breakdown */}
          <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#754E3B] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                READING LOG FOR {selectedCalendarDate}
              </span>
              <span className="text-xs font-semibold text-[#23422E] tabular-nums">
                {selectedDayInfo
                  ? `${selectedDayInfo.totalPages} pages · ${selectedDayInfo.totalMinutes} mins`
                  : '0 pages logged'}
              </span>
            </div>

            {selectedDayInfo ? (
              <ul className="space-y-1.5">
                {selectedDayInfo.sessions.map((s) => (
                  <li
                    key={s.id}
                    className="p-2 bg-[#FDF8EE] border border-[#DCCBA8] text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-serif font-bold text-[#2A1A12] truncate">
                        {s.bookTitle}
                      </p>
                      {s.note && (
                        <p className="text-[11px] text-[#593A2B] italic truncate">
                          “{s.note}”
                        </p>
                      )}
                    </div>
                    <span className="font-pixel text-[10px] text-[#23422E] shrink-0 tabular-nums">
                      +{s.pagesRead} pp ({s.durationMinutes}m)
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#593A2B]">
                No reading session recorded for this date yet. Use the session
                logger on the right to log pages for {selectedCalendarDate}.
              </p>
            )}
          </div>
        </div>

        {/* Right 5 Columns: Log Reading Session Form + Recent Sessions Feed */}
        <div className="lg:col-span-5 space-y-6">
          {/* Log a Reading Session Form */}
          <form
            onSubmit={handleLogSessionSubmit}
            className="pixel-frame bg-[#FDF8EE] p-5 space-y-3.5"
          >
            <div className="border-b-2 border-[#DCCBA8] pb-2.5">
              <span className="font-pixel text-[10px] text-[#23422E] uppercase">
                RECORD COZY SESSION
              </span>
              <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                Log a Reading Session
              </h3>
            </div>

            {sessionSavedBanner && (
              <div className="p-2.5 bg-[#23422E] text-[#FDF8EE] border border-[#1C110A] text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F4C47C] shrink-0" />
                <span>{sessionSavedBanner}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Book Read *
              </label>
              <select
                value={sessionBookId}
                onChange={(e) => setSessionBookId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] text-[#2A1A12]"
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.currentPage}/{b.totalPages} pp)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Pages Read *
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  required
                  value={sessionPages}
                  onChange={(e) => setSessionPages(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Minutes
                </label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={sessionMinutes}
                  onChange={(e) => setSessionMinutes(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Date
                </label>
                <input
                  type="text"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="w-full px-2.5 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Session Note (Optional)
              </label>
              <input
                type="text"
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
                placeholder="e.g., Evening chapter by the hearth with hojicha..."
                className="w-full px-3 py-2 text-xs bg-[#F6EFE0] border-2 border-[#754E3B]"
              />
            </div>

            <button
              type="submit"
              className="w-full pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4 text-[#F4C47C]" />
              <span>Log Session & Update Book Progress</span>
            </button>
          </form>

          {/* Recent Reading Sessions Log */}
          <div className="pixel-frame bg-[#FDF8EE] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#DCCBA8] pb-2">
              <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
                Recent Reading Sessions
              </h4>
              <span className="font-pixel text-[10px] text-[#7A2E38] tabular-nums">
                {sessions.length} SESSIONS
              </span>
            </div>

            <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {sessions.slice(0, 10).map((s) => (
                <li
                  key={s.id}
                  className="p-2.5 bg-[#F6EFE0] border border-[#DCCBA8] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] text-[#754E3B]">
                    <span className="flex items-center gap-1 font-medium text-[#2A1A12]">
                      <CalendarIcon className="w-3 h-3 text-[#7A2E38]" />
                      {s.date}
                    </span>
                    <span className="font-pixel text-[10px] text-[#23422E] tabular-nums">
                      +{s.pagesRead} pp · {s.durationMinutes} mins (p.{s.startPage}→
                      {s.endPage})
                    </span>
                  </div>
                  <p className="font-serif font-bold text-[#2A1A12]">
                    {s.bookTitle}
                  </p>
                  {s.note && (
                    <p className="text-[#593A2B] italic">“{s.note}”</p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Complete Chronological Reading History Timeline */}
      <section aria-label="Reading History Timeline" className="space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
          <div>
            <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
              COMPLETED VOLUMES ARCHIVE
            </span>
            <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
              Chronological Reading History ({completedBooks.length} Completed)
            </h3>
          </div>
        </div>

        <div className="pixel-frame bg-[#FDF8EE] divide-y divide-[#EBE0C9]">
          {completedBooks.map((book) => (
            <div
              key={book.id}
              onClick={() => onInspectBook(book.id)}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-[#F6EFE0] transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 shrink-0 border-2 border-[#2A1A12]">
                  <PixelImage
                    src={book.coverImage}
                    alt={book.title}
                    fallbackTitle={book.title}
                    spineColor={book.spineColor}
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#754E3B] mb-1">
                    <span className="font-semibold text-[#23422E]">
                      100% Completed ({book.completedDate || '2026'})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{book.genre}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {book.totalPages} / {book.totalPages} pages
                    </span>
                  </div>
                  <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
                    {book.title}
                  </h4>
                  <p className="text-xs text-[#593A2B]">by {book.author}</p>
                  {(book.personalReview || book.notesPreview) && (
                    <p className="text-xs text-[#3E271C] italic mt-1 line-clamp-2">
                      “{book.personalReview || book.notesPreview}”
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {book.rating && (
                  <div className="flex items-center gap-1 text-sm font-semibold text-[#D98A2B] tabular-nums">
                    <Star className="w-4 h-4 fill-[#D98A2B]" />
                    <span>{book.rating}.0 / 5.0</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
