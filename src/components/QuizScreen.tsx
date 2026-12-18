import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import type { AnswerRecord, QuizMode, QuizQuestion } from '../types/quiz';
import { soundFX } from '../utils/sound';
import { pickRandomMoodMessage, QuizzyMascot, type QuizzyMood } from './QuizzyMascot';

const TIMER_SECONDS = 30;
const MAX_LIVES = 3;

export interface QuizSessionProgress {
  currentIndex: number;
  lives: number;
  practiceMode: boolean;
  streak: number;
  bestStreak: number;
  answers: AnswerRecord[];
  elapsedSec: number;
}

interface QuizScreenProps {
  title: string;
  questions: QuizQuestion[];
  mode: QuizMode;
  initialProgress?: QuizSessionProgress | null;
  onProgressChange: (progress: QuizSessionProgress) => void;
  onComplete: (result: { answers: AnswerRecord[]; bestStreak: number; timeTaken: number }) => void;
  onExit: () => void;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  title,
  questions,
  mode,
  initialProgress,
  onProgressChange,
  onComplete,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialProgress?.currentIndex ?? 0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [timedOutThisQ, setTimedOutThisQ] = useState(false);
  const [lives, setLives] = useState(initialProgress?.lives ?? MAX_LIVES);
  const [practiceMode, setPracticeMode] = useState(initialProgress?.practiceMode ?? false);
  const [streak, setStreak] = useState(initialProgress?.streak ?? 0);
  const [bestStreak, setBestStreak] = useState(initialProgress?.bestStreak ?? 0);
  const [answers, setAnswers] = useState<AnswerRecord[]>(initialProgress?.answers ?? []);
  const [elapsedSec, setElapsedSec] = useState(initialProgress?.elapsedSec ?? 0);
  const [questionTimer, setQuestionTimer] = useState(TIMER_SECONDS);
  const [questionStartSec, setQuestionStartSec] = useState(initialProgress?.elapsedSec ?? 0);
  const [muted, setMuted] = useState(soundFX.isMuted());
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);
  const [outOfLivesOpen, setOutOfLivesOpen] = useState(false);
  const [feedbackBubble, setFeedbackBubble] = useState('');

  const currentQuestion = questions[currentIndex];
  const isCorrect =
    submitted && selectedOption !== null && selectedOption === currentQuestion?.correctIndex;

  // Persist progress whenever state advances
  useEffect(() => {
    onProgressChange({
      currentIndex,
      lives,
      practiceMode,
      streak,
      bestStreak,
      answers,
      elapsedSec,
    });
  }, [currentIndex, lives, practiceMode, streak, bestStreak, answers, elapsedSec, onProgressChange]);

  // Total elapsed timer
  useEffect(() => {
    if (confirmExitOpen || outOfLivesOpen) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [confirmExitOpen, outOfLivesOpen]);

  const submitAnswer = useCallback(
    (chosenIndex: number | null, isTimeout: boolean) => {
      if (submitted || !currentQuestion) return;

      const correct = !isTimeout && chosenIndex === currentQuestion.correctIndex;
      const spent = Math.max(1, elapsedSec - questionStartSec);

      const record: AnswerRecord = {
        questionIndex: currentIndex,
        selectedIndex: chosenIndex,
        correctIndex: currentQuestion.correctIndex,
        isCorrect: correct,
        timedOut: isTimeout,
        topic: currentQuestion.topic,
        timeSpentSec: spent,
      };

      const nextAnswers = [...answers, record];
      setAnswers(nextAnswers);
      setSubmitted(true);
      setTimedOutThisQ(isTimeout);

      if (correct) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        if (nextStreak > bestStreak) setBestStreak(nextStreak);
        if (nextStreak >= 3) {
          soundFX.playStreak();
          setFeedbackBubble(pickRandomMoodMessage('fire'));
        } else {
          soundFX.playCorrect();
          setFeedbackBubble(pickRandomMoodMessage('cheering'));
        }
      } else {
        setStreak(0);
        soundFX.playWrong();
        setFeedbackBubble(
          isTimeout
            ? "Time's up! Let's review this one."
            : pickRandomMoodMessage('oops')
        );
        if (!practiceMode) {
          const nextLives = Math.max(0, lives - 1);
          setLives(nextLives);
        }
      }
    },
    [
      submitted,
      currentQuestion,
      elapsedSec,
      questionStartSec,
      currentIndex,
      answers,
      streak,
      bestStreak,
      practiceMode,
      lives,
    ]
  );

  // Per-question countdown in Timed mode
  const submitRef = useRef(submitAnswer);
  submitRef.current = submitAnswer;

  useEffect(() => {
    if (mode !== 'Timed' || submitted || confirmExitOpen || outOfLivesOpen) return;
    if (questionTimer <= 0) {
      submitRef.current(null, true);
      return;
    }
    const id = window.setTimeout(() => {
      setQuestionTimer((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [mode, submitted, questionTimer, confirmExitOpen, outOfLivesOpen]);

  const handleContinue = useCallback(() => {
    if (!submitted) return;

    if (!practiceMode && lives <= 0 && currentIndex + 1 < questions.length) {
      setOutOfLivesOpen(true);
      return;
    }

    if (currentIndex + 1 >= questions.length) {
      onComplete({ answers, bestStreak, timeTaken: elapsedSec });
      return;
    }

    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setSubmitted(false);
    setTimedOutThisQ(false);
    setQuestionTimer(TIMER_SECONDS);
    setQuestionStartSec(elapsedSec);
    setFeedbackBubble('');
  }, [submitted, practiceMode, lives, currentIndex, questions.length, onComplete, answers, bestStreak, elapsedSec]);

  // Keyboard shortcuts: 1-4 select, Enter check/continue, Escape exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirmExitOpen || outOfLivesOpen) {
        if (e.key === 'Escape') setConfirmExitOpen(false);
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        setConfirmExitOpen(true);
        return;
      }

      if (!submitted && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (idx < (currentQuestion?.options.length ?? 0)) {
          soundFX.playSelect();
          setSelectedOption(idx);
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (!submitted && selectedOption !== null) {
          submitAnswer(selectedOption, false);
        } else if (submitted) {
          handleContinue();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    confirmExitOpen,
    outOfLivesOpen,
    submitted,
    selectedOption,
    currentQuestion,
    submitAnswer,
    handleContinue,
  ]);

  if (!currentQuestion) return null;

  const progressPct = Math.round(
    ((currentIndex + (submitted ? 1 : 0)) / Math.max(1, questions.length)) * 100
  );

  const feedbackMood: QuizzyMood = isCorrect
    ? streak >= 3
      ? 'fire'
      : 'cheering'
    : 'oops';

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 space-y-6">
      {/* Quiz Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <button
            type="button"
            onClick={() => setConfirmExitOpen(true)}
            aria-label="Exit quiz"
            className="w-10 h-10 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center text-[#666159] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Animated Progress Bar */}
          <div className="flex-1 h-3 rounded-full bg-[#EBE5D9] dark:bg-[#2F2B26] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-[#29B373]"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Status Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Streak Counter */}
          <div
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-bold font-mono-nums ${
              streak >= 3
                ? 'bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335]'
                : 'text-[#666159] dark:text-[#A8A298]'
            }`}
            title="Current streak"
          >
            <Flame className={`w-4 h-4 ${streak >= 3 ? 'fill-[#DC3E3E] text-[#DC3E3E]' : ''}`} />
            <span>{streak}</span>
          </div>

          {/* Hearts / Lives */}
          <div className="inline-flex items-center gap-1 px-2 py-1.5" aria-label="Lives remaining">
            {practiceMode ? (
              <span className="inline-flex items-center gap-1 text-sm font-bold text-[#4A6B82] dark:text-[#8AB4D0]">
                <InfinityIcon className="w-5 h-5" />
              </span>
            ) : (
              Array.from({ length: MAX_LIVES }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-5 h-5 transition-all ${
                    idx < lives
                      ? 'fill-[#DC3E3E] text-[#DC3E3E]'
                      : 'text-[#D6CFC2] dark:text-[#3A352E]'
                  }`}
                />
              ))
            )}
          </div>

          {/* Practice Mode Toggle */}
          <button
            type="button"
            onClick={() => setPracticeMode((p) => !p)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              practiceMode
                ? 'border-[#4A6B82] bg-[#4A6B82]/12 text-[#4A6B82] dark:text-[#8AB4D0]'
                : 'border-[#E5DFD3] dark:border-[#2F2B26] text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
            }`}
            title="Toggle unlimited lives"
          >
            Practice {practiceMode ? 'On' : 'Off'}
          </button>

          {/* Timer in Timed Mode */}
          {mode === 'Timed' && (
            <div
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-sm font-bold font-mono-nums ${
                questionTimer <= 8
                  ? 'border-[#DC3E3E] bg-[#FFE5E5] text-[#DC3E3E] dark:bg-[#3A1717]'
                  : 'border-[#E5DFD3] dark:border-[#2F2B26] text-[#141414] dark:text-[#F5F2EC]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{questionTimer}s</span>
            </div>
          )}

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              soundFX.setMuted(next);
              setMuted(next);
            }}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="w-9 h-9 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center text-[#666159] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Question Card */}
      <motion.section
        key={currentIndex}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
            <span className="truncate max-w-[220px]">{title}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-[#C9860D] dark:text-[#F5B335] font-bold">
              {currentQuestion.topic}
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-[28px] font-bold text-[#141414] dark:text-[#F5F2EC] leading-snug">
            {currentQuestion.question}
          </h2>
        </div>

        {/* Four Answer Options */}
        <div className="space-y-3" role="radiogroup" aria-label="Answer options">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isOptionCorrect = idx === currentQuestion.correctIndex;

            let styleClass =
              'border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] text-[#141414] dark:text-[#F5F2EC] hover:border-[#141414] dark:hover:border-[#F5B335]';

            if (!submitted && isSelected) {
              styleClass =
                'border-[#141414] dark:border-[#F5B335] bg-[#F5B335]/18 text-[#141414] dark:text-[#F5F2EC] ring-2 ring-[#F5B335]/50';
            } else if (submitted && isOptionCorrect) {
              styleClass =
                'border-[#29B373] bg-[#E4F7EE] dark:bg-[#143325] text-[#147A4B] dark:text-[#6EE7B7]';
            } else if (submitted && isSelected && !isOptionCorrect) {
              styleClass =
                'border-[#DC3E3E] bg-[#FFE5E5] dark:bg-[#3A1717] text-[#B42318] dark:text-[#FCA5A5]';
            } else if (submitted) {
              styleClass =
                'border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4]/60 dark:bg-[#141311]/60 text-[#666159] dark:text-[#A8A298] opacity-75';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={submitted}
                onClick={() => {
                  soundFX.playSelect();
                  setSelectedOption(idx);
                }}
                className={`w-full text-left rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 transition-all ${styleClass} ${
                  submitted ? 'cursor-default' : 'cursor-pointer active:translate-y-[1px]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg border border-current/25 flex items-center justify-center text-xs font-bold font-mono-nums shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-base font-semibold leading-snug">{opt}</span>
                </div>

                {submitted && isOptionCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-[#29B373] shrink-0" />
                )}
                {submitted && isSelected && !isOptionCorrect && (
                  <XCircle className="w-5 h-5 text-[#DC3E3E] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Check Button before submission */}
        {!submitted && (
          <div className="flex items-center justify-between pt-2">
            <span className="hidden sm:inline text-xs text-[#666159] dark:text-[#A8A298]">
              Keys 1–4 to select · Enter to check
            </span>
            <button
              type="button"
              disabled={selectedOption === null}
              onClick={() => {
                if (selectedOption !== null) submitAnswer(selectedOption, false);
              }}
              className="ml-auto rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-8 py-3 text-base font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              Check
            </button>
          </div>
        )}
      </motion.section>

      {/* Sliding Feedback Sheet */}
      <AnimatePresence>
        {submitted && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22 }}
            className={`rounded-2xl border p-5 sm:p-6 shadow-sm space-y-4 ${
              isCorrect
                ? 'border-[#29B373]/40 bg-[#E4F7EE] dark:bg-[#143325]'
                : 'border-[#DC3E3E]/40 bg-[#FFE5E5] dark:bg-[#3A1717]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <QuizzyMascot
                mood={feedbackMood}
                message={feedbackBubble}
                size="sm"
                bubblePosition="right"
              />

              <button
                type="button"
                onClick={handleContinue}
                className={`rounded-full px-7 py-3 text-base font-bold text-white hover:brightness-105 active:translate-y-[1px] transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isCorrect ? 'bg-[#29B373]' : 'bg-[#DC3E3E]'
                }`}
              >
                {currentIndex + 1 >= questions.length ? 'See Results' : 'Continue'}
              </button>
            </div>

            <div className="space-y-2 text-sm">
              {!isCorrect && (
                <p className="font-bold text-[#B42318] dark:text-[#FCA5A5]">
                  {timedOutThisQ ? 'Time expired — ' : ''}
                  Correct answer: {currentQuestion.options[currentQuestion.correctIndex]}
                </p>
              )}

              <p
                className={`leading-relaxed ${
                  isCorrect
                    ? 'text-[#147A4B] dark:text-[#D1FAE5]'
                    : 'text-[#7F1D1D] dark:text-[#FEE2E2]'
                }`}
              >
                <span className="font-bold">Why it&apos;s right: </span>
                {currentQuestion.explanation}
              </p>

              {!isCorrect &&
                selectedOption !== null &&
                currentQuestion.wrongExplanations[selectedOption] && (
                  <p className="leading-relaxed text-[#7F1D1D] dark:text-[#FEE2E2]">
                    <span className="font-bold">Why your choice was off: </span>
                    {currentQuestion.wrongExplanations[selectedOption]}
                  </p>
                )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Exit Confirmation Dialog */}
      {confirmExitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-sm w-full rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 shadow-xl space-y-4">
            <h3 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
              Leave this quiz?
            </h3>
            <p className="text-sm text-[#666159] dark:text-[#A8A298]">
              Your current attempt won&apos;t be scored if you exit early.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmExitOpen(false)}
                className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-4 py-2 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
              >
                Keep Studying
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-xl bg-[#DC3E3E] px-4 py-2 text-sm font-bold text-white cursor-pointer"
              >
                Exit Quiz
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Out of Lives Dialog */}
      {outOfLivesOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-sm w-full rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 shadow-xl space-y-4 text-center">
            <div className="flex justify-center">
              <QuizzyMascot
                mood="oops"
                message="You used all 3 hearts! Want unlimited Practice Mode?"
                size="sm"
                bubblePosition="bottom"
              />
            </div>
            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setPracticeMode(true);
                  setOutOfLivesOpen(false);
                  if (currentIndex + 1 < questions.length) {
                    setCurrentIndex((prev) => prev + 1);
                    setSelectedOption(null);
                    setSubmitted(false);
                    setTimedOutThisQ(false);
                    setQuestionTimer(TIMER_SECONDS);
                    setQuestionStartSec(elapsedSec);
                  }
                }}
                className="w-full rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-3 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white cursor-pointer"
              >
                Enable Practice Mode &amp; Continue
              </button>
              <button
                type="button"
                onClick={() => {
                  setOutOfLivesOpen(false);
                  onComplete({ answers, bestStreak, timeTaken: elapsedSec });
                }}
                className="w-full rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-4 py-2.5 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
              >
                Finish &amp; View Results
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
