import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import type {
  AnswerRecord,
  Difficulty,
  QuizLanguage,
  QuizMode,
  QuizQuestion,
  SavedAttempt,
  SavedQuiz,
  TopicAccuracyItem,
  UserProfile,
} from '../types/quiz';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

function createDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safeName = (user.displayName || (user.isAnonymous ? 'Guest Learner' : 'QuizNest Student')).slice(0, 120);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: safeName,
        isAnonymous: Boolean(user.isAnonymous),
        xp: 0,
        quizzesCompleted: 0,
        dailyGoalTarget: 2,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return {
        uid: user.uid,
        displayName: safeName,
        isAnonymous: Boolean(user.isAnonymous),
        xp: 0,
        quizzesCompleted: 0,
        dailyGoalTarget: 2,
      };
    }

    const data = snap.data();
    const needsSync =
      data.displayName !== safeName || Boolean(data.isAnonymous) !== Boolean(user.isAnonymous);

    if (needsSync) {
      await updateDoc(userRef, {
        displayName: safeName,
        isAnonymous: Boolean(user.isAnonymous),
        updatedAt: serverTimestamp(),
      });
    }

    return {
      uid: user.uid,
      displayName: safeName,
      isAnonymous: Boolean(user.isAnonymous),
      xp: typeof data.xp === 'number' ? data.xp : 0,
      quizzesCompleted: typeof data.quizzesCompleted === 'number' ? data.quizzesCompleted : 0,
      dailyGoalTarget:
        typeof data.dailyGoalTarget === 'number' && data.dailyGoalTarget >= 1 && data.dailyGoalTarget <= 10
          ? data.dailyGoalTarget
          : 2,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateDailyGoalTarget(uid: string, target: number): Promise<number> {
  const safeTarget = Math.max(1, Math.min(10, Math.round(target)));
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      dailyGoalTarget: safeTarget,
      updatedAt: serverTimestamp(),
    });
    return safeTarget;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }
}

export async function saveGeneratedQuiz(
  user: User,
  params: {
    title: string;
    questions: QuizQuestion[];
    sourceNotes: string;
    difficulty: Difficulty;
    language: QuizLanguage;
    mode: QuizMode;
  }
): Promise<string> {
  await ensureUserProfile(user);
  const quizId = createDocId('quiz');
  const quizPath = `users/${user.uid}/quizzes/${quizId}`;

  const trimmedNotes = params.sourceNotes.slice(0, 39500);
  const boundedQuestions = params.questions.slice(0, 20);

  try {
    await setDoc(doc(db, 'users', user.uid, 'quizzes', quizId), {
      ownerId: user.uid,
      title: params.title.slice(0, 200),
      questions: boundedQuestions,
      questionCount: boundedQuestions.length,
      sourceNotes: trimmedNotes,
      difficulty: params.difficulty,
      language: params.language,
      mode: params.mode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return quizId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, quizPath);
  }
}

export async function saveQuizAttempt(
  user: User,
  params: {
    quizId: string;
    quizTitle: string;
    answers: AnswerRecord[];
    score: number;
    total: number;
    percentage: number;
    xpEarned: number;
    topicAccuracy: TopicAccuracyItem[];
    weakTopics: string[];
    timeTaken: number;
    bestStreak: number;
  }
): Promise<string> {
  await ensureUserProfile(user);
  const attemptId = createDocId('attempt');
  const attemptPath = `users/${user.uid}/attempts/${attemptId}`;

  try {
    await setDoc(doc(db, 'users', user.uid, 'attempts', attemptId), {
      ownerId: user.uid,
      quizId: params.quizId,
      quizTitle: params.quizTitle.slice(0, 200),
      answers: params.answers.slice(0, 20),
      score: Math.max(0, Math.min(20, Math.round(params.score))),
      total: Math.max(1, Math.min(20, Math.round(params.total))),
      percentage: Math.max(0, Math.min(100, Math.round(params.percentage))),
      xpEarned: Math.max(0, Math.min(5000, Math.round(params.xpEarned))),
      topicAccuracy: params.topicAccuracy.slice(0, 20),
      weakTopics: params.weakTopics.slice(0, 20),
      timeTaken: Math.max(0, Math.min(86400, Math.round(params.timeTaken))),
      bestStreak: Math.max(0, Math.min(20, Math.round(params.bestStreak))),
      attemptedAt: serverTimestamp(),
    });

    const quizPath = `users/${user.uid}/quizzes/${params.quizId}`;
    try {
      await updateDoc(doc(db, 'users', user.uid, 'quizzes', params.quizId), {
        latestScore: Math.max(0, Math.min(20, Math.round(params.score))),
        latestTotal: Math.max(1, Math.min(20, Math.round(params.total))),
        latestAttemptAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (quizUpdateErr) {
      handleFirestoreError(quizUpdateErr, OperationType.UPDATE, quizPath);
    }

    const userPath = `users/${user.uid}`;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        xp: increment(Math.max(0, Math.min(5000, Math.round(params.xpEarned)))),
        quizzesCompleted: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch (userUpdateErr) {
      handleFirestoreError(userUpdateErr, OperationType.UPDATE, userPath);
    }

    return attemptId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, attemptPath);
  }
}

export async function fetchUserQuizzes(uid: string): Promise<SavedQuiz[]> {
  const path = `users/${uid}/quizzes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'quizzes'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: SavedQuiz[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        title: String(data.title || 'Untitled Quiz'),
        questions: Array.isArray(data.questions) ? (data.questions as QuizQuestion[]) : [],
        questionCount: Number(data.questionCount || 0),
        sourceNotes: String(data.sourceNotes || ''),
        difficulty: (data.difficulty as Difficulty) || 'Medium',
        language: (data.language as QuizLanguage) || 'English',
        mode: (data.mode as QuizMode) || 'Normal',
        latestScore: typeof data.latestScore === 'number' ? data.latestScore : undefined,
        latestTotal: typeof data.latestTotal === 'number' ? data.latestTotal : undefined,
        latestAttemptAt: toDateOrNull(data.latestAttemptAt),
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      };
    });

    items.sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserAttempts(uid: string): Promise<SavedAttempt[]> {
  const path = `users/${uid}/attempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'attempts'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const items: SavedAttempt[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || uid),
        quizId: String(data.quizId || ''),
        quizTitle: String(data.quizTitle || 'Quiz'),
        answers: Array.isArray(data.answers) ? (data.answers as AnswerRecord[]) : [],
        score: Number(data.score || 0),
        total: Number(data.total || 0),
        percentage: Number(data.percentage || 0),
        xpEarned: Number(data.xpEarned || 0),
        topicAccuracy: Array.isArray(data.topicAccuracy)
          ? (data.topicAccuracy as TopicAccuracyItem[])
          : [],
        weakTopics: Array.isArray(data.weakTopics) ? (data.weakTopics as string[]) : [],
        timeTaken: Number(data.timeTaken || 0),
        bestStreak: Number(data.bestStreak || 0),
        attemptedAt: toDateOrNull(data.attemptedAt),
      };
    });

    items.sort((a, b) => (b.attemptedAt?.getTime() || 0) - (a.attemptedAt?.getTime() || 0));
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteSavedQuiz(uid: string, quizId: string): Promise<void> {
  const quizPath = `users/${uid}/quizzes/${quizId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'quizzes', quizId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, quizPath);
  }
}
