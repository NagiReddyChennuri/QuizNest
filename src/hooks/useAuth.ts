import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { ensureUserProfile } from '../services/firestoreService';
import type { UserProfile } from '../types/quiz';

export interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signInAsGuest: () => Promise<User | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearAuthError: () => void;
}

export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncProfile = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      return;
    }
    try {
      const p = await ensureUserProfile(firebaseUser);
      setProfile(p);
    } catch (err) {
      console.warn('Profile sync warning:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await syncProfile(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [syncProfile]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await syncProfile(cred.user);
      return cred.user;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet allowlisted in Firebase Auth Authorized Domains.'
        );
      } else {
        setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [syncProfile]);

  const signInAsGuest = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInAnonymously(auth);
      await syncProfile(cred.user);
      return cred.user;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/admin-restricted-operation' || code === 'auth/operation-not-allowed') {
        setAuthError(
          'Anonymous Guest Sign-In is not enabled in Firebase Console yet. Enable it under Authentication -> Sign-in method -> Anonymous, or use Google Sign-In.'
        );
      } else {
        setAuthError(err instanceof Error ? err.message : 'Guest sign-in failed.');
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [syncProfile]);

  const logout = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      setProfile(null);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await syncProfile(auth.currentUser);
    }
  }, [syncProfile]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return {
    user,
    profile,
    authReady,
    authLoading,
    authError,
    signInWithGoogle,
    signInAsGuest,
    logout,
    refreshProfile,
    clearAuthError,
  };
}
