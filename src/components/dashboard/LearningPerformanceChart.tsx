import React, { useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import type { ChartGranularity, PerformancePoint } from '../../utils/analytics';

interface LearningPerformanceChartProps {
  series: Record<ChartGranularity, PerformancePoint[]>;
  totalAttempts: number;
  darkMode: boolean;
  onCreateQuiz: () => void;
}

export const LearningPerformanceChart: React.FC<LearningPerformanceChartProps> = ({
  series,
  totalAttempts,
  darkMode,
  onCreateQuiz,
}) => {
  const [granularity, setGranularity] = useState<ChartGranularity>('daily');
  const data = series[granularity];

  const axisColor = darkMode ? '#A8A298' : '#666159';
  const gridColor = darkMode ? '#2F2B26' : '#E5DFD3';
  const lineColor = darkMode ? '#F5B335' : '#141414';
  const barColor = '#29B373';

  return (
    <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 sm:p-6 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
            Learning Performance
          </h2>
          <p className="text-xs text-[#666159] dark:text-[#A8A298]">
            Accuracy percentage and completed quiz attempts over time
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F3EDE2] dark:bg-[#141311]">
          {(['daily', 'weekly', 'monthly'] as ChartGranularity[]).map((g) => {
            const active = granularity === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#24211E] text-[#141414] dark:text-[#F5F2EC] shadow-xs border border-[#E5DFD3] dark:border-[#2F2B26]'
                    : 'text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>
      </div>

      {totalAttempts === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CFC2] dark:border-[#3A352E] bg-[#FAF8F4] dark:bg-[#141311] p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-xl bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center mx-auto">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#141414] dark:text-[#F5F2EC]">
              No completed quiz data yet
            </p>
            <p className="text-xs text-[#666159] dark:text-[#A8A298] max-w-sm mx-auto">
              Complete your first quiz to plot your real accuracy curve and study momentum here.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateQuiz}
            className="rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-5 py-2 text-xs font-bold text-white dark:text-[#141414] cursor-pointer"
          >
            Generate First Quiz
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-[#141414] dark:bg-[#F5B335] rounded-full inline-block" />
              Accuracy (%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-[#29B373]/80 rounded-xs inline-block" />
              Completed Quizzes
            </span>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={{ stroke: gridColor }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="acc"
                  domain={[0, 100]}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  yAxisId="att"
                  orientation="right"
                  allowDecimals={false}
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload || payload.length === 0) return null;
                    const row = payload[0]?.payload as PerformancePoint;
                    return (
                      <div className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-3.5 py-2.5 shadow-md text-xs space-y-1">
                        <p className="font-bold text-[#141414] dark:text-[#F5F2EC]">{label}</p>
                        <p className="text-[#147A4B] dark:text-[#6EE7B7] font-mono-nums font-semibold">
                          Attempts: {row.attempts}
                        </p>
                        <p className="text-[#C9860D] dark:text-[#F5B335] font-mono-nums font-semibold">
                          Accuracy: {row.accuracy !== null ? `${row.accuracy}%` : 'No attempts'}
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar
                  yAxisId="att"
                  dataKey="attempts"
                  fill={barColor}
                  fillOpacity={0.75}
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                  isAnimationActive={false}
                />
                <Line
                  yAxisId="acc"
                  type="monotone"
                  dataKey="accuracy"
                  stroke={lineColor}
                  strokeWidth={3}
                  dot={{ r: 4, fill: lineColor, strokeWidth: 2, stroke: darkMode ? '#1B1917' : '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                  connectNulls
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
};
