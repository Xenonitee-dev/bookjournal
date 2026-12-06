import React, { useState } from 'react';
import {
  Target,
  Trophy,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  BookOpen,
  Flame,
  Sparkles,
  Check,
  X,
  Award,
} from 'lucide-react';
import {
  AchievementBadgeStyle,
  BookItem,
  CustomAchievementItem,
  CustomGoalCategory,
  CustomReadingGoal,
  ReadingAchievement,
} from '../../types/readingWorld';

interface CustomGoalsAndAchievementsPanelProps {
  books: BookItem[];
  autoAchievements: ReadingAchievement[];
  customGoals: CustomReadingGoal[];
  customAchievements: CustomAchievementItem[];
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

const BADGE_STYLE_META: Record<
  AchievementBadgeStyle,
  { label: string; bg: string; iconColor: string }
> = {
  'gold-chalice': {
    label: 'Golden Chalice',
    bg: 'bg-[#754E3B] border-[#E8A44A]',
    iconColor: 'text-[#F4C47C]',
  },
  'emerald-tome': {
    label: 'Emerald Tome',
    bg: 'bg-[#23422E] border-[#E8A44A]',
    iconColor: 'text-[#F4C47C]',
  },
  'crimson-lantern': {
    label: 'Crimson Lantern',
    bg: 'bg-[#7A2E38] border-[#E8A44A]',
    iconColor: 'text-[#F4C47C]',
  },
  'starlight-quill': {
    label: 'Starlight Quill',
    bg: 'bg-[#1E2D3D] border-[#E8A44A]',
    iconColor: 'text-[#F4C47C]',
  },
};

export const CustomGoalsAndAchievementsPanel: React.FC<
  CustomGoalsAndAchievementsPanelProps
> = ({
  books,
  autoAchievements,
  customGoals,
  customAchievements,
  onAddCustomGoal,
  onUpdateCustomGoal,
  onDeleteCustomGoal,
  onAddCustomAchievement,
  onUpdateCustomAchievement,
  onDeleteCustomAchievement,
  onInspectBook,
}) => {
  // Custom Goal Form State
  const [showGoalForm, setShowGoalForm] = useState<boolean>(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [goalTitle, setGoalTitle] = useState<string>('');
  const [goalCategory, setGoalCategory] =
    useState<CustomGoalCategory>('books');
  const [goalTarget, setGoalTarget] = useState<number>(5);
  const [goalCurrent, setGoalCurrent] = useState<number>(1);
  const [goalUnit, setGoalUnit] = useState<string>('books');
  const [goalBookId, setGoalBookId] = useState<string>('');
  const [goalDeadline, setGoalDeadline] = useState<string>('2026-12-31');
  const [goalNotes, setGoalNotes] = useState<string>('');
  const [deleteGoalConfirmId, setDeleteGoalConfirmId] = useState<string | null>(
    null
  );

  // Custom Achievement Form State
  const [showAchForm, setShowAchForm] = useState<boolean>(false);
  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [achTitle, setAchTitle] = useState<string>('');
  const [achDescription, setAchDescription] = useState<string>('');
  const [achBadgeStyle, setAchBadgeStyle] =
    useState<AchievementBadgeStyle>('gold-chalice');
  const [achBookId, setAchBookId] = useState<string>('');
  const [achProgress, setAchProgress] = useState<number>(100);
  const [achUnlocked, setAchUnlocked] = useState<boolean>(true);
  const [deleteAchConfirmId, setDeleteAchConfirmId] = useState<string | null>(
    null
  );

  const openAddGoalForm = () => {
    setEditingGoalId(null);
    setGoalTitle('');
    setGoalCategory('books');
    setGoalTarget(4);
    setGoalCurrent(0);
    setGoalUnit('books');
    setGoalBookId('');
    setGoalDeadline('2026-12-31');
    setGoalNotes('');
    setShowGoalForm(true);
  };

  const openEditGoalForm = (goal: CustomReadingGoal) => {
    setEditingGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalCategory(goal.category);
    setGoalTarget(goal.targetValue);
    setGoalCurrent(goal.currentValue);
    setGoalUnit(goal.unitLabel);
    setGoalBookId(goal.linkedBookId || '');
    setGoalDeadline(goal.deadlineDate || '');
    setGoalNotes(goal.notes || '');
    setShowGoalForm(true);
  };

  const handleSaveGoalForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const cleanTarget = Math.max(1, Number(goalTarget) || 1);
    const cleanCurrent = Math.max(0, Math.min(cleanTarget, Number(goalCurrent) || 0));
    const isCompleted = cleanCurrent >= cleanTarget;

    if (editingGoalId) {
      onUpdateCustomGoal(editingGoalId, {
        title: goalTitle.trim(),
        category: goalCategory,
        targetValue: cleanTarget,
        currentValue: cleanCurrent,
        unitLabel: goalUnit.trim() || 'books',
        linkedBookId: goalBookId || undefined,
        deadlineDate: goalDeadline.trim() || undefined,
        notes: goalNotes.trim() || undefined,
        completed: isCompleted,
      });
    } else {
      onAddCustomGoal({
        title: goalTitle.trim(),
        category: goalCategory,
        targetValue: cleanTarget,
        currentValue: cleanCurrent,
        unitLabel: goalUnit.trim() || 'books',
        linkedBookId: goalBookId || undefined,
        deadlineDate: goalDeadline.trim() || undefined,
        notes: goalNotes.trim() || undefined,
        completed: isCompleted,
      });
    }

    setShowGoalForm(false);
    setEditingGoalId(null);
  };

  const openAddAchForm = () => {
    setEditingAchId(null);
    setAchTitle('');
    setAchDescription('');
    setAchBadgeStyle('gold-chalice');
    setAchBookId('');
    setAchProgress(100);
    setAchUnlocked(true);
    setShowAchForm(true);
  };

  const openEditAchForm = (ach: CustomAchievementItem) => {
    setEditingAchId(ach.id);
    setAchTitle(ach.title);
    setAchDescription(ach.description);
    setAchBadgeStyle(ach.badgeStyle);
    setAchBookId(ach.linkedBookId || '');
    setAchProgress(ach.progressPercent);
    setAchUnlocked(ach.unlocked);
    setShowAchForm(true);
  };

  const handleSaveAchForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achTitle.trim()) return;
    const clampedPct = Math.max(0, Math.min(100, Number(achProgress) || 0));
    const finalUnlocked = achUnlocked || clampedPct >= 100;

    if (editingAchId) {
      onUpdateCustomAchievement(editingAchId, {
        title: achTitle.trim(),
        description: achDescription.trim() || 'Personal reading milestone.',
        badgeStyle: achBadgeStyle,
        linkedBookId: achBookId || undefined,
        unlocked: finalUnlocked,
        unlockedDate: finalUnlocked ? 'Dec 05, 2026' : undefined,
        progressPercent: finalUnlocked ? 100 : clampedPct,
      });
    } else {
      onAddCustomAchievement({
        title: achTitle.trim(),
        description: achDescription.trim() || 'Personal reading milestone.',
        badgeStyle: achBadgeStyle,
        linkedBookId: achBookId || undefined,
        unlocked: finalUnlocked,
        unlockedDate: finalUnlocked ? 'Dec 05, 2026' : undefined,
        progressPercent: finalUnlocked ? 100 : clampedPct,
      });
    }

    setShowAchForm(false);
    setEditingAchId(null);
  };

  return (
    <div className="space-y-8">
      {/* PART A: Personal Reading Goals & Quests (Add, Edit, Update Progress, Delete) */}
      <section
        aria-label="Personal Reading Goals and Quests"
        className="pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#DCCBA8] pb-4">
          <div>
            <span className="font-pixel text-[10px] text-[#23422E] uppercase">
              CUSTOM READING QUESTS · CONNECTED TO YOUR COLLECTION
            </span>
            <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
              Personal Reading Goals & Quests ({customGoals.length})
            </h3>
            <p className="text-xs text-[#593A2B]">
              Create, edit, track, and complete personal reading goals linked to
              any book or genre on your shelves.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddGoalForm}
            className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F4C47C]" />
            <span>+ Add Reading Goal</span>
          </button>
        </div>

        {/* Add / Edit Goal Form */}
        {showGoalForm && (
          <form
            onSubmit={handleSaveGoalForm}
            className="p-4 sm:p-5 bg-[#F6EFE0] border-2 border-[#2A1A12] shadow-[4px_4px_0px_#2A1A12] space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DCCBA8] pb-2">
              <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
                {editingGoalId
                  ? 'Edit Personal Reading Goal'
                  : 'Create New Personal Reading Goal'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setShowGoalForm(false);
                  setEditingGoalId(null);
                }}
                className="text-[#593A2B] hover:text-[#2A1A12]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Goal Title *
                </label>
                <input
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="e.g., Read 5 Cozy Fantasy Books This Winter"
                  className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Category
                </label>
                <select
                  value={goalCategory}
                  onChange={(e) => {
                    const cat = e.target.value as CustomGoalCategory;
                    setGoalCategory(cat);
                    if (cat === 'pages') setGoalUnit('pages');
                    else if (cat === 'streak') setGoalUnit('days');
                    else setGoalUnit('books');
                  }}
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                >
                  <option value="books">Books Target</option>
                  <option value="pages">Pages Target</option>
                  <option value="genre">Genre Quest</option>
                  <option value="streak">Streak Habit</option>
                  <option value="habit">Cozy Ritual</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Target Date (Optional)
                </label>
                <input
                  type="text"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Current
                </label>
                <input
                  type="number"
                  min={0}
                  value={goalCurrent}
                  onChange={(e) => setGoalCurrent(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Target *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Unit Label
                </label>
                <input
                  type="text"
                  value={goalUnit}
                  onChange={(e) => setGoalUnit(e.target.value)}
                  placeholder="books / pages"
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Connected Book from Collection (Optional)
                </label>
                <select
                  value={goalBookId}
                  onChange={(e) => setGoalBookId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                >
                  <option value="">— General Library Goal —</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.currentPage}/{b.totalPages} pp)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                Personal Notes / Reward Idea
              </label>
              <input
                type="text"
                value={goalNotes}
                onChange={(e) => setGoalNotes(e.target.value)}
                placeholder="e.g., Brew ceremonial matcha when we finish!"
                className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowGoalForm(false);
                  setEditingGoalId(null);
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
                <span>{editingGoalId ? 'Save Goal Changes' : 'Save Goal'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Custom Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customGoals.map((goal) => {
            const linkedBook = books.find((b) => b.id === goal.linkedBookId);
            const liveCurrent =
              linkedBook && goal.unitLabel === 'pages'
                ? linkedBook.currentPage
                : goal.currentValue;
            const liveTarget =
              linkedBook && goal.unitLabel === 'pages'
                ? linkedBook.totalPages
                : goal.targetValue;
            const pct = Math.min(
              100,
              Math.round((liveCurrent / Math.max(1, liveTarget)) * 100)
            );
            const isDone = goal.completed || pct >= 100;

            return (
              <article
                key={goal.id}
                className={`p-4 border-2 flex flex-col justify-between space-y-3 ${
                  isDone
                    ? 'bg-[#F6EFE0] border-[#23422E] shadow-[3px_3px_0px_#23422E]'
                    : 'bg-[#F6EFE0] border-[#754E3B] shadow-[3px_3px_0px_#2A1A12]'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 font-pixel text-[9px] uppercase border ${
                          isDone
                            ? 'bg-[#23422E] text-[#F4C47C] border-[#1C110A]'
                            : 'bg-[#2A1A12] text-[#F4C47C] border-[#754E3B]'
                        }`}
                      >
                        {isDone ? 'QUEST COMPLETED!' : goal.category}
                      </span>
                      {goal.deadlineDate && (
                        <span className="text-[11px] text-[#754E3B] tabular-nums">
                          Target: {goal.deadlineDate}
                        </span>
                      )}
                    </div>

                    <Target className="w-4 h-4 text-[#7A2E38] shrink-0" />
                  </div>

                  <h4 className="font-serif text-base sm:text-lg font-bold text-[#2A1A12]">
                    {goal.title}
                  </h4>

                  {linkedBook && (
                    <button
                      type="button"
                      onClick={() => onInspectBook(linkedBook.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23422E] hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#7A2E38]" />
                      <span>Linked Book: {linkedBook.title}</span>
                    </button>
                  )}

                  {goal.notes && (
                    <p className="text-xs text-[#593A2B] italic bg-[#FDF8EE] p-2 border border-[#DCCBA8]">
                      “{goal.notes}”
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="pt-1 space-y-1">
                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="font-semibold text-[#2A1A12]">
                        {liveCurrent} / {liveTarget} {goal.unitLabel}
                      </span>
                      <span className="font-pixel text-[10px] text-[#23422E]">
                        {pct}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#EBE0C9] border border-[#3E271C]">
                      <div
                        className={`h-full ${
                          isDone ? 'bg-[#23422E]' : 'bg-[#D98A2B]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Progress Buttons + Edit & Delete */}
                <div className="pt-3 border-t border-[#DCCBA8] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {!isDone && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const nextVal = Math.min(
                              liveTarget,
                              liveCurrent + 1
                            );
                            onUpdateCustomGoal(goal.id, {
                              currentValue: nextVal,
                              completed: nextVal >= liveTarget,
                            });
                          }}
                          className="px-2.5 py-1 text-xs font-semibold bg-[#23422E] text-[#FDF8EE] border border-[#1C110A] cursor-pointer"
                        >
                          +1 {goal.unitLabel.replace(/s$/, '')}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCustomGoal(goal.id, {
                              currentValue: liveTarget,
                              completed: true,
                            })
                          }
                          className="px-2.5 py-1 text-xs font-semibold bg-[#5E2129] text-[#FDF8EE] border border-[#1C110A] flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3 text-[#F4C47C]" />
                          <span>Complete</span>
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditGoalForm(goal)}
                      className="px-2.5 py-1 text-[11px] font-semibold bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    {deleteGoalConfirmId === goal.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteCustomGoal(goal.id);
                            setDeleteGoalConfirmId(null);
                          }}
                          className="px-2 py-1 text-[11px] font-bold bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteGoalConfirmId(null)}
                          className="px-2 py-1 text-[11px] bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteGoalConfirmId(goal.id)}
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
      </section>

      {/* PART B: Personal Reading Achievements & Custom Sanctuary Badges (Add, Edit, Unlock, Delete) */}
      <section
        aria-label="Personal Reading Achievements"
        className="pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#DCCBA8] pb-4">
          <div>
            <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
              CUSTOM & AUTOMATIC SANCTUARY TROPHIES
            </span>
            <h3 className="font-serif text-2xl font-bold text-[#2A1A12]">
              Personal Reading Achievements & Badges (
              {customAchievements.length + autoAchievements.length} Total)
            </h3>
            <p className="text-xs text-[#593A2B]">
              Create your own personal reading badges, edit milestones, unlock
              trophies, or track automatic collection achievements.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddAchForm}
            className="pixel-button bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] border-[#E8A44A] px-4 py-2 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
          >
            <Award className="w-4 h-4 text-[#F4C47C]" />
            <span>+ Add Custom Achievement</span>
          </button>
        </div>

        {/* Add / Edit Custom Achievement Form */}
        {showAchForm && (
          <form
            onSubmit={handleSaveAchForm}
            className="p-4 sm:p-5 bg-[#F6EFE0] border-2 border-[#2A1A12] shadow-[4px_4px_0px_#2A1A12] space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#DCCBA8] pb-2">
              <h4 className="font-serif text-lg font-bold text-[#2A1A12]">
                {editingAchId
                  ? 'Edit Personal Achievement Badge'
                  : 'Create Personal Achievement Badge'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setShowAchForm(false);
                  setEditingAchId(null);
                }}
                className="text-[#593A2B] hover:text-[#2A1A12]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Achievement Title *
                </label>
                <input
                  type="text"
                  required
                  value={achTitle}
                  onChange={(e) => setAchTitle(e.target.value)}
                  placeholder="e.g., Master of Midnight Mysteries"
                  className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Emblem Style
                </label>
                <select
                  value={achBadgeStyle}
                  onChange={(e) =>
                    setAchBadgeStyle(e.target.value as AchievementBadgeStyle)
                  }
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                >
                  <option value="gold-chalice">Golden Chalice</option>
                  <option value="emerald-tome">Emerald Tome</option>
                  <option value="crimson-lantern">Crimson Lantern</option>
                  <option value="starlight-quill">Starlight Quill</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Progress %
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={achProgress}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setAchProgress(val);
                    setAchUnlocked(val >= 100);
                  }}
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
              <div className="sm:col-span-6">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Milestone Description
                </label>
                <input
                  type="text"
                  value={achDescription}
                  onChange={(e) => setAchDescription(e.target.value)}
                  placeholder="Describe how this reading achievement is earned..."
                  className="w-full px-3 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-[#2A1A12] mb-1">
                  Linked Book (Optional)
                </label>
                <select
                  value={achBookId}
                  onChange={(e) => setAchBookId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FDF8EE] border-2 border-[#754E3B]"
                >
                  <option value="">— Any / General —</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    const next = !achUnlocked;
                    setAchUnlocked(next);
                    if (next) setAchProgress(100);
                  }}
                  className={`w-full px-2.5 py-2 text-xs font-semibold border-2 cursor-pointer ${
                    achUnlocked
                      ? 'bg-[#23422E] text-[#F4C47C] border-[#1C110A]'
                      : 'bg-[#FDF8EE] text-[#2A1A12] border-[#754E3B]'
                  }`}
                >
                  {achUnlocked ? 'Unlocked ✓' : 'In Progress'}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowAchForm(false);
                  setEditingAchId(null);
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
                  {editingAchId ? 'Save Achievement' : 'Create Achievement'}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Custom Editable Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {customAchievements.map((ach) => {
            const styleMeta =
              BADGE_STYLE_META[ach.badgeStyle] ||
              BADGE_STYLE_META['gold-chalice'];
            const linkedBook = books.find((b) => b.id === ach.linkedBookId);

            return (
              <article
                key={ach.id}
                className={`p-4 border-2 flex flex-col justify-between space-y-3 ${
                  ach.unlocked
                    ? 'bg-[#F6EFE0] border-[#23422E] shadow-[3px_3px_0px_#2A1A12]'
                    : 'bg-[#F6EFE0]/70 border-[#DCCBA8]'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 shrink-0 border-2 flex items-center justify-center ${styleMeta.bg} ${styleMeta.iconColor}`}
                      >
                        <Trophy className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-serif text-base font-bold text-[#2A1A12]">
                          {ach.title}
                        </h4>
                        <span className="font-pixel text-[9px] text-[#7A2E38] uppercase">
                          {ach.unlocked
                            ? `UNLOCKED ${ach.unlockedDate ? `· ${ach.unlockedDate}` : ''}`
                            : `${ach.progressPercent}% IN PROGRESS`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#593A2B] leading-relaxed">
                    {ach.description}
                  </p>

                  {linkedBook && (
                    <button
                      type="button"
                      onClick={() => onInspectBook(linkedBook.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#23422E] hover:underline cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3 text-[#7A2E38]" />
                      <span className="truncate max-w-[190px]">
                        {linkedBook.title}
                      </span>
                    </button>
                  )}

                  <div className="w-full h-2 bg-[#EBE0C9] border border-[#3E271C]">
                    <div
                      className={`h-full ${
                        ach.unlocked ? 'bg-[#23422E]' : 'bg-[#D98A2B]'
                      }`}
                      style={{ width: `${ach.progressPercent}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#DCCBA8] flex items-center justify-between gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCustomAchievement(ach.id, {
                        unlocked: !ach.unlocked,
                        progressPercent: !ach.unlocked ? 100 : 50,
                        unlockedDate: !ach.unlocked ? 'Dec 05, 2026' : undefined,
                      })
                    }
                    className={`px-2.5 py-1 text-[11px] font-semibold border cursor-pointer ${
                      ach.unlocked
                        ? 'bg-[#23422E] text-[#F4C47C] border-[#1C110A]'
                        : 'bg-[#FDF8EE] text-[#2A1A12] border-[#754E3B]'
                    }`}
                  >
                    {ach.unlocked ? 'Unlocked ✓' : 'Unlock Now'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditAchForm(ach)}
                      className="px-2 py-1 text-[11px] font-semibold bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#2A1A12] border border-[#754E3B] flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    {deleteAchConfirmId === ach.id ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteCustomAchievement(ach.id);
                          setDeleteAchConfirmId(null);
                        }}
                        className="px-2 py-1 text-[11px] font-bold bg-[#7A2E38] text-[#FDF8EE] border border-[#1C110A] cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteAchConfirmId(ach.id)}
                        className="px-2 py-1 text-[11px] font-semibold bg-[#FDF8EE] hover:bg-[#7A2E38] hover:text-[#FDF8EE] text-[#7A2E38] border border-[#754E3B] cursor-pointer"
                        title="Delete custom achievement"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
