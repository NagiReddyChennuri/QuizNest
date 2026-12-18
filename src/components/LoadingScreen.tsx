import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { QuizzyMascot } from './QuizzyMascot';

const LOADING_MESSAGES = [
  'Reading your notes...',
  'Sharpening pencils...',
  'Cooking up tricky questions...',
  'Almost there...',
];

interface LoadingScreenProps {
  subtitle?: string;
  onCancel: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ subtitle, onCancel }) => {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <main className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-8 text-center shadow-sm space-y-6">
        <div className="flex justify-center">
          <QuizzyMascot
            mood="thinking"
            message={LOADING_MESSAGES[msgIndex]}
            size="lg"
            bubblePosition="bottom"
          />
        </div>

        {/* Animated Progress Dots */}
        <div className="flex items-center justify-center gap-2.5" aria-hidden="true">
          {[0, 1, 2].map((dot) => (
            <motion.span
              key={dot}
              className="w-3 h-3 rounded-full bg-[#F5B335]"
              animate={{ y: [0, -8, 0], opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                delay: dot * 0.18,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#141414] dark:text-[#F5F2EC]">
            Building Your Quiz
          </h2>
          <p className="text-sm text-[#666159] dark:text-[#A8A298]">
            {subtitle || 'Grounding every question directly in your study material.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] px-4 py-2 text-sm font-semibold text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
      </div>
    </main>
  );
};
