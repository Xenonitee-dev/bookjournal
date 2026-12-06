import {
  BookItem,
  ReadingAchievement,
  ReadingSession,
  ReadingStatistics,
} from '../types/readingWorld';

/**
 * Computes live, reactive reading statistics from the user's books and reading sessions.
 * Updates automatically whenever any book's current page, total pages, or reading status changes.
 */
export function computeLiveReadingStatistics(
  books: BookItem[],
  sessions: ReadingSession[],
  yearlyBookGoal: number,
  yearlyPageGoal: number
): ReadingStatistics {
  const completedBooks = books.filter((b) => b.status === 'completed');
  const totalBooksCompleted = completedBooks.length;

  // Books completed this year (2026 or marked completed)
  const booksCompletedThisYear = completedBooks.length;

  // Total pages read across all books (sum of currentPage for reading/on-hold + totalPages for completed)
  const totalPagesRead = books.reduce((sum, book) => {
    const pages =
      book.status === 'completed'
        ? book.totalPages
        : Math.min(book.totalPages, Math.max(0, book.currentPage || 0));
    return sum + pages;
  }, 0);

  // Pages read this month from sessions (Dec 2026)
  const decemberSessionsPages = sessions
    .filter((s) => s.date.startsWith('2026-12'))
    .reduce((sum, s) => sum + s.pagesRead, 0);

  const pagesReadThisMonth = decemberSessionsPages;

  // Calculate consecutive daily reading streak from session dates (YYYY-MM-DD)
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.date)))
    .filter(Boolean)
    .sort()
    .reverse();

  let currentStreakDays = 0;
  if (uniqueDates.length > 0) {
    currentStreakDays = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const curr = new Date(`${uniqueDates[i]}T00:00:00`);
      const prev = new Date(`${uniqueDates[i + 1]}T00:00:00`);
      const diffDays = Math.round(
        (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        currentStreakDays += 1;
      } else if (diffDays > 1) {
        break;
      }
    }
  }

  // Favorite Genre based on most frequent genre in library
  const genreCounts: Record<string, number> = {};
  books.forEach((b) => {
    if (b.genre) {
      genreCounts[b.genre] = (genreCounts[b.genre] || 0) + 1;
    }
  });
  let favoriteGenre = 'Cozy Fantasy';
  let maxCount = 0;
  Object.entries(genreCounts).forEach(([genre, count]) => {
    if (count > maxCount) {
      maxCount = count;
      favoriteGenre = genre;
    }
  });

  // Total cozy hours logged from session durations + estimated pages
  const sessionMinutes = sessions.reduce(
    (sum, s) => sum + (s.durationMinutes || 20),
    0
  );
  const cozyHoursLogged = Math.max(
    1,
    Math.round((sessionMinutes + totalPagesRead * 1.1) / 60)
  );

  return {
    booksCompletedThisYear,
    totalBooksCompleted,
    yearlyBookGoal: Math.max(1, yearlyBookGoal),
    yearlyPageGoal: Math.max(100, yearlyPageGoal),
    totalPagesRead,
    pagesReadThisMonth,
    currentStreakDays,
    totalSessionsLogged: sessions.length,
    favoriteGenre,
    cozyHoursLogged,
  };
}

/**
 * Computes reactive reading achievements that unlock automatically as stats grow.
 */
export function computeReadingAchievements(
  stats: ReadingStatistics,
  books: BookItem[]
): ReadingAchievement[] {
  const favoritesCount = books.filter((b) => b.isFavorite).length;
  const customCoversCount = books.filter(
    (b) => b.coverImage && b.coverImage.startsWith('data:image')
  ).length;

  return [
    {
      id: 'ach-first-chapter',
      title: 'Lantern Keeper',
      description: 'Maintain a reading streak of at least 5 consecutive days.',
      category: 'streak',
      unlocked: stats.currentStreakDays >= 5,
      progressText: `${stats.currentStreakDays} / 5 streak days`,
      progressPercent: Math.min(
        100,
        Math.round((stats.currentStreakDays / 5) * 100)
      ),
    },
    {
      id: 'ach-five-books',
      title: 'Walnut Shelf Archivist',
      description: 'Complete 5 books in your personal library sanctuary.',
      category: 'books',
      unlocked: stats.totalBooksCompleted >= 5,
      progressText: `${stats.totalBooksCompleted} / 5 books completed`,
      progressPercent: Math.min(
        100,
        Math.round((stats.totalBooksCompleted / 5) * 100)
      ),
    },
    {
      id: 'ach-thousand-pages',
      title: 'Thousand-Page Traveler',
      description: 'Read 1,500 total pages across all volumes on your shelves.',
      category: 'pages',
      unlocked: stats.totalPagesRead >= 1500,
      progressText: `${stats.totalPagesRead.toLocaleString()} / 1,500 pages`,
      progressPercent: Math.min(
        100,
        Math.round((stats.totalPagesRead / 1500) * 100)
      ),
    },
    {
      id: 'ach-ten-sessions',
      title: 'Evening Tea Chronicler',
      description: 'Record 10 cozy reading sessions in your reading log.',
      category: 'sessions',
      unlocked: stats.totalSessionsLogged >= 10,
      progressText: `${stats.totalSessionsLogged} / 10 sessions logged`,
      progressPercent: Math.min(
        100,
        Math.round((stats.totalSessionsLogged / 10) * 100)
      ),
    },
    {
      id: 'ach-yearly-quest',
      title: 'Grand Sanctuary Scholar',
      description: 'Reach your annual reading goal for the year.',
      category: 'books',
      unlocked: stats.booksCompletedThisYear >= stats.yearlyBookGoal,
      progressText: `${stats.booksCompletedThisYear} / ${stats.yearlyBookGoal} yearly goal`,
      progressPercent: Math.min(
        100,
        Math.round((stats.booksCompletedThisYear / stats.yearlyBookGoal) * 100)
      ),
    },
    {
      id: 'ach-curated-collection',
      title: 'Curator of Beloved Editions',
      description:
        'Mark 4 favorite keepsake volumes or upload a custom book cover.',
      category: 'library',
      unlocked: favoritesCount >= 4 || customCoversCount >= 1,
      progressText: `${favoritesCount} favorites · ${customCoversCount} custom covers`,
      progressPercent: Math.min(
        100,
        Math.max(
          Math.round((favoritesCount / 4) * 100),
          customCoversCount >= 1 ? 100 : 0
        )
      ),
    },
  ];
}
