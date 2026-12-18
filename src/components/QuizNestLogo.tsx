import React from 'react';

interface QuizNestLogoMarkProps {
  className?: string;
}

/**
 * Editorial dark-ink & warm-amber reading dinosaur logo mark,
 * consistent across the landing transition, navbar, footer, dashboard, and study views.
 */
export const QuizNestLogoMark: React.FC<QuizNestLogoMarkProps> = ({
  className = 'w-9 h-9 rounded-xl',
}) => (
  <span
    className={`inline-flex items-center justify-center shrink-0 bg-[#1B1917] text-[#F5F2EC] border border-[#2F2B26] dark:border-[#3F3A33] shadow-xs overflow-hidden p-[7%] ${className}`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 140 130" className="w-full h-full" fill="none">
      {/* Editorial doodle accents */}
      <path
        d="M15 36 L21 31 L26 36 L32 31"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M116 24 V36 M122 24 V36 M113 28 H125 M113 33 H125"
        stroke="#F5B335"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M18 74 H25 M21.5 70.5 V77.5"
        stroke="#F5B335"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Warm amber dorsal spikes */}
      <path
        d="M44 43 L37 35 L49 34 Z M41 59 L32 54 L43 49 Z M41 75 L32 72 L42 66 Z"
        fill="#F5B335"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Dino tail + rounded body + head */}
      <path
        d="M41 96 C26 96 18 89 16 79 C22 83 31 84 40 80 C41 64 44 49 52 36 C56 26 67 20 81 20 C97 20 107 29 107 40 C107 49 100 55 89 55 H77 C83 62 88 73 88 86 V106 H69 V96 H56 V106 H41 Z"
        fill="#1B1917"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft amber belly stripe */}
      <path
        d="M73 59 C79 68 81 79 80 90"
        stroke="#F5B335"
        strokeWidth="3.6"
        strokeLinecap="round"
      />

      {/* Spot accents */}
      <circle cx="53" cy="67" r="3" fill="currentColor" opacity="0.22" />
      <circle cx="59" cy="77" r="2.3" fill="currentColor" opacity="0.22" />

      {/* Eye */}
      <circle cx="83" cy="34" r="4.2" fill="currentColor" />
      <circle cx="84.4" cy="32.4" r="1.4" fill="#1B1917" />

      {/* Smile & rosy amber cheek */}
      <path
        d="M89 45 Q95 49 101 44"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="77" cy="43" r="4" fill="#F5B335" opacity="0.82" />

      {/* Warm amber open study book */}
      <g transform="translate(80, 62) rotate(-6)">
        <path
          d="M2 8 C10 4 19 5 24 9 C29 5 38 4 46 8 V34 C38 30 29 31 24 35 C19 31 10 30 2 34 Z"
          fill="#F5B335"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M24 9 V35" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path
          d="M8 15 H19 M8 21 H17 M29 15 H40 M29 21 H38"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>

      {/* Dino paws holding book */}
      <path
        d="M78 79 C81 79 83 82 81 85 M120 75 C117 75 115 78 117 81"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  </span>
);

interface QuizNestBrandProps {
  showMark?: boolean;
  textSizeClass?: string;
  markClassName?: string;
}

export const QuizNestBrand: React.FC<QuizNestBrandProps> = ({
  showMark = true,
  textSizeClass = 'text-xl sm:text-2xl',
  markClassName = 'w-9 h-9 rounded-xl',
}) => (
  <span className="inline-flex items-center gap-2.5 shrink-0">
    {showMark && <QuizNestLogoMark className={markClassName} />}
    <span
      className={`font-display font-extrabold tracking-tight text-[#141414] dark:text-[#F5F2EC] whitespace-nowrap ${textSizeClass}`}
    >
      QuizNest<span className="text-[#F5B335]">.</span>
    </span>
  </span>
);
