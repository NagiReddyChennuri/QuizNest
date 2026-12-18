import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Eye,
  Play,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type { SavedAttempt, SavedQuiz } from '../../types/quiz';
import { formatStudyTime } from '../../utils/analytics';
import { QuizzyMascot } from '../QuizzyMascot';

interface DashboardHistoryViewProps {
  mode: 'quizzes' | 'history';
  quizzes: SavedQuiz[];
  attempts: SavedAttempt[];
  loading: boolean;
  onRefresh: () => void;
  onCreateNew: () => void;
  onRetakeQuiz: (quiz: SavedQuiz) => void;
  onViewAttemptResults: (attempt: SavedAttempt) => void;
  onRetakeAttemptQuiz: (attempt: SavedAttempt) => void;
  onDeleteQuiz: (quizId: string) => Promise<void>;
}

function formatDate(date: Date | null): string {
  if (!date) return 'Just now';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DashboardHistoryView: React.FC<DashboardHistoryViewProps> = ({
  mode,
  quizzes,
  attempts,
  loading,
  onRefresh,
  onCreateNew,
  onRetakeQuiz,
  onViewAttemptResults,
  onRetakeAttemptQuiz,
  onDeleteQuiz,
}) => {
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const quizMap = useMemo(() => {
    const map = new Map<string, SavedQuiz>();
    quizzes.forEach((q) => map.set(q.id, q));
    return map;
  }, [quizzes]);

  const filteredQuizzes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return quizzes;
    return quizzes.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.difficulty.toLowerCase().includes(q) ||
        item.language.toLowerCase().includes(q)
    );
  }, [quizzes, search]);

  const filteredAttempts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return attempts;
    return attempts.filter((item) => item.quizTitle.toLowerCase().includes(q));
  }, [attempts, search]);

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    try {
      await onDeleteQuiz(confirmDeleteId);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] dark:text-[#F5F2EC]">
            {mode === 'quizzes' ? 'My Saved Quizzes' : 'Quiz Attempt History'}
          </h1>
          <p className="text-sm text-[#666159] dark:text-[#A8A298]">
            {mode === 'quizzes'
              ? 'All quiz decks generated from your study notes.'
              : 'Every completed attempt with scores, study time, and full answer reviews.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[#666159] dark:text-[#A8A298] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search quizzes..."
              className="pl-9 pr-3 py-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] text-xs sm:text-sm text-[#141414] dark:text-[#F5F2EC] placeholder:text-[#8E887E] focus:outline-none focus:ring-2 focus:ring-[#F5B335]"
            />
          </div>

          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh list"
            className="w-9 h-9 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {mode === 'quizzes' ? (
        filteredQuizzes.length === 0 ? (
          <div className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-10 text-center space-y-5">
            <div className="flex justify-center">
              <QuizzyMascot
                mood="happy"
                message={
                  search
                    ? 'No saved quizzes matched your search.'
                    : 'No saved quizzes yet! Generate your first quiz from study notes.'
                }
                size="md"
                bubblePosition="bottom"
              />
            </div>
            {!search && (
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-2 rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-6 py-3 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-[#F5B335] dark:text-[#C9860D]" />
                Create First Quiz
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] divide-y divide-[#E5DFD3] dark:divide-[#2F2B26] overflow-hidden">
            {filteredQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#141414] dark:text-[#F5F2EC] truncate">
                    {quiz.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#666159] dark:text-[#A8A298] font-mono-nums">
                    <span>{formatDate(quiz.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.questionCount} questions</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.difficulty}</span>
                    <span aria-hidden="true">·</span>
                    <span>{quiz.language}</span>
                    {typeof quiz.latestScore === 'number' && typeof quiz.latestTotal === 'number' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-[#147A4B] dark:text-[#6EE7B7]">
                          Latest: {quiz.latestScore}/{quiz.latestTotal} (
                          {Math.round((quiz.latestScore / Math.max(1, quiz.latestTotal)) * 100)}%)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onRetakeQuiz(quiz)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-2 text-xs sm:text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-[#F5B335] dark:text-[#C9860D]" />
                    <span>Start Quiz</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(quiz.id)}
                    aria-label={`Delete ${quiz.title}`}
                    className="w-9 h-9 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] flex items-center justify-center text-[#666159] dark:text-[#A8A298] hover:text-[#DC3E3E] hover:border-[#DC3E3E]/50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredAttempts.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-10 text-center space-y-5">
          <div className="flex justify-center">
            <QuizzyMascot
              mood="happy"
              message={
                search
                  ? 'No attempts matched your search.'
                  : 'Complete a quiz to log your first attempt and unlock detailed analytics!'
              }
              size="md"
              bubblePosition="bottom"
            />
          </div>
          {!search && (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-6 py-3 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#F5B335] dark:text-[#C9860D]" />
              Take Your First Quiz
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] divide-y divide-[#E5DFD3] dark:divide-[#2F2B26] overflow-hidden">
          {filteredAttempts.map((att) => {
            const linkedQuiz = quizMap.get(att.quizId);
            const accColor =
              att.percentage >= 80
                ? 'text-[#147A4B] dark:text-[#6EE7B7]'
                : att.percentage >= 50
                  ? 'text-[#C9860D] dark:text-[#F5B335]'
                  : 'text-[#DC3E3E] dark:text-[#FCA5A5]';

            return (
              <div
                key={att.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <h3 className="font-display text-lg font-bold text-[#141414] dark:text-[#F5F2EC] truncate">
                    {att.quizTitle}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#666159] dark:text-[#A8A298] font-mono-nums">
                    <span>{formatDate(att.attemptedAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{linkedQuiz?.difficulty || 'Medium'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{att.total} questions</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatStudyTime(att.timeTaken)}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-bold ${accColor}`}>
                      {att.percentage}% ({att.score}/{att.total})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#C9860D] dark:text-[#F5B335] font-bold">
                      +{att.xpEarned} XP
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={!linkedQuiz}
                    onClick={() => onViewAttemptResults(att)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3.5 py-2 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] disabled:opacity-45 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#4A6B82] dark:text-[#8AB4D0]" />
                    <span>View Results</span>
                  </button>
                  <button
                    type="button"
                    disabled={!linkedQuiz}
                    onClick={() => onRetakeAttemptQuiz(att)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-3.5 py-2 text-xs font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] disabled:opacity-45 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current text-[#F5B335] dark:text-[#C9860D]" />
                    <span>Retake</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-sm w-full rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 shadow-xl space-y-4">
            <h3 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
              Delete saved quiz?
            </h3>
            <p className="text-sm text-[#666159] dark:text-[#A8A298]">
              This removes the quiz deck from your Firestore storage. Completed attempt analytics
              will stay intact.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-4 py-2 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => void handleConfirmDelete()}
                className="rounded-xl bg-[#DC3E3E] px-4 py-2 text-sm font-bold text-white disabled:opacity-60 cursor-pointer"
              >
                {deletingId ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
