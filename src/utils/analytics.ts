import type { SavedAttempt, SavedQuiz } from '../types/quiz';

export type ChartGranularity = 'daily' | 'weekly' | 'monthly';

export interface PerformancePoint {
  label: string;
  accuracy: number | null;
  attempts: number;
}

export type TopicStrengthCategory = 'Strong' | 'Improving' | 'Needs Practice';

export interface TopicStrengthItem {
  topic: string;
  correct: number;
  total: number;
  accuracy: number;
  category: TopicStrengthCategory;
}

export interface HeatmapDay {
  dateKey: string;
  label: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
}

export interface DashboardAnalytics {
  totalQuizzesPlayed: number;
  quizzesDelta7d: number | null;
  averageAccuracy: number;
  questionsAnswered: number;
  totalXpEarned: number;
  currentDayStreak: number;
  bestAnswerStreak: number;
  totalStudyTimeSec: number;
  bestScorePct: number;
  todayCompletedCount: number;
  topicStrengths: TopicStrengthItem[];
  weakTopics: string[];
  recentAttempts: SavedAttempt[];
  heatmapWeeks: HeatmapDay[][];
  chartSeries: Record<ChartGranularity, PerformancePoint[]>;
}

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getWeekStart(date: Date): Date {
  const day = date.getDay(); // 0 = Sun
  return startOfLocalDay(addDays(date, -day));
}

export function formatStudyTime(seconds: number): string {
  if (seconds <= 0) return '0m';
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hrs}h ${remMins}m` : `${hrs}h`;
}

export function computeDashboardAnalytics(
  attempts: SavedAttempt[],
  _quizzes: SavedQuiz[],
  now: Date = new Date()
): DashboardAnalytics {
  const todayStart = startOfLocalDay(now);
  const todayKey = toLocalDateKey(todayStart);

  // Only completed attempts with valid question counts count toward played analytics
  const validAttempts = attempts.filter((a) => a.total > 0);
  const totalQuizzesPlayed = validAttempts.length;

  let totalCorrect = 0;
  let questionsAnswered = 0;
  let totalXpEarned = 0;
  let bestAnswerStreak = 0;
  let totalStudyTimeSec = 0;
  let bestScorePct = 0;
  let todayCompletedCount = 0;

  let last7DaysCount = 0;
  let prev7DaysCount = 0;
  const sevenDaysAgo = addDays(todayStart, -6).getTime();
  const fourteenDaysAgo = addDays(todayStart, -13).getTime();

  const dailyBuckets = new Map<string, { attempts: number; correct: number; total: number }>();
  const weeklyBuckets = new Map<string, { attempts: number; correct: number; total: number }>();
  const monthlyBuckets = new Map<string, { attempts: number; correct: number; total: number }>();
  const topicMap = new Map<string, { correct: number; total: number }>();

  for (const att of validAttempts) {
    const score = Math.max(0, Number(att.score) || 0);
    const total = Math.max(1, Number(att.total) || 1);
    const pct =
      typeof att.percentage === 'number' && !Number.isNaN(att.percentage)
        ? Math.max(0, Math.min(100, att.percentage))
        : Math.round((score / total) * 100);

    totalCorrect += score;
    questionsAnswered += total;
    totalXpEarned += Math.max(0, Number(att.xpEarned) || 0);
    bestAnswerStreak = Math.max(bestAnswerStreak, Math.max(0, Number(att.bestStreak) || 0));
    totalStudyTimeSec += Math.max(0, Number(att.timeTaken) || 0);
    bestScorePct = Math.max(bestScorePct, pct);

    // Aggregate topic accuracy from topicAccuracy or fallback to answers
    if (Array.isArray(att.topicAccuracy) && att.topicAccuracy.length > 0) {
      for (const item of att.topicAccuracy) {
        const name = (item.topic || 'General').trim();
        const prev = topicMap.get(name) || { correct: 0, total: 0 };
        prev.correct += Math.max(0, Number(item.correct) || 0);
        prev.total += Math.max(0, Number(item.total) || 0);
        topicMap.set(name, prev);
      }
    } else if (Array.isArray(att.answers) && att.answers.length > 0) {
      for (const ans of att.answers) {
        const name = (ans.topic || 'General').trim();
        const prev = topicMap.get(name) || { correct: 0, total: 0 };
        prev.total += 1;
        if (ans.isCorrect) prev.correct += 1;
        topicMap.set(name, prev);
      }
    }

    if (att.attemptedAt) {
      const dayDate = startOfLocalDay(att.attemptedAt);
      const dayKey = toLocalDateKey(dayDate);
      const dayMs = dayDate.getTime();

      if (dayKey === todayKey) {
        todayCompletedCount += 1;
      }

      if (dayMs >= sevenDaysAgo) {
        last7DaysCount += 1;
      } else if (dayMs >= fourteenDaysAgo && dayMs < sevenDaysAgo) {
        prev7DaysCount += 1;
      }

      const dBucket = dailyBuckets.get(dayKey) || { attempts: 0, correct: 0, total: 0 };
      dBucket.attempts += 1;
      dBucket.correct += score;
      dBucket.total += total;
      dailyBuckets.set(dayKey, dBucket);

      const weekKey = toLocalDateKey(getWeekStart(dayDate));
      const wBucket = weeklyBuckets.get(weekKey) || { attempts: 0, correct: 0, total: 0 };
      wBucket.attempts += 1;
      wBucket.correct += score;
      wBucket.total += total;
      weeklyBuckets.set(weekKey, wBucket);

      const monthKey = getMonthKey(dayDate);
      const mBucket = monthlyBuckets.get(monthKey) || { attempts: 0, correct: 0, total: 0 };
      mBucket.attempts += 1;
      mBucket.correct += score;
      mBucket.total += total;
      monthlyBuckets.set(monthKey, mBucket);
    }
  }

  const averageAccuracy =
    questionsAnswered > 0 ? Math.round((totalCorrect / questionsAnswered) * 100) : 0;

  const quizzesDelta7d = prev7DaysCount > 0 ? last7DaysCount - prev7DaysCount : null;

  // Current active day streak (today or yesterday inclusive)
  let currentDayStreak = 0;
  let cursor = dailyBuckets.has(todayKey) ? todayStart : addDays(todayStart, -1);
  while (dailyBuckets.has(toLocalDateKey(cursor))) {
    currentDayStreak += 1;
    cursor = addDays(cursor, -1);
  }

  // Topic strengths categorized strictly: 80%+ Strong, 50-79% Improving, <50% Needs Practice
  const topicStrengths: TopicStrengthItem[] = Array.from(topicMap.entries())
    .filter(([, v]) => v.total > 0)
    .map(([topic, v]) => {
      const accuracy = Math.round((v.correct / v.total) * 100);
      const category: TopicStrengthCategory =
        accuracy >= 80 ? 'Strong' : accuracy >= 50 ? 'Improving' : 'Needs Practice';
      return {
        topic,
        correct: v.correct,
        total: v.total,
        accuracy,
        category,
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);

  const weakTopics = topicStrengths
    .filter((t) => t.accuracy < 70)
    .map((t) => t.topic);

  // Build 12-week activity heatmap (12 columns x 7 rows ending current week Saturday)
  const currentWeekStart = getWeekStart(todayStart);
  const gridStart = addDays(currentWeekStart, -11 * 7);
  const heatmapWeeks: HeatmapDay[][] = [];
  for (let w = 0; w < 12; w++) {
    const weekCol: HeatmapDay[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = addDays(gridStart, w * 7 + d);
      const key = toLocalDateKey(cellDate);
      const count = dailyBuckets.get(key)?.attempts || 0;
      const isFuture = cellDate.getTime() > todayStart.getTime();
      const level: 0 | 1 | 2 | 3 | 4 =
        count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;
      weekCol.push({
        dateKey: key,
        label: cellDate.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
        count,
        level,
        isFuture,
      });
    }
    heatmapWeeks.push(weekCol);
  }

  // Chart Series
  const dailySeries: PerformancePoint[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = addDays(todayStart, -i);
    const key = toLocalDateKey(d);
    const b = dailyBuckets.get(key);
    dailySeries.push({
      label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      attempts: b?.attempts || 0,
      accuracy: b && b.total > 0 ? Math.round((b.correct / b.total) * 100) : null,
    });
  }

  const weeklySeries: PerformancePoint[] = [];
  for (let w = 7; w >= 0; w--) {
    const ws = addDays(currentWeekStart, -w * 7);
    const key = toLocalDateKey(ws);
    const b = weeklyBuckets.get(key);
    weeklySeries.push({
      label: ws.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      attempts: b?.attempts || 0,
      accuracy: b && b.total > 0 ? Math.round((b.correct / b.total) * 100) : null,
    });
  }

  const monthlySeries: PerformancePoint[] = [];
  for (let m = 5; m >= 0; m--) {
    const md = new Date(todayStart.getFullYear(), todayStart.getMonth() - m, 1);
    const key = getMonthKey(md);
    const b = monthlyBuckets.get(key);
    monthlySeries.push({
      label: md.toLocaleDateString(undefined, { month: 'short' }),
      attempts: b?.attempts || 0,
      accuracy: b && b.total > 0 ? Math.round((b.correct / b.total) * 100) : null,
    });
  }

  const recentAttempts = [...validAttempts]
    .sort((a, b) => (b.attemptedAt?.getTime() || 0) - (a.attemptedAt?.getTime() || 0))
    .slice(0, 5);

  return {
    totalQuizzesPlayed,
    quizzesDelta7d,
    averageAccuracy,
    questionsAnswered,
    totalXpEarned,
    currentDayStreak,
    bestAnswerStreak,
    totalStudyTimeSec,
    bestScorePct,
    todayCompletedCount,
    topicStrengths,
    weakTopics,
    recentAttempts,
    heatmapWeeks,
    chartSeries: {
      daily: dailySeries,
      weekly: weeklySeries,
      monthly: monthlySeries,
    },
  };
}
