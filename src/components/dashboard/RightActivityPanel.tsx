import React from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  History,
  Layers,
  Plus,
  Settings2,
  Target,
  Trophy,
} from 'lucide-react';
import { QuizzyMascot } from '../QuizzyMascot';

interface RightActivityPanelProps {
  todayCompleted: number;
  dailyGoalTarget: number;
  currentDayStreak: number;
  bestAnswerStreak: number;
  totalXp: number;
  hasWeakTopics: boolean;
  hasFlashcards: boolean;
  onGenerateQuiz: () => void;
  onPracticeWeakTopics: () => void;
  onOpenFlashcards: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
}

export const RightActivityPanel: React.FC<RightActivityPanelProps> = ({
  todayCompleted,
  dailyGoalTarget,
  currentDayStreak,
  bestAnswerStreak,
  totalXp,
  hasWeakTopics,
  hasFlashcards,
  onGenerateQuiz,
  onPracticeWeakTopics,
  onOpenFlashcards,
  onOpenHistory,
  onOpenSettings,
}) => {
  const goalPct = Math.min(100, Math.round((todayCompleted / Math.max(1, dailyGoalTarget)) * 100));
  const goalReached = todayCompleted >= dailyGoalTarget;

  const goalMessage = goalReached
    ? 'Daily goal crushed! Keep the momentum going!'
    : todayCompleted === 0
      ? `Complete ${dailyGoalTarget} ${dailyGoalTarget === 1 ? 'quiz' : 'quizzes'} today to build your streak!`
      : `${dailyGoalTarget - todayCompleted} more ${dailyGoalTarget - todayCompleted === 1 ? 'quiz' : 'quizzes'} to hit today's goal!`;

  return (
    <aside className="space-y-5">
      {/* Daily Learning Goal Card */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141414] dark:text-[#F5F2EC]">
              Daily Learning Goal
            </h2>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Complete {dailyGoalTarget} {dailyGoalTarget === 1 ? 'quiz' : 'quizzes'} today
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Customize daily goal"
            title="Customize daily goal"
            className="w-8 h-8 rounded-lg border border-[#E5DFD3] dark:border-[#2F2B26] flex items-center justify-center text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold font-mono-nums">
            <span className={goalReached ? 'text-[#147A4B] dark:text-[#6EE7B7]' : 'text-[#141414] dark:text-[#F5F2EC]'}>
              {todayCompleted} / {dailyGoalTarget} completed
            </span>
            <span className="text-[#666159] dark:text-[#A8A298]">{goalPct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[#EBE5D9] dark:bg-[#2F2B26] overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${goalReached ? 'bg-[#29B373]' : 'bg-[#F5B335]'}`}
              initial={{ width: 0 }}
              animate={{ width: `${goalPct}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        <QuizzyMascot
          mood={goalReached ? 'celebrating' : currentDayStreak >= 3 ? 'fire' : 'happy'}
          message={goalMessage}
          size="sm"
          bubblePosition="bottom"
          className="w-full"
        />
      </section>

      {/* Streak & XP Summary */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 shadow-xs space-y-3">
        <h3 className="font-display text-base font-bold text-[#141414] dark:text-[#F5F2EC]">
          Learning Momentum
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
              <Flame className="w-3.5 h-3.5 text-[#DC3E3E]" />
              <span>Day Streak</span>
            </div>
            <p className="font-display text-xl font-extrabold font-mono-nums text-[#141414] dark:text-[#F5F2EC] mt-1">
              {currentDayStreak}d
            </p>
          </div>

          <div className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
              <Trophy className="w-3.5 h-3.5 text-[#C9860D] dark:text-[#F5B335]" />
              <span>Total XP</span>
            </div>
            <p className="font-display text-xl font-extrabold font-mono-nums text-[#141414] dark:text-[#F5F2EC] mt-1">
              {totalXp.toLocaleString()}
            </p>
          </div>
        </div>

        <p className="text-xs text-[#666159] dark:text-[#A8A298] font-mono-nums">
          Best single-quiz answer streak: <strong className="text-[#141414] dark:text-[#F5F2EC]">{bestAnswerStreak}</strong>
        </p>
      </section>

      {/* Quick Actions */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 shadow-xs space-y-2.5">
        <h3 className="font-display text-base font-bold text-[#141414] dark:text-[#F5F2EC] mb-1">
          Quick Actions
        </h3>

        <button
          type="button"
          onClick={onGenerateQuiz}
          className="w-full flex items-center gap-2.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-3.5 py-2.5 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0 text-[#F5B335] dark:text-[#C9860D]" />
          <span>Generate a Quiz</span>
        </button>

        <button
          type="button"
          disabled={!hasWeakTopics}
          onClick={onPracticeWeakTopics}
          className="w-full flex items-center gap-2.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3.5 py-2.5 text-sm font-bold text-[#DC3E3E] dark:text-[#FCA5A5] hover:bg-[#FFE5E5]/60 dark:hover:bg-[#3A1717]/40 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Target className="w-4 h-4 shrink-0" />
          <span>Practice Weak Topics</span>
        </button>

        <button
          type="button"
          disabled={!hasFlashcards}
          onClick={onOpenFlashcards}
          className="w-full flex items-center gap-2.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3.5 py-2.5 text-sm font-bold text-[#4A6B82] dark:text-[#8AB4D0] hover:bg-[#4A6B82]/10 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>Review Flashcards</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="w-full flex items-center gap-2.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3.5 py-2.5 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#F3EDE2] dark:hover:bg-[#24211E] transition-colors cursor-pointer"
        >
          <History className="w-4 h-4 shrink-0 text-[#666159] dark:text-[#A8A298]" />
          <span>View History</span>
        </button>
      </section>
    </aside>
  );
};
