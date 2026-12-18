import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Clock,
  FileUp,
  Layers,
  Menu,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../types/quiz';
import { QuizNestBrand, QuizNestLogoMark } from './QuizNestLogo';
import { DinoIllustration, QuizzyMascot } from './QuizzyMascot';

interface LandingPageProps {
  user: User | null;
  profile: UserProfile | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenAuthModal: () => void;
  onGoToDashboard: () => void;
}

const PREVIEW_QUESTION = {
  topic: 'Cell Biology',
  question: 'Which organelle houses thylakoid membranes where light-dependent reactions take place?',
  options: ['Mitochondria', 'Chloroplast', 'Ribosome', 'Golgi Apparatus'],
  correctIndex: 1,
  explanation: 'Chloroplasts contain stacked thylakoid discs embedded with chlorophyll pigments.',
};

const HIGHLIGHTS = [
  { icon: Sparkles, label: 'AI-powered quiz generation' },
  { icon: Target, label: 'Personalized learning' },
  { icon: Brain, label: 'Instant explanations' },
  { icon: TrendingUp, label: 'Progress tracking' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Add Your Notes',
    description:
      'Paste lecture notes or upload .txt, PDF documents, and textbook photos directly into the workspace.',
    icon: FileUp,
    accent: '#4A6B82',
  },
  {
    step: '02',
    title: 'Generate Your Quiz',
    description:
      'Gemini transforms your material into grounded, schema-validated multiple-choice questions in seconds.',
    icon: Zap,
    accent: '#C9860D',
  },
  {
    step: '03',
    title: 'Learn and Improve',
    description:
      'Get instant explanations for right and wrong options, track topic accuracy, and drill weak areas.',
    icon: TrendingUp,
    accent: '#29B373',
  },
];

const FEATURES = [
  {
    title: 'AI Quiz Generation',
    description: 'Create grounded multiple-choice questions directly from your study notes, PDFs, or images.',
    icon: Sparkles,
    color: '#C9860D',
  },
  {
    title: 'Smart Explanations',
    description: 'Understand both why the right answer works and why each distractor option is incorrect.',
    icon: Brain,
    color: '#4A6B82',
  },
  {
    title: 'Weak Topic Detection',
    description: 'Spot low-accuracy topics automatically and launch targeted follow-up quizzes in one click.',
    icon: Target,
    color: '#DC3E3E',
  },
  {
    title: 'Flashcards',
    description: 'Revise generated quiz questions with smooth 3D flip cards and spaced self-marking controls.',
    icon: Layers,
    color: '#C9860D',
  },
  {
    title: 'Learning Analytics',
    description: 'Track completed attempts, weighted accuracy, streaks, and 12-week study activity.',
    icon: BarChart3,
    color: '#4A6B82',
  },
  {
    title: 'Timed Challenges',
    description: 'Switch between relaxed Practice Mode and 30-second exam-style countdown pressure.',
    icon: Clock,
    color: '#29B373',
  },
];

let hasPlayedLandingIntro = false;

const StepIllustration: React.FC<{ step: string; accent: string }> = ({ step, accent }) => {
  if (step === '01') {
    return (
      <svg viewBox="0 0 220 110" className="w-full h-28" aria-hidden="true">
        <rect
          x="20"
          y="16"
          width="120"
          height="78"
          rx="12"
          fill="currentColor"
          className="text-[#F6F3EC] dark:text-[#141311]"
          stroke="var(--qn-border, #E5DFD3)"
          strokeWidth="2"
        />
        <rect x="34" y="30" width="76" height="8" rx="4" fill={accent} opacity="0.85" />
        <rect x="34" y="46" width="92" height="6" rx="3" fill="#CEC6B8" />
        <rect x="34" y="58" width="68" height="6" rx="3" fill="#CEC6B8" />
        <rect x="34" y="70" width="84" height="6" rx="3" fill="#CEC6B8" />
        <rect
          x="148"
          y="28"
          width="52"
          height="58"
          rx="10"
          fill={accent}
          opacity="0.12"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <path
          d="M174 48 L174 66 M166 56 L174 48 L182 56"
          fill="none"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (step === '02') {
    return (
      <svg viewBox="0 0 220 110" className="w-full h-28" aria-hidden="true">
        <rect
          x="22"
          y="16"
          width="176"
          height="78"
          rx="12"
          fill="currentColor"
          className="text-[#F6F3EC] dark:text-[#141311]"
          stroke="var(--qn-border, #E5DFD3)"
          strokeWidth="2"
        />
        <circle cx="48" cy="38" r="10" fill={accent} opacity="0.2" />
        <path
          d="M44 38 L47 41 L53 34"
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="68" y="34" width="110" height="8" rx="4" fill={accent} />
        <rect x="38" y="56" width="66" height="10" rx="5" fill="#CEC6B8" />
        <rect x="114" y="56" width="66" height="10" rx="5" fill="#F5B335" opacity="0.7" />
        <rect x="38" y="73" width="66" height="10" rx="5" fill="#CEC6B8" />
        <rect x="114" y="73" width="66" height="10" rx="5" fill="#CEC6B8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 110" className="w-full h-28" aria-hidden="true">
      <rect
        x="22"
        y="16"
        width="176"
        height="78"
        rx="12"
        fill="currentColor"
        className="text-[#F6F3EC] dark:text-[#141311]"
        stroke="var(--qn-border, #E5DFD3)"
        strokeWidth="2"
      />
      <rect x="44" y="64" width="20" height="20" rx="4" fill="#4A6B82" opacity="0.55" />
      <rect x="74" y="50" width="20" height="34" rx="4" fill="#4A6B82" opacity="0.85" />
      <rect x="104" y="42" width="20" height="42" rx="4" fill="#29B373" />
      <rect x="134" y="28" width="20" height="56" rx="4" fill="#F5B335" />
      <path
        d="M44 52 L84 40 L114 32 L146 20"
        fill="none"
        stroke="#141414"
        className="dark:stroke-[#F5F2EC]"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="146" cy="20" r="4.5" fill="#29B373" />
    </svg>
  );
};

export const LandingPage: React.FC<LandingPageProps> = ({
  user,
  profile,
  darkMode,
  onToggleDarkMode,
  onOpenAuthModal,
  onGoToDashboard,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewChoice, setPreviewChoice] = useState<number | null>(1);
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (hasPlayedLandingIntro || typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedLandingIntro = true;
      return false;
    }
    return true;
  });
  const heroRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!showIntro) return;
    const timer = window.setTimeout(() => {
      hasPlayedLandingIntro = true;
      setShowIntro(false);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [showIntro]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const previewParallaxY = useTransform(scrollYProgress, [0, 1], [0, 36]);

  const previewIsCorrect = previewChoice === PREVIEW_QUESTION.correctIndex;
  const previewXp = previewIsCorrect ? 20 : 0;

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePrimaryStart = () => {
    if (user) {
      onGoToDashboard();
    } else {
      onOpenAuthModal();
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#121110] text-[#141414] dark:text-[#F5F2EC] overflow-x-hidden">
      {/* 2-Second Logo & Brand Intro Transition */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            key="landing-intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F6F3EC] dark:bg-[#121110] px-6"
            aria-label="QuizNest loading transition"
          >
            <div className="flex flex-col items-center gap-5 text-center">
              <motion.div
                initial={{ scale: 0.55, opacity: 0, rotate: -6 }}
                animate={{ scale: [0.55, 1.06, 1], opacity: 1, rotate: 0 }}
                transition={{ duration: 0.65, ease: 'easeOut' }}
              >
                <QuizNestLogoMark className="w-24 h-24 rounded-3xl" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.45, ease: 'easeOut' }}
                className="space-y-1.5"
              >
                <p className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#141414] dark:text-[#F5F2EC]">
                  QuizNest<span className="text-[#F5B335]">.</span>
                </p>
                <p className="text-sm font-semibold text-[#666159] dark:text-[#A8A298]">
                  Turn your notes into knowledge.
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* A. Sticky Responsive Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E5DFD3] dark:border-[#2F2B26] bg-[#F6F3EC]/92 dark:bg-[#121110]/92 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Left: Logo + Brand Name */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center shrink-0"
          >
            <QuizNestBrand />
          </a>

          {/* Center: Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#666159] dark:text-[#A8A298]">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#141414] dark:hover:text-[#F5F2EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#141414] dark:hover:text-[#F5F2EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('why-quiznest')}
              className="hover:text-[#141414] dark:hover:text-[#F5F2EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Why QuizNest
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#141414] dark:hover:text-[#F5F2EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
          </nav>

          {/* Right: Dark Toggle + Auth + Get Started */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B335]" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onOpenAuthModal}
              className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-2 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors whitespace-nowrap cursor-pointer"
            >
              {user
                ? user.isAnonymous
                  ? 'Guest'
                  : profile?.displayName?.split(' ')[0] || 'Account'
                : 'Sign In'}
            </button>

            {!user && (
              <button
                type="button"
                onClick={handlePrimaryStart}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-2 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white shadow-xs transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B335]" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="w-10 h-10 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-4 py-4 space-y-3 overflow-hidden"
            >
              <div className="flex flex-col gap-2 text-sm font-semibold">
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="text-left py-2 text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
                >
                  Features
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="text-left py-2 text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('why-quiznest')}
                  className="text-left py-2 text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
                >
                  Why QuizNest
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="text-left py-2 text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
                >
                  About
                </button>
              </div>
              <div className="pt-2 border-t border-[#E5DFD3] dark:border-[#2F2B26] flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuthModal();
                  }}
                  className="w-full rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] py-2.5 text-sm font-bold cursor-pointer"
                >
                  {user ? 'Account' : 'Sign In'}
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      handlePrimaryStart();
                    }}
                    className="w-full rounded-xl bg-[#141414] dark:bg-[#F5F2EC] py-2.5 text-sm font-bold text-white dark:text-[#141414] cursor-pointer"
                  >
                    Get Started
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* B. Hero Section */}
      <section ref={heroRef} className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:pt-14 sm:pb-20">
        {/* Subtle Editorial Decorative Floating Shapes */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -10, 0], rotate: [0, 6, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute top-12 right-12 w-10 h-10 rounded-xl bg-[#F5B335]/30 border border-[#F5B335]/60 pointer-events-none"
        />
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, 12, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden lg:block absolute bottom-10 left-1/2 w-7 h-7 rounded-full bg-[#29B373]/25 border border-[#29B373]/40 pointer-events-none"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.35 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-3.5 py-1.5 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] shadow-xs"
            >
              <span className="w-2 h-2 rounded-full bg-[#F5B335]" aria-hidden="true" />
              <span>AI-Powered Learning Assistant</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.4 }}
              className="space-y-3"
            >
              <p className="text-sm font-bold text-[#C9860D] dark:text-[#F5B335]">
                Turn your notes into knowledge.
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.06] tracking-tight text-[#141414] dark:text-[#F5F2EC] [text-wrap:balance]">
                Your Notes.
                <br />
                <span className="relative inline-block italic font-extrabold">
                  <span
                    aria-hidden="true"
                    className="absolute -inset-x-1.5 bottom-1 top-3 bg-[#F5B335]/45 dark:bg-[#F5B335]/30 -rotate-1 rounded-sm"
                  />
                  <span className="relative">Your Quiz.</span>
                </span>
                <br />
                Your Success.
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="text-base sm:text-lg text-[#666159] dark:text-[#A8A298] leading-relaxed max-w-xl"
            >
              Your notes have more potential. Transform them into AI-powered quizzes, discover
              your weak topics, and learn smarter with QuizNest.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.4 }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <button
                type="button"
                onClick={handlePrimaryStart}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] dark:bg-[#F5F2EC] px-7 py-3.5 text-base font-bold text-white dark:text-[#141414] shadow-sm hover:-translate-y-[1px] hover:bg-[#2A2927] dark:hover:bg-white active:translate-y-0 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>{user ? 'Open Dashboard' : 'Start Learning Free'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-6 py-3.5 text-base font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-all cursor-pointer whitespace-nowrap"
              >
                Explore Features
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.36, duration: 0.4 }}
              className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#666159] dark:text-[#A8A298]"
            >
              <span>Powered by Gemini AI</span>
              <span aria-hidden="true">·</span>
              <span>Built for smarter learning</span>
            </motion.div>
          </motion.div>

          {/* Right Interactive Animated Editorial Preview + Dinosaur */}
          <motion.div
            style={{ y: previewParallaxY }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.5 }}
            className="lg:col-span-6 relative"
          >
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
              className="rounded-3xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-4 sm:p-5 shadow-lg space-y-4"
            >
              {/* Warm Beige Editorial Banner featuring the Reading Dinosaur + Mini Mastery Cards */}
              <div className="relative rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-gradient-to-br from-[#F3ECE0] via-[#FAF7F2] to-[#EDE2D0] dark:from-[#26221D] dark:via-[#1F1C18] dark:to-[#29231B] p-4 sm:p-5 overflow-hidden">
                <div className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-7 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#666159] dark:text-[#A8A298]">
                        Refresher Deck
                      </span>
                      <span className="rounded-lg bg-[#141414] dark:bg-[#F5F2EC] px-2.5 py-0.5 text-[11px] font-extrabold text-white dark:text-[#141414] font-mono-nums">
                        +{previewXp} XP
                      </span>
                    </div>

                    <p className="font-display text-lg font-extrabold text-[#141414] dark:text-[#F5F2EC] leading-snug">
                      Choose Your{' '}
                      <span className="relative inline-block italic">
                        <span
                          aria-hidden="true"
                          className="absolute -inset-x-1 bottom-0.5 top-2 bg-[#F5B335]/50 rounded-xs"
                        />
                        <span className="relative">Refreshers</span>
                      </span>
                    </p>

                    {/* Mini Subject Mastery Strips (Editorial Emerald Progress) */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white/95 dark:bg-[#1B1917] p-2.5 space-y-1.5 shadow-2xs">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#141414] dark:text-[#F5F2EC]">
                          <span className="truncate">Biology</span>
                          <span className="font-mono-nums text-[#147A4B] dark:text-[#6EE7B7]">
                            88%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#EBE5D9] dark:bg-[#2F2B26] overflow-hidden">
                          <div className="h-full w-[88%] rounded-full bg-[#29B373]" />
                        </div>
                      </div>

                      <div className="rounded-xl border border-dashed border-[#D6CFC2] dark:border-[#3A352E] bg-white/70 dark:bg-[#1B1917]/70 p-2.5 flex items-center justify-center gap-1 text-[11px] font-bold text-[#666159] dark:text-[#A8A298]">
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Notes</span>
                      </div>
                    </div>
                  </div>

                  {/* Animated Study Dinosaur Illustration on Landing Hero */}
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="col-span-5 flex items-center justify-center text-[#141414] dark:text-[#F5F2EC]"
                  >
                    <DinoIllustration
                      mood={
                        previewChoice === null
                          ? 'happy'
                          : previewIsCorrect
                            ? 'cheering'
                            : 'oops'
                      }
                      className="w-32 h-28 sm:w-36 sm:h-32"
                    />
                  </motion.div>
                </div>
              </div>

              {/* Interactive Sample Question */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#666159] dark:text-[#A8A298]">
                  <span>Interactive Preview · {PREVIEW_QUESTION.topic}</span>
                  <span className="font-mono-nums">3 / 5</span>
                </div>

                <h2 className="font-display text-base sm:text-lg font-bold text-[#141414] dark:text-[#F5F2EC] leading-snug">
                  {PREVIEW_QUESTION.question}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PREVIEW_QUESTION.options.map((opt, idx) => {
                    const selected = previewChoice === idx;
                    const correct = idx === PREVIEW_QUESTION.correctIndex;
                    let cls =
                      'border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] text-[#141414] dark:text-[#F5F2EC] hover:border-[#141414] dark:hover:border-[#F5B335]';
                    if (selected && correct) {
                      cls =
                        'border-[#29B373] bg-[#E4F7EE] dark:bg-[#143325] text-[#147A4B] dark:text-[#6EE7B7]';
                    } else if (selected && !correct) {
                      cls =
                        'border-[#DC3E3E] bg-[#FFE5E5] dark:bg-[#3A1717] text-[#B42318] dark:text-[#FCA5A5]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setPreviewChoice(idx)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${cls}`}
                      >
                        <span className="truncate">{opt}</span>
                        {selected && correct && (
                          <CheckCircle2 className="w-4 h-4 text-[#29B373] shrink-0" />
                        )}
                        {selected && !correct && (
                          <XCircle className="w-4 h-4 text-[#DC3E3E] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Animated Explanation Feedback Bar */}
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                  previewChoice === null
                    ? 'border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] text-[#666159] dark:text-[#A8A298]'
                    : previewIsCorrect
                      ? 'border-[#29B373]/40 bg-[#E4F7EE]/75 dark:bg-[#143325] text-[#147A4B] dark:text-[#6EE7B7]'
                      : 'border-[#DC3E3E]/40 bg-[#FFE5E5]/80 dark:bg-[#3A1717] text-[#B42318] dark:text-[#FCA5A5]'
                }`}
              >
                {previewChoice === null
                  ? 'Tap an option above to preview instant feedback.'
                  : previewIsCorrect
                    ? `Correct! ${PREVIEW_QUESTION.explanation}`
                    : 'Not quite — try Chloroplast, where chlorophyll thylakoids live.'}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* C. Horizontal Highlights Strip */}
      <section className="border-y border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-[#141414] dark:text-[#F5F2EC]">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* D. How It Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-extrabold tracking-wider uppercase text-[#C9860D] dark:text-[#F5B335]">
            How It Works
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141414] dark:text-[#F5F2EC] [text-wrap:balance]">
            From messy study notes to active recall in three steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.08, duration: 0.35 }}
                whileHover={{ y: -4 }}
                className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 space-y-4 shadow-xs"
              >
                <StepIllustration step={item.step} accent={item.accent} />

                <div className="flex items-center justify-between">
                  <span
                    className="font-display text-sm font-extrabold font-mono-nums"
                    style={{ color: item.accent }}
                  >
                    Step {item.step}
                  </span>
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${item.accent}1A`, color: item.accent }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#666159] dark:text-[#A8A298] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* E. Features Grid */}
      <section
        id="features"
        className="border-y border-[#E5DFD3] dark:border-[#2F2B26] bg-[#EFE9DD]/60 dark:bg-[#171513]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-extrabold tracking-wider uppercase text-[#C9860D] dark:text-[#F5B335]">
              Built For Real Study Sessions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141414] dark:text-[#F5F2EC] [text-wrap:balance]">
              Every tool you need to test what you actually know
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 space-y-3.5 shadow-xs"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${feat.color}18`, color: feat.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#141414] dark:text-[#F5F2EC]">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-[#666159] dark:text-[#A8A298] leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. Dinosaur Study Buddy Spotlight Section */}
      <section id="why-quiznest" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="rounded-3xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-gradient-to-br from-[#F3ECE0] via-white to-[#EDE2D0] dark:from-[#211E1A] dark:via-[#1B1917] dark:to-[#24201A] p-8 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-extrabold tracking-wider uppercase text-[#29B373]">
              Why QuizNest
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#141414] dark:text-[#F5F2EC] [text-wrap:balance]">
              Meet Quizzy, Your Study Dinosaur Buddy!
            </h2>
            <p className="text-base text-[#666159] dark:text-[#A8A298] leading-relaxed">
              Learning sticks when it feels clear and rewarding. Your study dinosaur sits right
              beside your notes, celebrates streaks, highlights weak areas, and turns review into a
              focused daily habit.
            </p>
            <p className="text-xs font-semibold text-[#C9860D] dark:text-[#F5B335]">
              Hover over Quizzy the dino to say hello!
            </p>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <QuizzyMascot
              mood="happy"
              interactiveHover
              message="Learning is better when it's fun. Ready to challenge yourself?"
              size="lg"
              bubblePosition="bottom"
            />
          </div>
        </div>
      </section>

      {/* G. Final CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="rounded-3xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#141414] dark:bg-[#1B1917] p-8 sm:p-12 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white [text-wrap:balance]">
            Stop Just Reading.{' '}
            <span className="text-[#F5B335] italic">Start Knowing.</span>
          </h2>
          <p className="text-base text-[#D3CCC0] max-w-xl mx-auto">
            Turn your study material into an active learning experience.
          </p>
          <div>
            <button
              type="button"
              onClick={handlePrimaryStart}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5B335] px-8 py-4 text-base font-extrabold text-[#141414] shadow-sm hover:brightness-105 active:translate-y-[1px] transition-all cursor-pointer"
            >
              <span>Create My First Quiz</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* H. Footer */}
      <footer
        id="about"
        className="border-t border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#141311]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="space-y-2 max-w-md">
              <QuizNestBrand textSizeClass="text-xl" />
              <p className="text-sm text-[#666159] dark:text-[#A8A298] leading-relaxed">
                QuizNest converts study notes, PDFs, and textbook photos into interactive
                self-assessment quizzes with instant explanations, flashcards, and real progress
                analytics.
              </p>
            </div>

            <div className="flex flex-wrap gap-6 text-sm font-semibold text-[#666159] dark:text-[#A8A298]">
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('why-quiznest')}
                className="hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
              >
                Why QuizNest
              </button>
              <button
                type="button"
                onClick={handlePrimaryStart}
                className="text-[#C9860D] dark:text-[#F5B335] hover:underline cursor-pointer"
              >
                {user ? 'Dashboard' : 'Get Started'}
              </button>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E5DFD3] dark:border-[#2F2B26] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#666159] dark:text-[#A8A298]">
            <span>Built with Google AI Studio, Gemini API and Firebase.</span>
            <span>QuizNest · Smart Study Companion</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
