import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  Layers,
  Plus,
  Printer,
  RotateCcw,
  Target,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AnswerRecord, QuizQuestion, TopicAccuracyItem } from '../types/quiz';
import { soundFX } from '../utils/sound';
import { pickRandomMoodMessage, QuizzyMascot, type QuizzyMood } from './QuizzyMascot';

interface ResultsScreenProps {
  title: string;
  questions: QuizQuestion[];
  answers: AnswerRecord[];
  bestStreak: number;
  timeTaken: number;
  hasSourceNotes: boolean;
  user: User | null;
  isSavingAttempt: boolean;
  attemptSaved: boolean;
  saveError: string | null;
  onPracticeWeakTopics: (weakTopics: string[]) => void;
  onRetrySameQuiz: () => void;
  onOpenFlashcards: () => void;
  onNewNotes: () => void;
  onBackToDashboard?: () => void;
  onSavePromptSignIn: (mode: 'google' | 'guest') => void;
  onRetrySaveAttempt: () => void;
}

export function computeTopicAccuracy(
  questions: QuizQuestion[],
  answers: AnswerRecord[]
): TopicAccuracyItem[] {
  const map = new Map<string, { correct: number; total: number }>();

  answers.forEach((ans) => {
    const topic = questions[ans.questionIndex]?.topic || ans.topic || 'General';
    const current = map.get(topic) || { correct: 0, total: 0 };
    current.total += 1;
    if (ans.isCorrect) current.correct += 1;
    map.set(topic, current);
  });

  return Array.from(map.entries()).map(([topic, counts]) => {
    const accuracy = counts.total > 0 ? Math.round((counts.correct / counts.total) * 100) : 0;
    return {
      topic,
      correct: counts.correct,
      total: counts.total,
      accuracy,
      isWeak: accuracy < 70,
    };
  });
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  title,
  questions,
  answers,
  bestStreak,
  timeTaken,
  hasSourceNotes,
  user,
  isSavingAttempt,
  attemptSaved,
  saveError,
  onPracticeWeakTopics,
  onRetrySameQuiz,
  onOpenFlashcards,
  onNewNotes,
  onBackToDashboard,
  onSavePromptSignIn,
  onRetrySaveAttempt,
}) => {
  const [expandedIndices, setExpandedIndices] = useState<Record<number, boolean>>({});

  const totalAnswered = Math.max(1, answers.length);
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const percentage = Math.round((correctCount / totalAnswered) * 100);
  const xpEarned = correctCount * 20 + bestStreak * 10;

  const topicAccuracy = useMemo(
    () => computeTopicAccuracy(questions, answers),
    [questions, answers]
  );

  const weakTopics = useMemo(
    () => topicAccuracy.filter((t) => t.isWeak).map((t) => t.topic),
    [topicAccuracy]
  );

  const mood: QuizzyMood =
    percentage >= 70 ? 'celebrating' : percentage >= 40 ? 'happy' : 'sleepy';

  const quizzyMessage = useMemo(() => pickRandomMoodMessage(mood), [mood]);

  useEffect(() => {
    if (percentage >= 70) {
      soundFX.playCelebrate();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [percentage]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;
  const ringColor =
    percentage >= 70 ? '#29B373' : percentage >= 40 ? '#F5B335' : '#4A6B82';

  const toggleExpand = (idx: number) => {
    setExpandedIndices((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {onBackToDashboard && (
        <div className="flex items-center justify-between print:hidden">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      )}

      {/* Score Summary Card */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Circular Animated Score Ring + Metrics */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-[#EBE5D9] dark:text-[#2F2B26]"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold font-mono-nums text-[#141414] dark:text-[#F5F2EC]">
                  {percentage}%
                </span>
                <span className="text-xs font-bold text-[#666159] dark:text-[#A8A298] font-mono-nums">
                  {correctCount} / {totalAnswered}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-center sm:text-left">
              <div>
                <p className="text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
                  Quiz Complete · {title}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] dark:text-[#F5F2EC]">
                  {percentage >= 70
                    ? 'Awesome Mastery!'
                    : percentage >= 40
                      ? 'Solid Effort!'
                      : 'Keep Building Momentum!'}
                </h1>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] font-mono-nums">
                <span className="inline-flex items-center gap-1.5 text-[#147A4B] dark:text-[#6EE7B7]">
                  <Trophy className="w-4 h-4" />+{xpEarned} XP
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#C9860D] dark:text-[#F5B335]">
                  <Flame className="w-4 h-4" />
                  Best streak: {bestStreak}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#4A6B82] dark:text-[#8AB4D0]">
                  <Timer className="w-4 h-4" />
                  {formatDuration(timeTaken)}
                </span>
              </div>
            </div>
          </div>

          <QuizzyMascot
            mood={mood}
            message={quizzyMessage}
            size="md"
            bubblePosition="bottom"
          />
        </div>

        {/* Cloud Save Prompt or Status */}
        <div className="mt-6 pt-5 border-t border-[#E5DFD3] dark:border-[#2F2B26] flex flex-wrap items-center justify-between gap-3">
          {!user ? (
            <>
              <p className="text-xs sm:text-sm text-[#666159] dark:text-[#A8A298]">
                Want to keep this score and weak-topic report in your study history?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSavePromptSignIn('google')}
                  className="rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-3.5 py-2 text-xs font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] cursor-pointer"
                >
                  Save with Google
                </button>
                <button
                  type="button"
                  onClick={() => onSavePromptSignIn('guest')}
                  className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3.5 py-2 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
                >
                  Save as Guest
                </button>
              </div>
            </>
          ) : saveError ? (
            <div className="w-full flex items-center justify-between gap-3 text-xs text-[#DC3E3E] dark:text-[#FCA5A5]">
              <span>Could not sync attempt: {saveError}</span>
              <button
                type="button"
                onClick={onRetrySaveAttempt}
                className="rounded-lg bg-[#DC3E3E] px-3 py-1.5 font-bold text-white cursor-pointer"
              >
                Retry Save
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#147A4B] dark:text-[#6EE7B7]">
              <BookmarkCheck className="w-4 h-4" />
              <span>
                {isSavingAttempt
                  ? 'Saving attempt to Firestore...'
                  : attemptSaved
                    ? 'Saved to your Firestore study history'
                    : 'Synced to your study account'}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Weak Topic Report */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 sm:p-7 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
              Topic Accuracy Breakdown
            </h2>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Topics below 70% accuracy are flagged for targeted practice.
            </p>
          </div>
          {weakTopics.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC3E3E]">
              <AlertTriangle className="w-4 h-4" />
              {weakTopics.length} weak {weakTopics.length === 1 ? 'topic' : 'topics'} found
            </span>
          )}
        </div>

        <div className="space-y-4">
          {topicAccuracy.map((item) => (
            <div key={item.topic} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  {item.isWeak ? (
                    <AlertTriangle className="w-4 h-4 text-[#DC3E3E] shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#29B373] shrink-0" />
                  )}
                  <span className="font-semibold text-[#141414] dark:text-[#F5F2EC] truncate">
                    {item.topic}
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      item.isWeak
                        ? 'text-[#DC3E3E]'
                        : 'text-[#147A4B] dark:text-[#6EE7B7]'
                    }`}
                  >
                    · {item.isWeak ? 'Needs practice' : 'Strong'}
                  </span>
                </div>
                <span className="text-xs font-bold font-mono-nums text-[#666159] dark:text-[#A8A298] shrink-0">
                  {item.correct}/{item.total} ({item.accuracy}%)
                </span>
              </div>

              <div className="h-2.5 w-full rounded-full bg-[#EBE5D9] dark:bg-[#2F2B26] overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${
                    item.isWeak ? 'bg-[#DC3E3E]' : 'bg-[#29B373]'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${item.accuracy}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Buttons */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          disabled={weakTopics.length === 0 || !hasSourceNotes}
          onClick={() => onPracticeWeakTopics(weakTopics)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#DC3E3E] px-4 py-3.5 text-sm font-bold text-white hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed transition-all cursor-pointer"
        >
          <Target className="w-4 h-4 shrink-0" />
          <span>Practice Weak Topics</span>
        </button>

        <button
          type="button"
          onClick={onRetrySameQuiz}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-3.5 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0 text-[#F5B335]" />
          <span>Retry Same Quiz</span>
        </button>

        <button
          type="button"
          onClick={onOpenFlashcards}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5B335] px-4 py-3.5 text-sm font-extrabold text-[#141414] hover:brightness-105 transition-all cursor-pointer"
        >
          <Layers className="w-4 h-4 shrink-0" />
          <span>Flashcard Mode</span>
        </button>

        <button
          type="button"
          onClick={onNewNotes}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-3.5 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>New Notes</span>
        </button>
      </section>

      {/* Expandable Question Review */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
            Question-by-Question Review
          </h2>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-3 py-1.5 text-xs font-bold text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] print:hidden cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Review
          </button>
        </div>

        <div className="space-y-3">
          {answers.map((ans) => {
            const q = questions[ans.questionIndex];
            if (!q) return null;
            const expanded = Boolean(expandedIndices[ans.questionIndex]);
            const userChoiceText =
              ans.selectedIndex !== null ? q.options[ans.selectedIndex] : 'No answer (Timed out)';
            const correctChoiceText = q.options[q.correctIndex];

            return (
              <div
                key={ans.questionIndex}
                className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleExpand(ans.questionIndex)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {ans.isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#29B373] shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-[#DC3E3E] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
                        Q{ans.questionIndex + 1} · {q.topic} ·{' '}
                        <span className={ans.isCorrect ? 'text-[#29B373]' : 'text-[#DC3E3E]'}>
                          {ans.isCorrect ? 'Correct' : ans.timedOut ? 'Timed Out' : 'Incorrect'}
                        </span>
                      </p>
                      <p className="text-sm sm:text-base font-bold text-[#141414] dark:text-[#F5F2EC] mt-0.5">
                        {q.question}
                      </p>
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronUp className="w-5 h-5 text-[#666159] shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-[#666159] shrink-0" />
                  )}
                </button>

                {expanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] space-y-2.5 text-sm">
                    <p className="text-[#141414] dark:text-[#F5F2EC]">
                      <span className="font-bold">Your answer: </span>
                      <span className={ans.isCorrect ? 'text-[#29B373]' : 'text-[#DC3E3E]'}>
                        {userChoiceText}
                      </span>
                    </p>
                    {!ans.isCorrect && (
                      <p className="text-[#141414] dark:text-[#F5F2EC]">
                        <span className="font-bold">Correct answer: </span>
                        <span className="text-[#147A4B] dark:text-[#6EE7B7] font-semibold">
                          {correctChoiceText}
                        </span>
                      </p>
                    )}
                    <p className="text-[#666159] dark:text-[#D3CCC0] leading-relaxed">
                      <span className="font-bold text-[#141414] dark:text-[#F5F2EC]">
                        Explanation:{' '}
                      </span>
                      {q.explanation}
                    </p>
                    {!ans.isCorrect &&
                      ans.selectedIndex !== null &&
                      q.wrongExplanations[ans.selectedIndex] && (
                        <p className="text-[#B42318] dark:text-[#FCA5A5] leading-relaxed">
                          <span className="font-bold">Why that option is wrong: </span>
                          {q.wrongExplanations[ans.selectedIndex]}
                        </p>
                      )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
