import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';

type CardStatus = 'unseen' | 'known' | 'review';

interface FlashcardScreenProps {
  title: string;
  questions: QuizQuestion[];
  onBackToResults: () => void;
}

export const FlashcardScreen: React.FC<FlashcardScreenProps> = ({
  title,
  questions,
  onBackToResults,
}) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [statuses, setStatuses] = useState<Record<number, CardStatus>>({});

  const current = questions[index];
  const knownCount = Object.values(statuses).filter((s) => s === 'known').length;
  const reviewCount = Object.values(statuses).filter((s) => s === 'review').length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setIndex((i) => Math.min(questions.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [questions.length]);

  if (!current) return null;

  const markCard = (status: CardStatus) => {
    setStatuses((prev) => ({ ...prev, [index]: status }));
    setFlipped(false);
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
    }
  };

  const currentStatus = statuses[index] || 'unseen';

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToResults}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Results
        </button>

        <div className="text-xs sm:text-sm font-semibold text-[#666159] dark:text-[#A8A298] font-mono-nums">
          <span>
            Card {index + 1} / {questions.length}
          </span>
          <span className="mx-2">·</span>
          <span className="text-[#147A4B] dark:text-[#6EE7B7]">{knownCount} known</span>
          <span className="mx-2">·</span>
          <span className="text-[#C9860D] dark:text-[#F5B335]">{reviewCount} review</span>
        </div>
      </div>

      <div className="text-center space-y-1">
        <h1 className="font-display text-2xl font-bold text-[#141414] dark:text-[#F5F2EC]">
          {title} — Flashcards
        </h1>
        <p className="text-xs text-[#666159] dark:text-[#A8A298]">
          Click the card or press Space to flip · Use arrow keys to browse
        </p>
      </div>

      {/* 3D Flip Card */}
      <div
        className="perspective-1000 w-full cursor-pointer"
        onClick={() => setFlipped((f) => !f)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        aria-label="Flip flashcard"
      >
        <div
          className={`relative w-full min-h-[300px] sm:min-h-[340px] transition-transform duration-500 preserve-3d ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 backface-hidden rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 sm:p-10 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-[#C9860D] dark:text-[#F5B335]">
              <span>QUESTION · {current.topic}</span>
              {currentStatus !== 'unseen' && (
                <span
                  className={
                    currentStatus === 'known' ? 'text-[#29B373]' : 'text-[#DC3E3E]'
                  }
                >
                  {currentStatus === 'known' ? 'Marked: Known' : 'Marked: Review again'}
                </span>
              )}
            </div>

            <p className="font-display text-xl sm:text-2xl font-bold text-[#141414] dark:text-[#F5F2EC] text-center leading-snug my-auto py-4">
              {current.question}
            </p>

            <div className="text-center text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
              Tap to reveal answer
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border-2 border-[#F5B335] bg-gradient-to-br from-[#F3ECE0] via-[#FAF7F2] to-[#EDE2D0] dark:from-[#26221D] dark:via-[#1F1C18] dark:to-[#29231B] p-6 sm:p-10 shadow-sm flex flex-col justify-between">
            <div className="text-xs font-bold text-[#C9860D] dark:text-[#F5B335]">
              ANSWER · {current.topic}
            </div>

            <div className="space-y-4 my-auto py-4 text-center">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#141414] dark:text-[#F5B335]">
                {current.options[current.correctIndex]}
              </p>
              <p className="text-sm sm:text-base text-[#666159] dark:text-[#D3CCC0] leading-relaxed max-w-xl mx-auto">
                {current.explanation}
              </p>
            </div>

            <div className="text-center text-xs font-semibold text-[#C9860D] dark:text-[#F5B335]">
              Tap to see question
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => {
              setFlipped(false);
              setIndex((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2.5 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <button
            type="button"
            disabled={index === questions.length - 1}
            onClick={() => {
              setFlipped(false);
              setIndex((i) => Math.min(questions.length - 1, i + 1));
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2.5 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => markCard('review')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2.5 text-sm font-bold text-[#DC3E3E] hover:bg-[#FFE5E5]/60 dark:hover:bg-[#3A1717]/40 transition-all cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            Review again
          </button>

          <button
            type="button"
            onClick={() => markCard('known')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-2.5 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all cursor-pointer"
          >
            <Check className="w-4 h-4 text-[#29B373]" />
            I knew it
          </button>
        </div>
      </div>
    </main>
  );
};
