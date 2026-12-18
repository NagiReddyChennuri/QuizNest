import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import type { HeatmapDay } from '../../utils/analytics';

interface ActivityHeatmapProps {
  weeks: HeatmapDay[][];
  currentDayStreak: number;
}

const DAY_LABELS = ['Sun', '', 'Tue', '', 'Thu', '', 'Sat'];

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  weeks,
  currentDayStreak,
}) => {
  const [hovered, setHovered] = useState<HeatmapDay | null>(null);

  const levelClass = (day: HeatmapDay): string => {
    if (day.isFuture) return 'bg-transparent border border-dashed border-[#E5DFD3]/70 dark:border-[#2F2B26]/70';
    switch (day.level) {
      case 0:
        return 'bg-[#EBE5D9] dark:bg-[#26231F]';
      case 1:
        return 'bg-[#FDE4A8] dark:bg-[#4E3A14]';
      case 2:
        return 'bg-[#F8CA65] dark:bg-[#825F16]';
      case 3:
        return 'bg-[#F5B335] dark:bg-[#B8841B]';
      case 4:
        return 'bg-[#B87609] dark:bg-[#F5B335]';
    }
  };

  return (
    <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
            12-Week Study Activity
          </h2>
          <p className="text-xs text-[#666159] dark:text-[#A8A298]">
            {hovered
              ? `${hovered.label}: ${hovered.count} completed ${hovered.count === 1 ? 'quiz' : 'quizzes'}`
              : 'Hover any day to inspect completed quiz attempts'}
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B335]/20 px-3 py-1.5 text-xs font-extrabold text-[#C9860D] dark:text-[#F5B335] font-mono-nums">
          <Flame className="w-4 h-4 fill-current" />
          <span>{currentDayStreak} day streak</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2 min-w-max">
          {/* Weekday labels */}
          <div className="grid grid-rows-7 gap-1.5 pr-1 text-[10px] font-semibold text-[#666159] dark:text-[#A8A298] select-none">
            {DAY_LABELS.map((lbl, idx) => (
              <div key={idx} className="h-3.5 sm:h-4 flex items-center">
                {lbl}
              </div>
            ))}
          </div>

          {/* 12 Week Columns */}
          <div className="grid grid-cols-12 gap-1.5">
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                {week.map((day) => (
                  <button
                    key={day.dateKey}
                    type="button"
                    onMouseEnter={() => !day.isFuture && setHovered(day)}
                    onFocus={() => !day.isFuture && setHovered(day)}
                    onMouseLeave={() => setHovered(null)}
                    aria-label={`${day.label}: ${day.count} attempts`}
                    title={`${day.label}: ${day.count} ${day.count === 1 ? 'quiz' : 'quizzes'}`}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[4px] transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-[#F5B335] ${levelClass(day)}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-between text-[11px] text-[#666159] dark:text-[#A8A298]">
        <span>Last 12 weeks</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[3px] bg-[#EBE5D9] dark:bg-[#26231F]" />
          <span className="w-3 h-3 rounded-[3px] bg-[#FDE4A8] dark:bg-[#4E3A14]" />
          <span className="w-3 h-3 rounded-[3px] bg-[#F8CA65] dark:bg-[#825F16]" />
          <span className="w-3 h-3 rounded-[3px] bg-[#F5B335] dark:bg-[#B8841B]" />
          <span className="w-3 h-3 rounded-[3px] bg-[#B87609] dark:bg-[#F5B335]" />
          <span>More</span>
        </div>
      </div>
    </section>
  );
};
