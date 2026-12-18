import React, { useEffect, useState } from 'react';
import { Check, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../../types/quiz';
import { soundFX } from '../../utils/sound';

interface DashboardSettingsViewProps {
  user: User;
  profile: UserProfile | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onUpdateDailyGoal: (target: number) => Promise<void>;
  onSignInGoogle: () => Promise<User | null>;
}

export const DashboardSettingsView: React.FC<DashboardSettingsViewProps> = ({
  user,
  profile,
  darkMode,
  onToggleDarkMode,
  onUpdateDailyGoal,
  onSignInGoogle,
}) => {
  const currentGoal = profile?.dailyGoalTarget ?? 2;
  const [selectedGoal, setSelectedGoal] = useState(currentGoal);
  const [savingGoal, setSavingGoal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [goalError, setGoalError] = useState<string | null>(null);
  const [muted, setMuted] = useState(soundFX.isMuted());

  useEffect(() => {
    setSelectedGoal(currentGoal);
  }, [currentGoal]);

  const handleSaveGoal = async (nextGoal: number) => {
    setSelectedGoal(nextGoal);
    setSavingGoal(true);
    setGoalError(null);
    setSavedNotice(false);
    try {
      await onUpdateDailyGoal(nextGoal);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setGoalError(err instanceof Error ? err.message : 'Failed to save daily goal.');
    } finally {
      setSavingGoal(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] dark:text-[#F5F2EC]">
          Settings &amp; Preferences
        </h1>
        <p className="text-sm text-[#666159] dark:text-[#A8A298]">
          Customize your daily quiz target, theme, audio feedback, and account connection.
        </p>
      </div>

      {/* Daily Learning Goal */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141414] dark:text-[#F5F2EC]">
              Daily Learning Goal
            </h2>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Choose how many completed quizzes count toward your daily target (saved in Firestore).
            </p>
          </div>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#147A4B] dark:text-[#6EE7B7]">
              <Check className="w-3.5 h-3.5" />
              Saved
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((num) => {
            const active = selectedGoal === num;
            return (
              <button
                key={num}
                type="button"
                disabled={savingGoal}
                onClick={() => void handleSaveGoal(num)}
                className={`py-3 rounded-xl border text-sm font-extrabold font-mono-nums transition-all cursor-pointer ${
                  active
                    ? 'border-[#141414] dark:border-[#F5B335] bg-[#141414] text-white dark:bg-[#F5B335] dark:text-[#141414]'
                    : 'border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] text-[#141414] dark:text-[#F5F2EC] hover:bg-[#F3EDE2] dark:hover:bg-[#24211E]'
                }`}
              >
                {num} / day
              </button>
            );
          })}
        </div>

        {goalError && <p className="text-xs text-[#DC3E3E] dark:text-[#FCA5A5]">{goalError}</p>}
      </section>

      {/* Appearance & Audio */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 divide-y divide-[#E5DFD3] dark:divide-[#2F2B26] shadow-xs">
        <div className="pb-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-[#141414] dark:text-[#F5F2EC]">Appearance</h3>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Switch between light and dark study surfaces.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-4 py-2 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-[#F5B335]" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                <span>Dark Mode</span>
              </>
            )}
          </button>
        </div>

        <div className="pt-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-[#141414] dark:text-[#F5F2EC]">Sound Effects</h3>
            <p className="text-xs text-[#666159] dark:text-[#A8A298]">
              Play gentle chimes for correct answers, streaks, and completion.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              soundFX.setMuted(next);
              setMuted(next);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-4 py-2 text-xs font-bold text-[#141414] dark:text-[#F5F2EC] cursor-pointer"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-[#DC3E3E]" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#29B373]" />
                <span>Enabled</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Account Info */}
      <section className="rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 space-y-4 shadow-xs">
        <div>
          <h2 className="font-display text-lg font-bold text-[#141414] dark:text-[#F5F2EC]">
            Account Status
          </h2>
          <p className="text-xs text-[#666159] dark:text-[#A8A298]">
            {user.isAnonymous
              ? 'You are studying in a Guest session. Link Google anytime to keep your history across devices.'
              : `Signed in with Google (${user.email || profile?.displayName}).`}
          </p>
        </div>

        {user.isAnonymous && (
          <button
            type="button"
            onClick={() => void onSignInGoogle()}
            className="rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-5 py-2.5 text-xs font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] cursor-pointer"
          >
            Link Google Account
          </button>
        )}
      </section>
    </div>
  );
};
