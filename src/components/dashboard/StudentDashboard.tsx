import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  History,
  Home,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  PlusCircle,
  Settings,
  Sun,
  UserRound,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type {
  DashboardTab,
  QuizConfig,
  SavedAttempt,
  SavedQuiz,
  UploadedAttachment,
  UserProfile,
} from '../../types/quiz';
import { computeDashboardAnalytics } from '../../utils/analytics';
import { HomeNotesScreen } from '../HomeNotesScreen';
import { QuizNestBrand, QuizNestLogoMark } from '../QuizNestLogo';
import { DashboardFlashcardsView } from './DashboardFlashcardsView';
import { DashboardHistoryView } from './DashboardHistoryView';
import { DashboardOverview } from './DashboardOverview';
import { DashboardSettingsView } from './DashboardSettingsView';
import { RightActivityPanel } from './RightActivityPanel';

interface StudentDashboardProps {
  user: User;
  profile: UserProfile | null;
  activeTab: DashboardTab;
  onChangeTab: (tab: DashboardTab) => void;
  onGoToLanding: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSignInGoogle: () => Promise<User | null>;
  onLogout: () => Promise<void>;
  onUpdateDailyGoal: (target: number) => Promise<void>;
  // Firestore data
  quizzes: SavedQuiz[];
  attempts: SavedAttempt[];
  dataLoading: boolean;
  dataError: string | null;
  onRefreshData: () => void;
  onDeleteQuiz: (quizId: string) => Promise<void>;
  // Generator props
  notesText: string;
  onChangeNotesText: (val: string) => void;
  attachments: UploadedAttachment[];
  onAddAttachment: (att: UploadedAttachment) => void;
  onRemoveAttachment: (id: string) => void;
  config: QuizConfig;
  onChangeConfig: (next: QuizConfig) => void;
  onGenerateQuiz: () => void;
  generationError: string | null;
  onDismissError: () => void;
  // Actions
  onRetakeQuiz: (quiz: SavedQuiz) => void;
  onViewAttemptResults: (attempt: SavedAttempt) => void;
  onRetakeAttemptQuiz: (attempt: SavedAttempt) => void;
  onPracticeWeakTopics: (weakTopics: string[]) => void;
}

const NAV_ITEMS: Array<{ id: DashboardTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'generate', label: 'Generate Quiz', icon: PlusCircle },
  { id: 'quizzes', label: 'My Quizzes', icon: BookOpen },
  { id: 'history', label: 'History', icon: History },
  { id: 'flashcards', label: 'Flashcards', icon: Layers },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  profile,
  activeTab,
  onChangeTab,
  onGoToLanding,
  darkMode,
  onToggleDarkMode,
  onSignInGoogle,
  onLogout,
  onUpdateDailyGoal,
  quizzes,
  attempts,
  dataLoading,
  dataError,
  onRefreshData,
  onDeleteQuiz,
  notesText,
  onChangeNotesText,
  attachments,
  onAddAttachment,
  onRemoveAttachment,
  config,
  onChangeConfig,
  onGenerateQuiz,
  generationError,
  onDismissError,
  onRetakeQuiz,
  onViewAttemptResults,
  onRetakeAttemptQuiz,
  onPracticeWeakTopics,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const analytics = useMemo(
    () => computeDashboardAnalytics(attempts, quizzes),
    [attempts, quizzes]
  );

  const displayName =
    profile?.displayName || (user.isAnonymous ? 'Guest Learner' : user.displayName || 'Student');
  const dailyGoalTarget = profile?.dailyGoalTarget ?? 2;

  return (
    <div className="min-h-screen bg-[#F6F3EC] dark:bg-[#121110] text-[#141414] dark:text-[#F5F2EC] flex">
      {/* Desktop Collapsible Left Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 76 : 256 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col shrink-0 border-r border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] sticky top-0 h-screen z-30 overflow-hidden"
      >
        {/* Sidebar Top Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#E5DFD3] dark:border-[#2F2B26]">
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="mx-auto cursor-pointer"
            >
              <QuizNestLogoMark className="w-9 h-9 rounded-xl" />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onGoToLanding}
                className="cursor-pointer"
              >
                <QuizNestBrand textSizeClass="text-xl" markClassName="w-8 h-8 rounded-lg" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                aria-label="Collapse sidebar"
                className="w-8 h-8 rounded-lg border border-[#E5DFD3] dark:border-[#2F2B26] flex items-center justify-center text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="px-3 pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="w-9 h-8 rounded-lg border border-[#E5DFD3] dark:border-[#2F2B26] flex items-center justify-center text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141414] text-white dark:bg-[#F5F2EC] dark:text-[#141414]'
                    : 'text-[#666159] dark:text-[#A8A298] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] hover:text-[#141414] dark:hover:text-[#F5F2EC]'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${active ? 'text-[#F5B335] dark:text-[#C9860D]' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[#E5DFD3] dark:border-[#2F2B26]">
            <button
              type="button"
              onClick={onGoToLanding}
              title={sidebarCollapsed ? 'Back to Home' : undefined}
              className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#666159] dark:text-[#A8A298] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] transition-colors cursor-pointer ${
                sidebarCollapsed ? 'justify-center' : ''
              }`}
            >
              <Home className="w-5 h-5 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">Public Landing</span>}
            </button>
          </div>
        </nav>

        {/* Bottom Profile & Actions */}
        <div className="p-3 border-t border-[#E5DFD3] dark:border-[#2F2B26] space-y-2">
          <div
            className={`flex items-center gap-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#141311] p-2.5 border border-[#E5DFD3] dark:border-[#2F2B26] ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center shrink-0">
              <UserRound className="w-4 h-4" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#141414] dark:text-[#F5F2EC] truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-[#666159] dark:text-[#A8A298] truncate">
                  {user.isAnonymous ? 'Guest Session' : 'Google Account'}
                </p>
              </div>
            )}
          </div>

          <div className={`flex items-center gap-2 ${sidebarCollapsed ? 'flex-col' : ''}`}>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="Toggle theme"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] py-2 px-2.5 text-xs font-bold text-[#666159] dark:text-[#A8A298] hover:text-[#141414] dark:hover:text-[#F5F2EC] cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B335]" /> : <Moon className="w-4 h-4" />}
              {!sidebarCollapsed && <span>{darkMode ? 'Light' : 'Dark'}</span>}
            </button>

            <button
              type="button"
              onClick={() => void onLogout()}
              aria-label="Sign out"
              title="Sign Out"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] py-2 px-2.5 text-xs font-bold text-[#DC3E3E] dark:text-[#FCA5A5] hover:bg-[#FFE5E5]/60 dark:hover:bg-[#3A1717]/60 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Column Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-[#E5DFD3] dark:border-[#2F2B26] bg-[#F6F3EC]/95 dark:bg-[#121110]/95 backdrop-blur-sm flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open dashboard menu"
              className="w-9 h-9 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onGoToLanding}
              className="cursor-pointer"
            >
              <QuizNestBrand textSizeClass="text-xl" markClassName="w-7 h-7 rounded-lg" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] flex items-center justify-center cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B335]" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('generate')}
              className="rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-3 py-1.5 text-xs font-bold text-white dark:text-[#141414] cursor-pointer"
            >
              + Quiz
            </button>
          </div>
        </header>

        {/* Mobile Slide-Out Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 lg:hidden bg-black/50 flex"
              onClick={() => setMobileNavOpen(false)}
            >
              <motion.div
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className="w-64 h-full bg-white dark:bg-[#1B1917] border-r border-[#E5DFD3] dark:border-[#2F2B26] p-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <QuizNestBrand textSizeClass="text-xl" markClassName="w-7 h-7 rounded-lg" />
                    <button
                      type="button"
                      onClick={() => setMobileNavOpen(false)}
                      aria-label="Close menu"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#666159] dark:text-[#A8A298] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <nav className="space-y-1">
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onChangeTab(item.id);
                            setMobileNavOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold cursor-pointer ${
                            active
                              ? 'bg-[#141414] text-white dark:bg-[#F5F2EC] dark:text-[#141414]'
                              : 'text-[#666159] dark:text-[#A8A298]'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        onGoToLanding();
                      }}
                      className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#666159] dark:text-[#A8A298] cursor-pointer"
                    >
                      <Home className="w-5 h-5" />
                      <span>Public Landing</span>
                    </button>
                  </nav>
                </div>

                <div className="pt-4 border-t border-[#E5DFD3] dark:border-[#2F2B26] space-y-2">
                  <div className="text-xs">
                    <p className="font-bold text-[#141414] dark:text-[#F5F2EC]">{displayName}</p>
                    <p className="text-[#666159] dark:text-[#A8A298]">
                      {user.isAnonymous ? 'Guest Session' : user.email || 'Google Account'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onLogout()}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] py-2 text-xs font-bold text-[#DC3E3E] dark:text-[#FCA5A5] cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Viewport */}
        <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {dataError && (
            <div className="mb-6 rounded-2xl border border-[#DC3E3E]/30 bg-[#FFE5E5] dark:bg-[#3A1717] p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm text-[#B42318] dark:text-[#FCA5A5]">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{dataError}</span>
              </div>
              <button
                type="button"
                onClick={onRefreshData}
                className="rounded-xl bg-[#DC3E3E] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {dataLoading && quizzes.length === 0 && attempts.length === 0 && activeTab === 'overview' ? (
            <div className="space-y-6">
              <div className="h-36 rounded-2xl bg-[#E5DFD3]/60 dark:bg-[#1B1917] animate-pulse" />
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 rounded-2xl bg-[#E5DFD3]/60 dark:bg-[#1B1917] animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : activeTab === 'overview' ? (
            /* 3-Column Desktop Layout (Sidebar + Main + Right Activity Panel) */
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 min-w-0">
                <DashboardOverview
                  displayName={displayName}
                  analytics={analytics}
                  quizzes={quizzes}
                  darkMode={darkMode}
                  onCreateQuiz={() => onChangeTab('generate')}
                  onViewHistory={() => onChangeTab('history')}
                  onPracticeWeakTopics={onPracticeWeakTopics}
                  onViewAttemptResults={onViewAttemptResults}
                  onRetakeAttemptQuiz={onRetakeAttemptQuiz}
                />
              </div>

              <div className="xl:col-span-4">
                <RightActivityPanel
                  todayCompleted={analytics.todayCompletedCount}
                  dailyGoalTarget={dailyGoalTarget}
                  currentDayStreak={analytics.currentDayStreak}
                  bestAnswerStreak={analytics.bestAnswerStreak}
                  totalXp={analytics.totalXpEarned}
                  hasWeakTopics={analytics.weakTopics.length > 0}
                  hasFlashcards={quizzes.length > 0}
                  onGenerateQuiz={() => onChangeTab('generate')}
                  onPracticeWeakTopics={() => onPracticeWeakTopics(analytics.weakTopics)}
                  onOpenFlashcards={() => onChangeTab('flashcards')}
                  onOpenHistory={() => onChangeTab('history')}
                  onOpenSettings={() => onChangeTab('settings')}
                />
              </div>
            </div>
          ) : activeTab === 'generate' ? (
            <HomeNotesScreen
              embedded
              notesText={notesText}
              onChangeNotesText={onChangeNotesText}
              attachments={attachments}
              onAddAttachment={onAddAttachment}
              onRemoveAttachment={onRemoveAttachment}
              config={config}
              onChangeConfig={onChangeConfig}
              onGenerate={onGenerateQuiz}
              generationError={generationError}
              onDismissError={onDismissError}
            />
          ) : activeTab === 'quizzes' ? (
            <DashboardHistoryView
              mode="quizzes"
              quizzes={quizzes}
              attempts={attempts}
              loading={dataLoading}
              onRefresh={onRefreshData}
              onCreateNew={() => onChangeTab('generate')}
              onRetakeQuiz={onRetakeQuiz}
              onViewAttemptResults={onViewAttemptResults}
              onRetakeAttemptQuiz={onRetakeAttemptQuiz}
              onDeleteQuiz={onDeleteQuiz}
            />
          ) : activeTab === 'history' ? (
            <DashboardHistoryView
              mode="history"
              quizzes={quizzes}
              attempts={attempts}
              loading={dataLoading}
              onRefresh={onRefreshData}
              onCreateNew={() => onChangeTab('generate')}
              onRetakeQuiz={onRetakeQuiz}
              onViewAttemptResults={onViewAttemptResults}
              onRetakeAttemptQuiz={onRetakeAttemptQuiz}
              onDeleteQuiz={onDeleteQuiz}
            />
          ) : activeTab === 'flashcards' ? (
            <DashboardFlashcardsView
              quizzes={quizzes}
              onGenerateQuiz={() => onChangeTab('generate')}
            />
          ) : (
            <DashboardSettingsView
              user={user}
              profile={profile}
              darkMode={darkMode}
              onToggleDarkMode={onToggleDarkMode}
              onUpdateDailyGoal={onUpdateDailyGoal}
              onSignInGoogle={onSignInGoogle}
            />
          )}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E5DFD3] dark:border-[#2F2B26] bg-white/95 dark:bg-[#1B1917]/95 backdrop-blur-sm grid grid-cols-5 h-16">
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer ${
                  active
                    ? 'text-[#C9860D] dark:text-[#F5B335]'
                    : 'text-[#666159] dark:text-[#A8A298]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate max-w-[64px]">
                  {item.id === 'generate' ? 'Create' : item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
