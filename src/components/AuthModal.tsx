import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, ShieldCheck, UserRound, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { UserProfile } from '../types/quiz';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  onSignInGoogle: () => Promise<User | null>;
  onSignInGuest: () => Promise<User | null>;
  onLogout: () => Promise<void>;
  onSuccessRedirect?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  user,
  profile,
  authLoading,
  authError,
  onSignInGoogle,
  onSignInGuest,
  onLogout,
  onSuccessRedirect,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-dialog-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-white dark:bg-[#1B1917] p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2
                id="auth-dialog-title"
                className="font-display text-2xl font-bold text-[#141414] dark:text-[#F5F2EC]"
              >
                {user ? 'Your QuizNest Account' : 'Start Learning with QuizNest'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close account modal"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#666159] hover:bg-[#FAF8F4] dark:hover:bg-[#24211E] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {authError && (
              <div className="mb-4 rounded-xl border border-[#DC3E3E]/30 bg-[#FFE5E5] dark:bg-[#3A1717] px-4 py-3 text-sm text-[#B42318] dark:text-[#FCA5A5]">
                {authError}
              </div>
            )}

            {user ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] p-4 flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-[#F5B335]/20 text-[#C9860D] dark:text-[#F5B335] flex items-center justify-center shrink-0">
                    <UserRound className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-bold text-[#141414] dark:text-[#F5F2EC] truncate">
                      {profile?.displayName || (user.isAnonymous ? 'Guest Learner' : 'Student')}
                    </p>
                    <p className="text-xs text-[#666159] dark:text-[#A8A298] font-mono-nums truncate">
                      {user.isAnonymous ? 'Guest Session' : user.email || 'Google Account'} ·{' '}
                      {profile?.xp ?? 0} XP
                    </p>
                  </div>
                </div>

                {onSuccessRedirect && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSuccessRedirect();
                    }}
                    className="w-full rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-3 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                )}

                {user.isAnonymous && (
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={async () => {
                      const signed = await onSignInGoogle();
                      if (signed) {
                        onClose();
                        onSuccessRedirect?.();
                      }
                    }}
                    className="w-full rounded-xl bg-[#F5B335] px-4 py-3 text-sm font-extrabold text-[#141414] hover:brightness-105 transition-all disabled:opacity-60 cursor-pointer"
                  >
                    {authLoading ? 'Connecting...' : 'Upgrade with Google Sign-In'}
                  </button>
                )}

                <button
                  type="button"
                  disabled={authLoading}
                  onClick={async () => {
                    await onLogout();
                    onClose();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] px-4 py-3 text-sm font-bold text-[#DC3E3E] hover:bg-[#FFE5E5]/60 dark:hover:bg-[#3A1717]/50 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[#666159] dark:text-[#A8A298] mb-2 leading-relaxed">
                  Sign in with Google or jump straight in as a Guest to unlock your Student
                  Dashboard, weak-topic analytics, and saved quiz history.
                </p>

                <button
                  type="button"
                  disabled={authLoading}
                  onClick={async () => {
                    const signed = await onSignInGoogle();
                    if (signed) {
                      onClose();
                      onSuccessRedirect?.();
                    }
                  }}
                  className="w-full rounded-xl bg-[#141414] dark:bg-[#F5F2EC] px-4 py-3.5 text-sm font-bold text-white dark:text-[#141414] hover:bg-[#2A2927] dark:hover:bg-white transition-all disabled:opacity-60 cursor-pointer"
                >
                  {authLoading ? 'Signing in...' : 'Continue with Google'}
                </button>

                <button
                  type="button"
                  disabled={authLoading}
                  onClick={async () => {
                    const signed = await onSignInGuest();
                    if (signed) {
                      onClose();
                      onSuccessRedirect?.();
                    }
                  }}
                  className="w-full rounded-xl border border-[#E5DFD3] dark:border-[#2F2B26] bg-[#FAF8F4] dark:bg-[#141311] px-4 py-3 text-sm font-bold text-[#141414] dark:text-[#F5F2EC] hover:bg-[#F3EDE2] dark:hover:bg-[#24211E] transition-all disabled:opacity-60 cursor-pointer"
                >
                  Continue as Guest
                </button>

                <div className="pt-2 flex items-center justify-center gap-1.5 text-xs text-[#666159] dark:text-[#A8A298]">
                  <ShieldCheck className="w-4 h-4 text-[#C9860D] dark:text-[#F5B335]" />
                  <span>Private user-scoped storage in Cloud Firestore</span>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
