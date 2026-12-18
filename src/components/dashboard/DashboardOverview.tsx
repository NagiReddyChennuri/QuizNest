import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  HelpCircle,
  History,
  Play,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import type { SavedAttempt, SavedQuiz } from '../../types/quiz';
import { formatStudyTime, type DashboardAnalytics } from '../../utils/analytics';
import { QuizzyMascot } from '../QuizzyMascot';
import { ActivityHeatmap } from './ActivityHeatmap';
import { AnimatedCounter } from './AnimatedCounter';
import { LearningPerformanceChart } from './LearningPerformanceChart';

interface DashboardOverviewProps {
  displayName: string;
  analytics: DashboardAnalytics;
  quizzes: SavedQuiz[];
  darkMode: boolean;
  onCreateQuiz: () => void;
  onViewHistory: () => void;
  onPracticeWeakTopics: (weakTopics: string[]) => void;
  onViewAttemptResults: (attempt: SavedAttempt) => void;
  onRetakeAttemptQuiz: (attempt: SavedAttempt) => void;
}

function formatDate(date: Date | null): string {
  if (!date) return 'Just now';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  displayName,
  analytics,
  quizzes,
  darkMode,
  onCreateQuiz,
  onViewHistory,
  onPracticeWeakTopics,
  onViewAttemptResults,
  onRetakeAttemptQuiz,
}) => {
  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const quizLookup = new Map<string, SavedQuiz>();
  quizzes.forEach((q) => quizLookup.set(q.id, q));

  const dynamicMessage =
    analytics.totalQuizzesPlayed === 0
      ? 'Ready to make today a little smarter? Generate your first quiz from any study notes!'
      : analytics.weakTopics.length > 0
        ? `You've got ${analytics.weakTopics.length} topic${analytics.weakTopics.length === 1 ? '' : 's'} ready for a quick boost!`
        : analytics.currentDayStreak >= 3
          ? `${analytics.currentDayStreak} days in a row! Keep that learning streak glowing!`
          : 'Great momentum! Ready for another focused quiz session?';

  const statCards = [
    {
      label: 'Total Quizzes Played',
      value: analytics.totalQuizzesPlayed,
      suffix: '',
      sub:
        analytics.quizzesDelta7d !== null
          ? `${analytics.quizzesDelta7d >= 0 ? '+' : ''}${analytics.quizzesDelta7d} vs prior 7d`
          : 'Completed attempts',
      icon: Zap,
      color: '#C9860D',
    },
    {
      label: 'Average Accuracy',
      value: analytics.averageAccuracy,
      suffix: '%',
      sub:
        analytics.questionsAnswered > 0
          ? 'Across all answered items'
          : 'Answer questions to track',
      icon: Target,
      color: '#4A6B82',
    },
    {
      label: 'Questions Answered',
      value: analytics.questionsAnswered,
      suffix: '',
      sub: 'Total questions practiced',
      icon: HelpCircle,
      color: '#666159',
    },
    {
      label: 'Total XP Earned',
      value: analytics.totalXpEarned,
      suffix: '',
      sub: '20 XP/correct + streak bonus',
      icon: Trophy,
      color: '#F5B335',
    },
    {
      label: 'Current Streak',
      value: analytics.currentDayStreak,
      suffix: 'd',
      sub: 'Consecutive active days',
      icon: Flame,
      color: '#DC3E3E',
    },
    {
      label: 'Best Streak',
      value: analytics.bestAnswerStreak,
      suffix: '',
      sub: 'Correct answers in a row',
      icon: Sparkles,
      color: '#29B373',
    },
    {
      label: 'Study Time',
      textValue: formatStudyTime(analytics.totalStudyTimeSec),
      sub: 'Active quiz time logged',
      icon: Clock,
      color: '#4A6B82',
    },
    {
      label: 'Best Score',
      value: analytics.bestScorePct,
      suffix: '%',
      sub: 'Highest quiz score',
      icon: Award,
      color: '#C9860D',
    },
  ];

  const strengthsQuizzyMsg =
    analytics.weakTopics.length > 0
      ? `Let's sharpen ${analytics.weakTopics.slice(0, 2).join(' and ')} — a short targeted quiz helps lock it in!`
      : 'Strong work across your topics! Keep challenging yourself with harder difficulty.';

  return (
    <div className="space-y-6">
      {/* B. Welcome Section */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-gradient-to-br from-[#F3ECE0] via-white to-[#EDE2D0] dark:from-[#24201B] dark:via-[#1B1917] dark:to-[#211D18] p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
              {todayFormatted} · {displayName}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] dark:text-[#F5F2EC]">
              Hey,{' '}
              <span className="relative inline-block italic">
                <span
                  aria-hidden="true"
                  className="absolute -inset-x-1 bottom-0.5 top-2.5 bg-[#F5B335]/40 rounded-xs"
                />
                <span className="relative">Welcome Back!</span>
              </span>{' '}
              👋
            </h1>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onCreateQuiz}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-5 py-2.5 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 text-[#F5B335] dark:text-[#C9860D]" />
                <span>Create New Quiz</span>
              </button>

              <button
                type="button"
                onClick={onViewHistory}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2.5 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-all cursor-pointer whitespace-nowrap"
              >
                <History className="w-4 h-4 text-[#4A6B82] dark:text-[#8AB4D0]" />
                <span>View Quiz History</span>
              </button>
            </div>
          </div>

          <QuizzyMascot
            mood={
              analytics.currentDayStreak >= 3
                ? 'fire'
                : analytics.totalQuizzesPlayed > 0
                  ? 'happy'
                  : 'cheering'
            }
            message={dynamicMessage}
            size="md"
            bubblePosition="right"
          />
        </div>
      </section>

      {/* C. 8 Main Statistics Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-4 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#666159] dark:text-[#A8A298] truncate">
                  {card.label}
                </span>
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${card.color}1C`, color: card.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="font-display text-2xl sm:text-[26px] font-extrabold text-[#141414] dark:text-[#F5F2EC] font-mono-nums">
                {'textValue' in card && card.textValue !== undefined ? (
                  card.textValue
                ) : (
                  <AnimatedCounter value={card.value ?? 0} suffix={card.suffix} />
                )}
              </div>

              <p className="text-[11px] text-[#666159] dark:text-[#A8A298] truncate">{card.sub}</p>
            </motion.div>
          );
        })}
      </section>

      {/* D. Learning Performance Chart */}
      <LearningPerformanceChart
        series={analytics.chartSeries}
        totalAttempts={analytics.totalQuizzesPlayed}
        darkMode={darkMode}
        onCreateQuiz={onCreateQuiz}
      />

      {/* E. Your Learning Strengths */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
              Your Learning Strengths
            </h2>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Strong (80%+) · Improving (50–79%) · Needs Practice (&lt;50%)
            </p>
          </div>

          {analytics.weakTopics.length > 0 && (
            <button
              type="button"
              onClick={() => onPracticeWeakTopics(analytics.weakTopics)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-2 text-xs font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] transition-all cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 text-[#F5B335] dark:text-[#C9860D]" />
              <span>Practice Weak Topics</span>
            </button>
          )}
        </div>

        {analytics.topicStrengths.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D6CFC2] dark:border-[#3A352E] bg-[#FAF8F4] dark:bg-[#141311] p-6 text-center space-y-2">
            <p className="text-sm font-bold text-[#141414] dark:text-[#F5F2EC]">
              No topic breakdown available yet
            </p>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Complete a quiz to discover which topics you&apos;ve mastered and which need review.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3.5">
              {analytics.topicStrengths.slice(0, 8).map((item) => {
                const barColor =
                  item.category === 'Strong'
                    ? '#29B373'
                    : item.category === 'Improving'
                      ? '#F5B335'
                      : '#DC3E3E';
                const labelColor =
                  item.category === 'Strong'
                    ? 'text-[#147A4B] dark:text-[#6EE7B7]'
                    : item.category === 'Improving'
                      ? 'text-[#C9860D] dark:text-[#F5B335]'
                      : 'text-[#DC3E3E] dark:text-[#FCA5A5]';

                return (
                  <div key={item.topic} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        {item.category === 'Strong' ? (
                          <CheckCircle2 className="w-4 h-4 text-[#29B373] shrink-0" />
                        ) : item.category === 'Improving' ? (
                          <TrendingUp className="w-4 h-4 text-[#C9860D] dark:text-[#F5B335] shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-[#DC3E3E] shrink-0" />
                        )}
                        <span className="font-semibold text-[#141414] dark:text-[#F5F2EC] truncate">
                          {item.topic}
                        </span>
                        <span className={`text-xs font-bold shrink-0 ${labelColor}`}>
                          · {item.category}
                        </span>
                      </div>
                      <span className="text-xs font-bold font-mono-nums text-[#666159] dark:text-[#A8A298] shrink-0">
                        {item.correct}/{item.total} ({item.accuracy}%)
                      </span>
                    </div>

                    <div className="h-2.5 w-full rounded-full bg-[#EBE5D9] dark:bg-[#2F2B26] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: barColor }}
                        initial={{ width: 0 }}
                        animate={{ width: `${item.accuracy}%` }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-[#E5DFD3] dark:border-[#2F2B26]">
              <QuizzyMascot
                mood={analytics.weakTopics.length > 0 ? 'thinking' : 'cheering'}
                message={strengthsQuizzyMsg}
                size="sm"
                bubblePosition="right"
              />
            </div>
          </div>
        )}
      </section>

      {/* F. Recent Quizzes (Latest 5 Completed Attempts) */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
              Recent Quizzes
            </h2>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Your latest completed quiz attempts
            </p>
          </div>

          <button
            type="button"
            onClick={onViewHistory}
            className="text-xs font-bold text-[#C9860D] dark:text-[#F5B335] hover:underline cursor-pointer whitespace-nowrap"
          >
            View All History
          </button>
        </div>

        {analytics.recentAttempts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D6CFC2] dark:border-[#3A352E] bg-[#FAF8F4] dark:bg-[#141311] p-6 text-center space-y-2">
            <p className="text-sm font-bold text-[#141414] dark:text-[#F5F2EC]">
              No completed attempts yet
            </p>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Once you finish a quiz, your scores and detailed review links will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5DFD3] dark:divide-[#2F2B26]">
            {analytics.recentAttempts.map((att) => {
              const linkedQuiz = quizLookup.get(att.quizId);
              const pct = att.percentage;
              const accColor =
                pct >= 80
                  ? 'text-[#147A4B] dark:text-[#6EE7B7]'
                  : pct >= 50
                    ? 'text-[#C9860D] dark:text-[#F5B335]'
                    : 'text-[#DC3E3E] dark:text-[#FCA5A5]';

              return (
                <div
                  key={att.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-bold text-sm sm:text-base text-[#141414] dark:text-[#F5F2EC] truncate">
                      {att.quizTitle}
                    </p>
                    <p className="text-xs text-[#666159] dark:text-[#A8A298] font-mono-nums flex flex-wrap items-center gap-1.5">
                      <span>{formatDate(att.attemptedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{linkedQuiz?.difficulty || 'Medium'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{att.total} questions</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-bold ${accColor}`}>
                        {pct}% ({att.score}/{att.total})
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={!linkedQuiz}
                      onClick={() => onViewAttemptResults(att)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-3 py-1.5 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#F3EDE2] dark:hover:bg-[#24211E] disabled:opacity-45 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#4A6B82] dark:text-[#8AB4D0]" />
                      <span>View Results</span>
                    </button>

                    <button
                      type="button"
                      disabled={!linkedQuiz}
                      onClick={() => onRetakeAttemptQuiz(att)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-3 py-1.5 text-xs font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] disabled:opacity-45 cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-current text-[#F5B335] dark:text-[#C9860D]" />
                      <span>Retake</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* G. 12-Week Activity Heatmap */}
      <ActivityHeatmap
        weeks={analytics.heatmapWeeks}
        currentDayStreak={analytics.currentDayStreak}
      />
    </div>
  );
};
