import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Layers, RotateCw } from 'lucide-react';
import type { QuizQuestion, SavedQuiz } from '../../types/quiz';

type CardStatus = 'unseen' | 'known' | 'review';

interface DashboardFlashcardsViewProps {
  quizzes: SavedQuiz[];
  onGenerateQuiz: () => void;
}

export const DashboardFlashcardsView: React.FC<DashboardFlashcardsViewProps> = ({
  quizzes,
  onGenerateQuiz,
}) => {
  const [selectedQuizId, setSelectedQuizId] = useState<string>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, CardStatus>>({});

  const deck = useMemo(() => {
    const items: Array<{ key: string; quizTitle: string; question: QuizQuestion }> = [];
    const seenQuestions = new Set<string>();

    const sourceQuizzes =
      selectedQuizId === 'all'
        ? quizzes.slice(0, 8)
        : quizzes.filter((q) => q.id === selectedQuizId);

    for (const quiz of sourceQuizzes) {
      for (let i = 0; i < quiz.questions.length; i++) {
        const q = quiz.questions[i];
        const norm = q.question.trim().toLowerCase();
        if (seenQuestions.has(norm)) continue;
        seenQuestions.add(norm);
        items.push({
          key: `${quiz.id}_${i}`,
          quizTitle: quiz.title,
          question: q,
        });
        if (selectedQuizId === 'all' && items.length >= 25) break;
      }
      if (selectedQuizId === 'all' && items.length >= 25) break;
    }

    return items;
  }, [quizzes, selectedQuizId]);

  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [selectedQuizId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (deck.length === 0) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement?.tagName === 'SELECT') return;
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setIndex((i) => Math.min(deck.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deck.length]);

  if (quizzes.length === 0 || deck.length === 0) {
    return (
      <div className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center mx-auto">
          <Layers className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#141414] dark:text-[#F5F2EC]">
            No flashcards ready yet
          </h2>
          <p className="text-sm text-[#666159] dark:text-[#A8A298] max-w-md mx-auto">
            Generate your first quiz from study notes and your questions will automatically appear
            here as a combined flashcard deck.
          </p>
        </div>
        <button
          type="button"
          onClick={onGenerateQuiz}
          className="rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-6 py-3 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] cursor-pointer"
        >
          Generate a Quiz
        </button>
      </div>
    );
  }

  const currentItem = deck[Math.min(index, deck.length - 1)];
  const current = currentItem.question;
  const knownCount = deck.filter((d) => statuses[d.key] === 'known').length;
  const reviewCount = deck.filter((d) => statuses[d.key] === 'review').length;
  const currentStatus = statuses[currentItem.key] || 'unseen';

  const markCard = (status: CardStatus) => {
    setStatuses((prev) => ({ ...prev, [currentItem.key]: status }));
    setFlipped(false);
    if (index < deck.length - 1) {
      setIndex((i) => i + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] dark:text-[#F5F2EC]">
            Flashcard Deck
          </h1>
          <p className="text-xs sm:text-sm text-[#666159] dark:text-[#A8A298]">
            Combined from your recent saved quizzes · Press Space to flip
          </p>
        </div>

        <select
          aria-label="Filter flashcards by quiz"
          value={selectedQuizId}
          onChange={(e) => setSelectedQuizId(e.target.value)}
          className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#141414] dark:text-[#F5F2EC] focus:outline-none focus:ring-2 focus:ring-[#F5B335]"
        >
          <option value="all">All Recent Quizzes ({Math.min(25, deck.length)} cards)</option>
          {quizzes.map((q) => (
            <option key={q.id} value={q.id}>
              {q.title} ({q.questions.length})
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold font-mono-nums text-[#666159] dark:text-[#A8A298]">
        <span>
          Card {index + 1} / {deck.length} · {currentItem.quizTitle}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[#147A4B] dark:text-[#6EE7B7]">{knownCount} known</span>
          <span className="text-[#C9860D] dark:text-[#F5B335]">{reviewCount} review</span>
        </div>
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
                <span className={currentStatus === 'known' ? 'text-[#147A4B] dark:text-[#6EE7B7]' : 'text-[#C9860D] dark:text-[#F5B335]'}>
                  {currentStatus === 'known' ? 'Known' : 'Review again'}
                </span>
              )}
            </div>

            <p className="font-display text-xl sm:text-2xl font-bold text-[#141414] dark:text-[#F5F2EC] text-center leading-snug my-auto py-4">
              {current.question}
            </p>

            <div className="text-center text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
              Click card to reveal answer
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border-2 border-[#29B373] bg-[#E4F7EE] dark:bg-[#143325] p-6 sm:p-10 shadow-sm flex flex-col justify-between">
            <div className="text-xs font-bold text-[#147A4B] dark:text-[#6EE7B7]">
              ANSWER · {current.topic}
            </div>

            <div className="space-y-4 my-auto py-4 text-center">
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#147A4B] dark:text-[#D1FAE5]">
                {current.options[current.correctIndex]}
              </p>
              <p className="text-sm sm:text-base text-[#141414] dark:text-[#E5E0D7] leading-relaxed max-w-xl mx-auto">
                {current.explanation}
              </p>
            </div>

            <div className="text-center text-xs font-semibold text-[#147A4B] dark:text-[#6EE7B7]">
              Click card to flip back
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
            disabled={index === deck.length - 1}
            onClick={() => {
              setFlipped(false);
              setIndex((i) => Math.min(deck.length - 1, i + 1));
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B335] px-4 py-2.5 text-sm font-extrabold text-[#141414] hover:brightness-105 transition-all cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            Review again
          </button>

          <button
            type="button"
            onClick={() => markCard('known')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#29B373] px-4 py-2.5 text-sm font-extrabold text-white hover:brightness-105 transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            I knew it
          </button>
        </div>
      </div>
    </div>
  );
};
