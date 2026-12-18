import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

export type QuizzyMood =
  | 'happy'
  | 'thinking'
  | 'cheering'
  | 'oops'
  | 'celebrating'
  | 'sleepy'
  | 'fire';

const MOOD_MESSAGES: Record<QuizzyMood, string[]> = {
  happy: [
    "Paste your notes and let's make a quiz!",
    'Ready to turn those notes into brain gains?',
    'Drop a PDF, photo, or text notes to begin!',
  ],
  thinking: [
    'Reading your notes...',
    'Sharpening pencils...',
    'Cooking up tricky questions...',
    'Almost there...',
  ],
  cheering: [
    'Nailed it!',
    'Big brain!',
    "You're on fire!",
    'Smarty dino!',
    'Boom! Correct!',
  ],
  oops: [
    'So close!',
    "Oopsie! Let's learn this one",
    'Mistakes help you grow!',
    "No worries, you've got this!",
  ],
  celebrating: [
    'Quiz champion!',
    'Good job! One more round?',
    'Your dino study buddy believes in you!',
  ],
  sleepy: [
    'Good job! One more round?',
    "Let's grab a coffee and retry!",
    'Rest up, then crush those weak spots!',
  ],
  fire: ['3 in a row!', 'Unstoppable!', 'Quiz machine!'],
};

export function pickRandomMoodMessage(mood: QuizzyMood): string {
  const list = MOOD_MESSAGES[mood];
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Hand-drawn editorial ink & warm-amber Study Dinosaur SVG.
 */
export const DinoIllustration: React.FC<{
  mood: QuizzyMood;
  className?: string;
}> = ({ mood, className = 'w-full h-full' }) => {
  const isHappyOrCheering =
    mood === 'happy' || mood === 'cheering' || mood === 'celebrating' || mood === 'fire';
  const isSleepy = mood === 'sleepy';
  const isOops = mood === 'oops';

  return (
    <svg
      viewBox="0 0 140 130"
      className={className}
      fill="none"
      role="img"
      aria-label={`QuizNest study dinosaur feeling ${mood}`}
    >
      {/* Editorial doodle accents */}
      <motion.path
        d="M15 36 L21 31 L26 36 L32 31"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M116 24 V36 M122 24 V36 M113 28 H125 M113 33 H125"
        stroke="#F5B335"
        strokeWidth="2.3"
        strokeLinecap="round"
        animate={{ rotate: [0, 8, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '119px 30px' }}
      />
      <path
        d="M18 74 H25 M21.5 70.5 V77.5"
        stroke="#F5B335"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Warm amber dorsal spikes */}
      <path
        d="M44 43 L37 35 L49 34 Z M41 59 L32 54 L43 49 Z M41 75 L32 72 L42 66 Z"
        fill="#F5B335"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Dino Tail + Rounded Body + Head */}
      <motion.path
        d="M41 96 C26 96 18 89 16 79 C22 83 31 84 40 80 C41 64 44 49 52 36 C56 26 67 20 81 20 C97 20 107 29 107 40 C107 49 100 55 89 55 H77 C83 62 88 73 88 86 V106 H69 V96 H56 V106 H41 Z"
        fill="var(--qn-surface, #FFFFFF)"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft belly stripe */}
      <path
        d="M73 59 C79 68 81 79 80 90"
        stroke="#F5B335"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Spot accents on body */}
      <circle cx="53" cy="67" r="2.6" fill="currentColor" opacity="0.2" />
      <circle cx="59" cy="77" r="2" fill="currentColor" opacity="0.2" />

      {/* Eyes / Expression */}
      {isSleepy ? (
        <path
          d="M77 35 Q82 39 87 35"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      ) : isOops ? (
        <>
          <path
            d="M78 31 L85 38 M85 31 L78 38"
            stroke="#DC3E3E"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="95" cy="40" r="2.8" fill="#F5B335" opacity="0.7" />
        </>
      ) : (
        <motion.g
          animate={{ scaleY: [1, 1, 0.12, 1, 1] }}
          transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.88, 0.92, 0.96, 1] }}
          style={{ transformOrigin: '83px 34px' }}
        >
          <circle cx="83" cy="34" r="3.4" fill="currentColor" />
          <circle cx="84.2" cy="32.6" r="1.1" fill="var(--qn-surface, #FFFFFF)" />
        </motion.g>
      )}

      {/* Smile / Mouth */}
      {isHappyOrCheering && (
        <path
          d="M89 45 Q95 49 101 44"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
      {mood === 'thinking' && (
        <path d="M90 46 H99" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      )}
      {isOops && (
        <path
          d="M90 47 Q95 43 100 47"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {/* Rosy Amber Cheek */}
      <circle cx="77" cy="43" r="3.4" fill="#F5B335" opacity="0.75" />

      {/* Warm Amber Open Study Book */}
      <g transform="translate(80, 62) rotate(-6)">
        <path
          d="M2 8 C10 4 19 5 24 9 C29 5 38 4 46 8 V34 C38 30 29 31 24 35 C19 31 10 30 2 34 Z"
          fill="#F5B335"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M24 9 V35" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M8 15 H19 M8 21 H17 M29 15 H40 M29 21 H38"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.65"
        />
      </g>

      {/* Dino Paws Holding Book */}
      <path
        d="M78 79 C81 79 83 82 81 85 M120 75 C117 75 115 78 117 81"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
};

interface QuizzyMascotProps {
  mood?: QuizzyMood;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
  bubblePosition?: 'right' | 'top' | 'bottom';
  interactiveHover?: boolean;
  className?: string;
}

export const QuizzyMascot: React.FC<QuizzyMascotProps> = ({
  mood = 'happy',
  message,
  size = 'md',
  bubblePosition = 'right',
  interactiveHover = false,
  className = '',
}) => {
  const [hovered, setHovered] = useState(false);

  const activeMood: QuizzyMood = interactiveHover && hovered ? 'cheering' : mood;
  const displayMessage = useMemo(() => {
    if (message && message.trim()) return message;
    return MOOD_MESSAGES[activeMood][0];
  }, [activeMood, message]);

  const dim = size === 'sm' ? 76 : size === 'lg' ? 128 : 96;

  const bodyAnimation =
    activeMood === 'thinking'
      ? { y: [0, -5, 0], rotate: [-1.5, 1.5, -1.5] }
      : activeMood === 'cheering' || activeMood === 'celebrating'
        ? { y: [0, -7, 0], scale: [1, 1.04, 1] }
        : activeMood === 'oops'
          ? { x: [0, -3, 3, -2, 0] }
          : activeMood === 'fire'
            ? { y: [0, -4, 0], scale: [1, 1.03, 1] }
            : activeMood === 'sleepy'
              ? { y: [0, 3, 0] }
              : { y: [0, -4, 0] };

  const bodyTransition =
    activeMood === 'oops'
      ? { duration: 0.45, ease: 'easeInOut' as const }
      : {
          duration: activeMood === 'fire' ? 1.1 : activeMood === 'sleepy' ? 3.2 : 2.4,
          repeat: Infinity,
          ease: 'easeInOut' as const,
        };

  const isRight = bubblePosition === 'right';
  const isTop = bubblePosition === 'top';

  const containerLayout = isRight
    ? 'flex-row items-center gap-3 sm:gap-4'
    : isTop
      ? 'flex-col-reverse items-center gap-3'
      : 'flex-col items-center gap-3';

  return (
    <div
      onMouseEnter={() => interactiveHover && setHovered(true)}
      onMouseLeave={() => interactiveHover && setHovered(false)}
      className={`inline-flex ${containerLayout} ${interactiveHover ? 'cursor-pointer' : ''} ${className}`}
    >
      <div className="relative shrink-0" style={{ width: dim, height: dim }}>
        {/* Fire Aura for 3+ streak */}
        {activeMood === 'fire' && (
          <motion.div
            aria-hidden="true"
            animate={{ scale: [0.96, 1.08, 0.96], opacity: [0.4, 0.72, 0.4] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-1.5 rounded-3xl bg-[#F5B335]/40 blur-sm -z-10 pointer-events-none"
          />
        )}

        {/* Mood Accent Overlays */}
        {activeMood === 'cheering' && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.1, repeat: Infinity }}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#F5B335] border-2 border-[#141414] text-[11px] font-extrabold text-[#141414] flex items-center justify-center z-10 pointer-events-none shadow-xs"
          >
            ★
          </motion.span>
        )}

        {activeMood === 'celebrating' && (
          <motion.span
            aria-hidden="true"
            animate={{ y: [-2, 2, -2], rotate: [-8, 8, -8] }}
            transition={{ duration: 1.3, repeat: Infinity }}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#29B373] border-2 border-[#141414] text-[11px] font-extrabold text-white flex items-center justify-center z-10 pointer-events-none shadow-xs"
          >
            ✦
          </motion.span>
        )}

        {activeMood === 'sleepy' && (
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, -8], opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-2 right-0 font-display text-xs font-extrabold text-[#666159] dark:text-[#F5B335] z-10 pointer-events-none"
          >
            Zzz
          </motion.span>
        )}

        {activeMood === 'oops' && (
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, 4, 0], opacity: [0.85, 1, 0.7] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#DC3E3E] border-2 border-[#141414] text-[10px] font-extrabold text-white flex items-center justify-center z-10 pointer-events-none"
          >
            !
          </motion.span>
        )}

        <motion.div
          animate={bodyAnimation}
          transition={bodyTransition}
          className="w-full h-full rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-gradient-to-br from-[#F3ECE0] via-[#FAF7F2] to-[#EDE2D0] dark:from-[#26221D] dark:via-[#1F1C18] dark:to-[#29231B] text-[#141414] dark:text-[#F5F2EC] p-1.5 shadow-xs flex items-center justify-center overflow-hidden"
        >
          <DinoIllustration mood={activeMood} className="w-full h-full" />
        </motion.div>
      </div>

      {/* Responsive Speech Bubble */}
      <motion.div
        key={`${activeMood}-${displayMessage}`}
        initial={{ opacity: 0, scale: 0.94, y: 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="relative max-w-xs sm:max-w-sm rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2.5 text-sm font-medium text-[#141414] dark:text-[#F5F2EC] shadow-xs"
      >
        <p className="leading-snug">{displayMessage}</p>
      </motion.div>
    </div>
  );
};
