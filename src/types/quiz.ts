import { z } from 'zod';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type QuizLanguage = 'English' | 'Telugu' | 'Hindi';
export type QuizMode = 'Normal' | 'Timed';
export type QuestionCountOption = 5 | 10 | 15;

export const QuizQuestionSchema = z.object({
  question: z.string().min(3).max(600),
  topic: z.string().min(1).max(80),
  options: z.array(z.string().min(1).max(300)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(3).max(800),
  wrongExplanations: z.array(z.string().max(500)).length(4),
});

export const GeneratedQuizSchema = z.object({
  title: z.string().min(2).max(200),
  questions: z.array(QuizQuestionSchema).min(1).max(20),
});

export type QuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type GeneratedQuiz = z.infer<typeof GeneratedQuizSchema>;

export interface UploadedAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: 'txt' | 'pdf' | 'image';
  extractedText?: string;
  base64Data?: string;
  previewUrl?: string;
}

export interface QuizConfig {
  questionCount: QuestionCountOption;
  difficulty: Difficulty;
  language: QuizLanguage;
  mode: QuizMode;
}

export interface AnswerRecord {
  questionIndex: number;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  timedOut: boolean;
  topic: string;
  timeSpentSec: number;
}

export interface TopicAccuracyItem {
  topic: string;
  correct: number;
  total: number;
  accuracy: number;
  isWeak: boolean;
}

export interface SavedQuiz {
  id: string;
  ownerId: string;
  title: string;
  questions: QuizQuestion[];
  questionCount: number;
  sourceNotes: string;
  difficulty: Difficulty;
  language: QuizLanguage;
  mode: QuizMode;
  latestScore?: number;
  latestTotal?: number;
  latestAttemptAt?: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface SavedAttempt {
  id: string;
  ownerId: string;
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
  attemptedAt: Date | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  isAnonymous: boolean;
  xp: number;
  quizzesCompleted: number;
  dailyGoalTarget: number;
}

export type DashboardTab =
  | 'overview'
  | 'generate'
  | 'quizzes'
  | 'history'
  | 'flashcards'
  | 'settings';

export type AppScreen =
  | 'landing'
  | 'dashboard'
  | 'loading'
  | 'quiz'
  | 'results'
  | 'flashcards';
