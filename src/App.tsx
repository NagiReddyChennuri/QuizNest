import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Moon, ShieldCheck, Sun, UserCheck } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FlashcardScreen } from './components/FlashcardScreen';
import { LandingPage } from './components/LandingPage';
import { LoadingScreen } from './components/LoadingScreen';
import { QuizScreen, type QuizSessionProgress } from './components/QuizScreen';
import { QuizNestBrand } from './components/QuizNestLogo';
import { QuizzyMascot } from './components/QuizzyMascot';
import { computeTopicAccuracy, ResultsScreen } from './components/ResultsScreen';
import { StudentDashboard } from './components/dashboard/StudentDashboard';
import { useAuth } from './hooks/useAuth';
import {
  deleteSavedQuiz,
  fetchUserAttempts,
  fetchUserQuizzes,
  saveGeneratedQuiz,
  saveQuizAttempt,
  updateDailyGoalTarget,
} from './services/firestoreService';
import type {
  AnswerRecord,
  AppScreen,
  DashboardTab,
  GeneratedQuiz,
  QuizConfig,
  SavedAttempt,
  SavedQuiz,
  UploadedAttachment,
} from './types/quiz';

const SESSION_STORAGE_KEY = 'quiznest_active_session_v1';

interface ActiveQuizState {
  quizId: string | null;
  quiz: GeneratedQuiz;
  sourceNotes: string;
  config: QuizConfig;
  progress: QuizSessionProgress | null;
  completedResult: {
    answers: AnswerRecord[];
    bestStreak: number;
    timeTaken: number;
  } | null;
  attemptSaved: boolean;
}

function getScreenFromPath(): AppScreen {
  if (typeof window === 'undefined') return 'landing';
  return window.location.pathname.startsWith('/dashboard') ? 'dashboard' : 'landing';
}

function QuizNestApp() {
  const auth = useAuth();

  const [screen, setScreen] = useState<AppScreen>(getScreenFromPath);
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('overview');
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('quiznest_theme') === 'dark';
  });

  // Generator state
  const [notesText, setNotesText] = useState('');
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([]);
  const [config, setConfig] = useState<QuizConfig>({
    questionCount: 5,
    difficulty: 'Medium',
    language: 'English',
    mode: 'Normal',
  });
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [loadingSubtitle, setLoadingSubtitle] = useState<string | undefined>(undefined);

  // Active quiz session state
  const [activeState, setActiveState] = useState<ActiveQuizState | null>(null);
  const [isSavingAttempt, setIsSavingAttempt] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [quizSessionKey, setQuizSessionKey] = useState(0);

  // Dashboard Firestore state
  const [quizzes, setQuizzes] = useState<SavedQuiz[]>([]);
  const [attempts, setAttempts] = useState<SavedAttempt[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const isGeneratingRef = useRef(false);

  // Apply dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('quiznest_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Navigate between landing and dashboard while keeping URL path in sync
  const navigateTo = useCallback(
    (target: 'landing' | 'dashboard', opts?: { tab?: DashboardTab; replace?: boolean }) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      if (opts?.tab) {
        setDashboardTab(opts.tab);
      }
      setScreen(target);

      if (typeof window !== 'undefined') {
        const targetPath = target === 'dashboard' ? '/dashboard' : '/';
        if (window.location.pathname !== targetPath) {
          if (opts?.replace) {
            window.history.replaceState({}, '', targetPath);
          } else {
            window.history.pushState({}, '', targetPath);
          }
        }
      }
    },
    []
  );

  // Handle browser back/forward buttons
  useEffect(() => {
    const onPopState = () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      setScreen(getScreenFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Restore active quiz session from sessionStorage if available
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        screen: AppScreen;
        activeState: ActiveQuizState;
      };
      if (parsed?.activeState?.quiz?.questions?.length) {
        setActiveState(parsed.activeState);
        if (
          parsed.screen === 'quiz' ||
          parsed.screen === 'results' ||
          parsed.screen === 'flashcards'
        ) {
          setScreen(parsed.screen);
        }
      }
    } catch {
      // ignore corrupted session storage
    }
  }, []);

  // Sync active quiz state to sessionStorage
  useEffect(() => {
    if (
      activeState &&
      (screen === 'quiz' || screen === 'results' || screen === 'flashcards')
    ) {
      try {
        window.sessionStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ screen, activeState })
        );
      } catch {
        // ignore quota errors
      }
    } else if (screen === 'landing' || screen === 'dashboard') {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, [screen, activeState]);

  // Load user's saved quizzes and attempts from Firestore
  const loadDashboardData = useCallback(async () => {
    if (!auth.authReady || !auth.user) {
      setQuizzes([]);
      setAttempts([]);
      setDataError(null);
      return;
    }

    setDataLoading(true);
    setDataError(null);
    try {
      const [fetchedQuizzes, fetchedAttempts] = await Promise.all([
        fetchUserQuizzes(auth.user.uid),
        fetchUserAttempts(auth.user.uid),
      ]);
      setQuizzes(fetchedQuizzes);
      setAttempts(fetchedAttempts);
    } catch (err) {
      let msg = err instanceof Error ? err.message : 'Failed to load dashboard data.';
      try {
        const parsed = JSON.parse(msg);
        if (parsed?.error) msg = parsed.error;
      } catch {
        // keep string
      }
      setDataError(msg);
    } finally {
      setDataLoading(false);
    }
  }, [auth.authReady, auth.user]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const buildCombinedSourceNotes = useCallback(
    (typed: string, files: UploadedAttachment[]): string => {
      const parts: string[] = [];
      if (typed.trim()) parts.push(typed.trim());
      for (const att of files) {
        if (att.extractedText?.trim()) {
          parts.push(`[From ${att.name}]\n${att.extractedText.trim()}`);
        }
      }
      return parts.join('\n\n').slice(0, 39500);
    },
    []
  );

  const runGeneration = useCallback(
    async (opts?: {
      weakTopics?: string[];
      previousQuestions?: string[];
      customNotes?: string;
      returnScreenOnAbort?: AppScreen;
    }) => {
      if (isGeneratingRef.current) return;
      isGeneratingRef.current = true;
      setGenerationError(null);
      setSaveError(null);

      const controller = new AbortController();
      abortRef.current = controller;

      const isWeakPractice = Boolean(opts?.weakTopics && opts.weakTopics.length > 0);
      const fallbackScreen: AppScreen =
        opts?.returnScreenOnAbort || (isWeakPractice ? 'results' : 'dashboard');

      setLoadingSubtitle(
        isWeakPractice
          ? `Focusing new questions on: ${opts?.weakTopics?.join(', ')}`
          : 'Grounding every question directly in your study material.'
      );
      setScreen('loading');

      try {
        const sourceText = opts?.customNotes !== undefined ? opts.customNotes : notesText;
        const response = await fetch('/api/generate-quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            notesText: sourceText,
            questionCount: config.questionCount,
            difficulty: config.difficulty,
            language: config.language,
            weakTopics: opts?.weakTopics,
            previousQuestions: opts?.previousQuestions,
            attachments: isWeakPractice
              ? []
              : attachments.map((att) => ({
                  name: att.name,
                  mimeType: att.mimeType,
                  kind: att.kind,
                  extractedText: att.extractedText,
                  base64Data: att.base64Data,
                })),
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          quiz?: GeneratedQuiz;
          error?: string;
        };

        if (!response.ok || !payload.quiz) {
          throw new Error(
            payload.error || 'Could not generate quiz from these notes. Please try again.'
          );
        }

        const storedNotes =
          opts?.customNotes !== undefined
            ? opts.customNotes
            : buildCombinedSourceNotes(notesText, attachments);

        let savedQuizId: string | null = null;
        if (auth.user) {
          try {
            savedQuizId = await saveGeneratedQuiz(auth.user, {
              title: payload.quiz.title,
              questions: payload.quiz.questions,
              sourceNotes: storedNotes || '[Uploaded visual study material]',
              difficulty: config.difficulty,
              language: config.language,
              mode: config.mode,
            });
            void loadDashboardData();
          } catch (saveErr) {
            console.warn('Quiz created, Firestore save deferred:', saveErr);
          }
        }

        setActiveState({
          quizId: savedQuizId,
          quiz: payload.quiz,
          sourceNotes: storedNotes,
          config,
          progress: null,
          completedResult: null,
          attemptSaved: false,
        });
        setQuizSessionKey((k) => k + 1);
        setScreen('quiz');
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          setScreen(fallbackScreen);
          return;
        }
        setGenerationError(
          err instanceof Error ? err.message : 'Network error while contacting Gemini.'
        );
        setScreen(fallbackScreen);
      } finally {
        isGeneratingRef.current = false;
        abortRef.current = null;
      }
    },
    [notesText, attachments, config, auth.user, buildCombinedSourceNotes, loadDashboardData]
  );

  const persistCompletedAttempt = useCallback(
    async (
      targetUser: NonNullable<typeof auth.user>,
      state: ActiveQuizState
    ): Promise<void> => {
      if (!state.completedResult || state.attemptSaved) return;
      setIsSavingAttempt(true);
      setSaveError(null);
      try {
        let quizId = state.quizId;
        if (!quizId) {
          quizId = await saveGeneratedQuiz(targetUser, {
            title: state.quiz.title,
            questions: state.quiz.questions,
            sourceNotes: state.sourceNotes || '[Uploaded visual study material]',
            difficulty: state.config.difficulty,
            language: state.config.language,
            mode: state.config.mode,
          });
        }

        const { answers, bestStreak, timeTaken } = state.completedResult;
        const total = Math.max(1, answers.length);
        const score = answers.filter((a) => a.isCorrect).length;
        const percentage = Math.round((score / total) * 100);
        const xpEarned = score * 20 + bestStreak * 10;
        const topicAccuracy = computeTopicAccuracy(state.quiz.questions, answers);
        const weakTopics = topicAccuracy.filter((t) => t.isWeak).map((t) => t.topic);

        await saveQuizAttempt(targetUser, {
          quizId,
          quizTitle: state.quiz.title,
          answers,
          score,
          total,
          percentage,
          xpEarned,
          topicAccuracy,
          weakTopics,
          timeTaken,
          bestStreak,
        });

        setActiveState((prev) =>
          prev
            ? {
                ...prev,
                quizId,
                attemptSaved: true,
              }
            : prev
        );
        await Promise.all([auth.refreshProfile(), loadDashboardData()]);
      } catch (err) {
        let msg = err instanceof Error ? err.message : 'Failed to save attempt.';
        try {
          const parsed = JSON.parse(msg);
          if (parsed?.error) msg = parsed.error;
        } catch {
          // keep
        }
        setSaveError(msg);
      } finally {
        setIsSavingAttempt(false);
      }
    },
    [auth, loadDashboardData]
  );

  const handleQuizComplete = useCallback(
    (result: { answers: AnswerRecord[]; bestStreak: number; timeTaken: number }) => {
      if (!activeState) return;
      const nextState: ActiveQuizState = {
        ...activeState,
        progress: null,
        completedResult: result,
        attemptSaved: false,
      };
      setActiveState(nextState);
      setScreen('results');

      if (auth.user) {
        void persistCompletedAttempt(auth.user, nextState);
      }
    },
    [activeState, auth.user, persistCompletedAttempt]
  );

  const handleSavePromptSignIn = async (mode: 'google' | 'guest') => {
    const signedUser =
      mode === 'google' ? await auth.signInWithGoogle() : await auth.signInAsGuest();
    if (signedUser && activeState?.completedResult) {
      await persistCompletedAttempt(signedUser, activeState);
    }
  };

  const handleRetakeQuiz = useCallback((saved: SavedQuiz) => {
    setSaveError(null);
    setActiveState({
      quizId: saved.id,
      quiz: {
        title: saved.title,
        questions: saved.questions,
      },
      sourceNotes: saved.sourceNotes,
      config: {
        questionCount: (saved.questionCount as 5 | 10 | 15) || 5,
        difficulty: saved.difficulty,
        language: saved.language,
        mode: saved.mode,
      },
      progress: null,
      completedResult: null,
      attemptSaved: false,
    });
    setQuizSessionKey((k) => k + 1);
    setScreen('quiz');
  }, []);

  const handleViewAttemptResults = useCallback(
    (attempt: SavedAttempt) => {
      const linkedQuiz = quizzes.find((q) => q.id === attempt.quizId);
      if (!linkedQuiz) return;

      setSaveError(null);
      setActiveState({
        quizId: linkedQuiz.id,
        quiz: {
          title: linkedQuiz.title,
          questions: linkedQuiz.questions,
        },
        sourceNotes: linkedQuiz.sourceNotes,
        config: {
          questionCount: (linkedQuiz.questionCount as 5 | 10 | 15) || 5,
          difficulty: linkedQuiz.difficulty,
          language: linkedQuiz.language,
          mode: linkedQuiz.mode,
        },
        progress: null,
        completedResult: {
          answers: attempt.answers,
          bestStreak: attempt.bestStreak,
          timeTaken: attempt.timeTaken,
        },
        attemptSaved: true,
      });
      setScreen('results');
    },
    [quizzes]
  );

  const handleRetakeAttemptQuiz = useCallback(
    (attempt: SavedAttempt) => {
      const linkedQuiz = quizzes.find((q) => q.id === attempt.quizId);
      if (linkedQuiz) {
        handleRetakeQuiz(linkedQuiz);
      }
    },
    [quizzes, handleRetakeQuiz]
  );

  const handlePracticeWeakTopicsFromDashboard = useCallback(
    (weakTopics: string[]) => {
      if (weakTopics.length === 0) return;

      const weakLower = new Set(weakTopics.map((t) => t.toLowerCase()));
      const validNoteQuizzes = quizzes.filter(
        (q) =>
          q.sourceNotes.trim().length >= 50 &&
          q.sourceNotes.trim() !== '[Uploaded visual study material]'
      );

      const topicMatchedQuiz =
        validNoteQuizzes.find((q) =>
          q.questions.some((question) => weakLower.has(question.topic.toLowerCase()))
        ) || validNoteQuizzes[0];

      if (!topicMatchedQuiz) {
        setGenerationError(
          'Paste or upload text study notes here to generate a targeted weak-topic quiz.'
        );
        setDashboardTab('generate');
        return;
      }

      void runGeneration({
        weakTopics,
        previousQuestions: topicMatchedQuiz.questions.map((q) => q.question),
        customNotes: topicMatchedQuiz.sourceNotes,
        returnScreenOnAbort: 'dashboard',
      });
    },
    [quizzes, runGeneration]
  );

  const handleDeleteQuiz = useCallback(
    async (quizId: string) => {
      if (!auth.user) return;
      await deleteSavedQuiz(auth.user.uid, quizId);
      setQuizzes((prev) => prev.filter((q) => q.id !== quizId));
    },
    [auth.user]
  );

  const handleUpdateDailyGoal = useCallback(
    async (target: number) => {
      if (!auth.user) return;
      await updateDailyGoalTarget(auth.user.uid, target);
      await auth.refreshProfile();
    },
    [auth]
  );

  const handleLogout = useCallback(async () => {
    await auth.logout();
    setActiveState(null);
    setQuizzes([]);
    setAttempts([]);
    navigateTo('landing');
  }, [auth, navigateTo]);

  const handleProgressChange = useCallback((progress: QuizSessionProgress) => {
    setActiveState((prev) => (prev ? { ...prev, progress } : prev));
  }, []);

  // 1. Public Landing Page
  if (screen === 'landing') {
    return (
      <>
        <LandingPage
          user={auth.user}
          profile={auth.profile}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenAuthModal={() => {
            auth.clearAuthError();
            setAuthModalOpen(true);
          }}
          onGoToDashboard={() => navigateTo('dashboard', { tab: 'overview' })}
        />

        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          user={auth.user}
          profile={auth.profile}
          authLoading={auth.authLoading}
          authError={auth.authError}
          onSignInGoogle={auth.signInWithGoogle}
          onSignInGuest={auth.signInAsGuest}
          onLogout={handleLogout}
          onSuccessRedirect={() => navigateTo('dashboard', { tab: 'overview' })}
        />
      </>
    );
  }

  // 2. Protected Student Dashboard (/dashboard)
  if (screen === 'dashboard') {
    if (!auth.authReady) {
      return (
        <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#121110] flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <QuizzyMascot
              mood="thinking"
              message="Loading your study dashboard..."
              size="md"
              bubblePosition="bottom"
            />
          </div>
        </div>
      );
    }

    if (!auth.user) {
      return (
        <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#121110] text-[#141414] dark:text-[#F5F2EC] flex flex-col">
          <header className="border-b border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917]">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigateTo('landing')}
                className="cursor-pointer"
              >
                <QuizNestBrand />
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setDarkMode((d) => !d)}
                  aria-label="Toggle theme"
                  className="w-10 h-10 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] flex items-center justify-center cursor-pointer"
                >
                  {darkMode ? (
                    <Sun className="w-4 h-4 text-[#F5B335]" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('landing')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] px-3.5 py-2 text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Landing Page</span>
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 sm:p-8 shadow-sm text-center space-y-6">
              <div className="flex justify-center">
                <QuizzyMascot
                  mood="happy"
                  message="Sign in or continue as a Guest to open your Student Dashboard!"
                  size="md"
                  bubblePosition="bottom"
                />
              </div>

              <div className="space-y-1">
                <h1 className="font-display text-2xl font-extrabold text-[#141414] dark:text-[#F5F2EC]">
                  Student Dashboard
                </h1>
                <p className="text-sm text-[#666159] dark:text-[#A8A298]">
                  Access your personalized analytics, saved quizzes, flashcards, and daily goals.
                </p>
              </div>

              {auth.authError && (
                <div className="rounded-xl border border-[#DC3E3E]/30 bg-[#FFE5E5] dark:bg-[#3A1717] px-4 py-3 text-sm text-[#B42318] dark:text-[#FCA5A5] text-left">
                  {auth.authError}
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={auth.authLoading}
                  onClick={() => void auth.signInWithGoogle()}
                  className="w-full rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-5 py-3.5 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all disabled:opacity-60 cursor-pointer"
                >
                  {auth.authLoading ? 'Signing in...' : 'Continue with Google'}
                </button>

                <button
                  type="button"
                  disabled={auth.authLoading}
                  onClick={() => void auth.signInAsGuest()}
                  className="w-full rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-5 py-3 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#F3EDE2] dark:hover:bg-[#24211E] transition-all disabled:opacity-60 cursor-pointer"
                >
                  Continue as Guest
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-xs text-[#666159] dark:text-[#A8A298]">
                <ShieldCheck className="w-4 h-4 text-[#C9860D] dark:text-[#F5B335]" />
                <span>Private user-scoped data in Cloud Firestore</span>
              </div>
            </div>
          </main>
        </div>
      );
    }

    return (
      <StudentDashboard
        user={auth.user}
        profile={auth.profile}
        activeTab={dashboardTab}
        onChangeTab={setDashboardTab}
        onGoToLanding={() => navigateTo('landing')}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onSignInGoogle={auth.signInWithGoogle}
        onLogout={handleLogout}
        onUpdateDailyGoal={handleUpdateDailyGoal}
        quizzes={quizzes}
        attempts={attempts}
        dataLoading={dataLoading}
        dataError={dataError}
        onRefreshData={() => void loadDashboardData()}
        onDeleteQuiz={handleDeleteQuiz}
        notesText={notesText}
        onChangeNotesText={setNotesText}
        attachments={attachments}
        onAddAttachment={(att) => setAttachments((prev) => [...prev, att])}
        onRemoveAttachment={(id) =>
          setAttachments((prev) => {
            const target = prev.find((p) => p.id === id);
            if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
            return prev.filter((p) => p.id !== id);
          })
        }
        config={config}
        onChangeConfig={setConfig}
        onGenerateQuiz={() => void runGeneration({ returnScreenOnAbort: 'dashboard' })}
        generationError={generationError}
        onDismissError={() => setGenerationError(null)}
        onRetakeQuiz={handleRetakeQuiz}
        onViewAttemptResults={handleViewAttemptResults}
        onRetakeAttemptQuiz={handleRetakeAttemptQuiz}
        onPracticeWeakTopics={handlePracticeWeakTopicsFromDashboard}
      />
    );
  }

  // 3. Active Study Session Views (Loading / Quiz / Results / Flashcards)
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F3EC] dark:bg-[#121110] text-[#141414] dark:text-[#F5F2EC] transition-colors">
      <header className="sticky top-0 z-30 border-b border-[#E5DFD3] dark:border-[#2F2B26] bg-[#F6F3EC]/95 dark:bg-[#121110]/95 backdrop-blur-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveState(null);
                navigateTo(auth.user ? 'dashboard' : 'landing');
              }}
              className="hover:opacity-90 transition-opacity shrink-0 cursor-pointer"
            >
              <QuizNestBrand />
            </button>

            {auth.user && screen !== 'loading' && (
              <button
                type="button"
                onClick={() => {
                  setActiveState(null);
                  navigateTo('dashboard', { tab: 'overview' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-3 py-1.5 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-10 h-10 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center text-[#141414] dark:text-[#F5F2EC] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B335]" /> : <Moon className="w-4 h-4" />}
            </button>

            {auth.user && (
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] px-3 py-2 text-xs font-bold text-[#141414] dark:text-[#F5F2EC]">
                <UserCheck className="w-3.5 h-3.5 text-[#C9860D] dark:text-[#F5B335]" />
                <span className="truncate max-w-[120px]">
                  {auth.user.isAnonymous
                    ? 'Guest'
                    : auth.profile?.displayName?.split(' ')[0] || 'Student'}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex-1">
        {screen === 'loading' && (
          <LoadingScreen
            subtitle={loadingSubtitle}
            onCancel={() => {
              if (abortRef.current) abortRef.current.abort();
            }}
          />
        )}

        {screen === 'quiz' && activeState && (
          <QuizScreen
            key={quizSessionKey}
            title={activeState.quiz.title}
            questions={activeState.quiz.questions}
            mode={activeState.config.mode}
            initialProgress={activeState.progress}
            onProgressChange={handleProgressChange}
            onComplete={handleQuizComplete}
            onExit={() => {
              setActiveState(null);
              navigateTo(auth.user ? 'dashboard' : 'landing');
            }}
          />
        )}

        {screen === 'results' && activeState?.completedResult && (
          <ResultsScreen
            title={activeState.quiz.title}
            questions={activeState.quiz.questions}
            answers={activeState.completedResult.answers}
            bestStreak={activeState.completedResult.bestStreak}
            timeTaken={activeState.completedResult.timeTaken}
            hasSourceNotes={Boolean(
              activeState.sourceNotes &&
                activeState.sourceNotes.trim().length >= 50 &&
                activeState.sourceNotes.trim() !== '[Uploaded visual study material]'
            )}
            user={auth.user}
            isSavingAttempt={isSavingAttempt}
            attemptSaved={activeState.attemptSaved}
            saveError={saveError}
            onPracticeWeakTopics={(weakTopics) => {
              const prevQs = activeState.quiz.questions.map((q) => q.question);
              void runGeneration({
                weakTopics,
                previousQuestions: prevQs,
                customNotes: activeState.sourceNotes,
                returnScreenOnAbort: 'results',
              });
            }}
            onRetrySameQuiz={() => {
              setActiveState((prev) =>
                prev
                  ? {
                      ...prev,
                      progress: null,
                      completedResult: null,
                      attemptSaved: false,
                    }
                  : prev
              );
              setQuizSessionKey((k) => k + 1);
              setScreen('quiz');
            }}
            onOpenFlashcards={() => setScreen('flashcards')}
            onNewNotes={() => {
              setActiveState(null);
              navigateTo(auth.user ? 'dashboard' : 'landing', { tab: 'generate' });
            }}
            onBackToDashboard={
              auth.user
                ? () => {
                    setActiveState(null);
                    navigateTo('dashboard', { tab: 'overview' });
                  }
                : undefined
            }
            onSavePromptSignIn={(mode) => void handleSavePromptSignIn(mode)}
            onRetrySaveAttempt={() => {
              if (auth.user && activeState) {
                void persistCompletedAttempt(auth.user, activeState);
              }
            }}
          />
        )}

        {screen === 'flashcards' && activeState && (
          <FlashcardScreen
            title={activeState.quiz.title}
            questions={activeState.quiz.questions}
            onBackToResults={() => setScreen('results')}
          />
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QuizNestApp />
    </ErrorBoundary>
  );
}
