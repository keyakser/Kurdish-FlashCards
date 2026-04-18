
export interface Flashcard {
  id: string;
  topic: string;
  kurdishWord: string;
  kurdishWordTransliteration?: string; // For Sorani (Latin script)
  translation: string; // User's input language translation
  kurdishSentence: string;
  kurdishSentenceTransliteration?: string; // For Sorani (Latin script)
  sentenceTranslation: string; // Contextual translation of the sentence
  isFavorite: boolean;
  createdAt: number;
  dialect?: Dialect;
}

export type Plan = 'FREE' | 'PRO' | 'PREMIUM';

export enum Theme {
  LIGHT = 'light',
  MINT = 'mint',
  ORANGE = 'orange',
  CHARCOAL = 'charcoal'
}

export type Dialect = 'kurmanji' | 'sorani' | 'zazaki';

export interface User {
  id: string;
  email: string;
  name: string;
  plan: Plan;
  avatarUrl?: string;
  authProvider?: 'email' | 'google' | 'facebook';
  // Usage Tracking
  generationsToday: number;
  downloadsToday: number;
  lastResetDate: number; // Timestamp of last daily reset (for limits)
  streakCount: number;   // Consecutive days active
  lastActionDate: number; // Timestamp of the very last learning action
  institutionId?: string; // Link to an institution if applicable
}

export interface Institution {
  id: string;
  name: string;
  type: 'NGO' | 'MUNICIPALITY' | 'CHAMBER' | 'BAR' | 'COMPANY';
  maxUsers: number;
  planName: string; // "Small Team" or "Enterprise"
  price: string;
  adminEmail: string;
  createdAt: number;
}

export interface HistoryItem {
  id: string;
  topic: string;
  date: number;
  wordCount: number;
}

export interface SubscriptionPlan {
  id: Plan;
  name: string;
  price: string;
  features: string[];
}

export enum ViewState {
  HOME = 'HOME', // Landing Page
  GENERATE = 'GENERATE', // Main App/Generator
  HISTORY = 'HISTORY',
  FAVORITES = 'FAVORITES',
  PROFILE = 'PROFILE',
  PRICING = 'PRICING',
  ADMIN = 'ADMIN', // New Admin Dashboard
  QUIZ = 'QUIZ', // New Quiz Mode
  ABOUT = 'ABOUT',
  PRIVACY = 'PRIVACY',
  TERMS = 'TERMS',
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP'
}

export interface GeneratedSet {
  topic: string;
  cards: Flashcard[];
}

export type Language = 'en' | 'ku' | 'tr' | 'es' | 'de' | 'ru' | 'it' | 'ar' | 'fa';

export interface TourStep {
  targetId: string;
  titleKey: string;
  contentKey: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}
