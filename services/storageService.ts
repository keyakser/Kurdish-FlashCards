
import { Flashcard, HistoryItem, User, Plan, Institution } from "../types";

// Keys
const USERS_KEY = 'kurdicards_users';
const CURRENT_USER_KEY = 'kurdicards_current_user';
const HISTORY_KEY = 'kurdicards_history';
const FAVORITES_KEY = 'kurdicards_favorites';
const INSTITUTION_KEY = 'kurdicards_institution_demo';

// Helpers to check date
const isSameDay = (d1: number, d2: number) => {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
};

const isYesterday = (d1: number, d2: number) => {
    const date1 = new Date(d1);
    const date2 = new Date(d2);
    const diffTime = Math.abs(date2.getTime() - date1.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    // Check if it was exactly the previous calendar day
    const yesterday = new Date(date2);
    yesterday.setDate(yesterday.getDate() - 1);
    return isSameDay(d1, yesterday.getTime());
};

export const getCurrentUser = (): User | null => {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (!stored) return null;
  
  let user: User = JSON.parse(stored);
  const now = Date.now();
  
  // Daily Reset (for limits)
  if (!user.lastResetDate || !isSameDay(user.lastResetDate, now)) {
    user.generationsToday = 0;
    user.downloadsToday = 0;
    user.lastResetDate = now;
    
    // Streak Check (Reset if more than a day missed)
    if (user.lastActionDate && !isYesterday(user.lastActionDate, now) && !isSameDay(user.lastActionDate, now)) {
        user.streakCount = 0;
    }
    
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }
  
  return user;
};

export const loginUser = (email: string): User => {
  const user: User = {
    id: 'user_' + Math.random().toString(36).substr(2, 9),
    email,
    name: email.split('@')[0],
    plan: 'FREE', 
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    authProvider: 'email',
    generationsToday: 0,
    downloadsToday: 0,
    lastResetDate: Date.now(),
    streakCount: 1, // Start with 1
    lastActionDate: Date.now()
  };
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return user;
};

export const loginWithGoogle = (): Promise<User> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const user: User = {
                id: 'google_' + Math.random().toString(36).substr(2, 9),
                email: 'google_user@gmail.com',
                name: 'Google User',
                plan: 'FREE',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GoogleUser',
                authProvider: 'google',
                generationsToday: 0,
                downloadsToday: 0,
                lastResetDate: Date.now(),
                streakCount: 1,
                lastActionDate: Date.now()
            };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
            resolve(user);
        }, 1500);
    });
};

export const loginWithFacebook = (): Promise<User> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const user: User = {
                id: 'fb_' + Math.random().toString(36).substr(2, 9),
                email: 'fb_user@facebook.com',
                name: 'Facebook User',
                plan: 'FREE',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=FacebookUser',
                authProvider: 'facebook',
                generationsToday: 0,
                downloadsToday: 0,
                lastResetDate: Date.now(),
                streakCount: 1,
                lastActionDate: Date.now()
            };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
            resolve(user);
        }, 1500);
    });
};

export const loginWithApple = (): Promise<User> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const user: User = {
                id: 'apple_' + Math.random().toString(36).substr(2, 9),
                email: 'apple_user@icloud.com',
                name: 'Apple User',
                plan: 'FREE',
                avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AppleUser',
                authProvider: 'apple',
                generationsToday: 0,
                downloadsToday: 0,
                lastResetDate: Date.now(),
                streakCount: 1,
                lastActionDate: Date.now()
            };
            localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
            resolve(user);
        }, 1500);
    });
};

export const logoutUser = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem(INSTITUTION_KEY);
};

export const upgradeUser = (plan: Plan) => {
    const user = getCurrentUser();
    if(user) {
        const updated = { ...user, plan };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updated));
        return updated;
    }
    return null;
}

export const incrementUsage = (type: 'generation' | 'download' | 'quiz') => {
    const user = getCurrentUser();
    if (user) {
        const now = Date.now();
        
        if (type === 'generation') user.generationsToday += 1;
        if (type === 'download') user.downloadsToday += 1;
        
        // Streak Logic: Increment if it's a new day since last action
        if (type === 'generation' || type === 'quiz') {
            if (user.lastActionDate && isYesterday(user.lastActionDate, now)) {
                user.streakCount += 1;
            } else if (!user.lastActionDate || (!isSameDay(user.lastActionDate, now) && !isYesterday(user.lastActionDate, now))) {
                user.streakCount = 1;
            }
            user.lastActionDate = now;
        }

        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }
};

// History Logic
export const getHistory = (): HistoryItem[] => {
  const stored = localStorage.getItem(HISTORY_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const addToHistory = (topic: string, count: number) => {
  const history = getHistory();
  const newItem: HistoryItem = {
    id: Date.now().toString(),
    topic,
    date: Date.now(),
    wordCount: count
  };
  const updated = [newItem, ...history].slice(0, 50);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
};

export const deleteHistoryItem = (id: string) => {
  const history = getHistory();
  const updated = history.filter(h => h.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
};

export const clearHistory = () => {
  localStorage.removeItem(HISTORY_KEY);
  return [];
};

// Favorites Logic
export const getFavorites = (): Flashcard[] => {
  const stored = localStorage.getItem(FAVORITES_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const toggleFavorite = (card: Flashcard): boolean => {
  const favorites = getFavorites();
  const exists = favorites.find(f => f.id === card.id);
  
  let updated;
  let isFav = false;

  if (exists) {
    updated = favorites.filter(f => f.id !== card.id);
    isFav = false;
  } else {
    updated = [...favorites, { ...card, isFavorite: true }];
    isFav = true;
  }
  
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return isFav;
};

export const isCardFavorite = (cardId: string): boolean => {
    const favorites = getFavorites();
    return favorites.some(f => f.id === cardId);
}

// --- Institution Logic (B2B Demo) ---

export const createInstitutionDemo = (type: 'SMALL' | 'LARGE'): { adminUser: User, institution: Institution } => {
    const planName = type === 'SMALL' ? 'Small Team' : 'Organization';
    const maxUsers = type === 'SMALL' ? 25 : 250;
    const price = type === 'SMALL' ? '1,000 USD' : '2,500 USD';
    
    const institutionId = 'inst_' + Date.now();
    const inst: Institution = {
        id: institutionId,
        name: 'Demo Institution',
        type: 'CHAMBER',
        maxUsers,
        planName,
        price,
        adminEmail: 'admin@institution.org',
        createdAt: Date.now()
    };

    const adminUser: User = {
        id: 'admin_' + institutionId,
        email: inst.adminEmail,
        name: 'Admin User',
        plan: 'PREMIUM', 
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=admin`,
        authProvider: 'email',
        generationsToday: 0,
        downloadsToday: 0,
        lastResetDate: Date.now(),
        streakCount: 1,
        lastActionDate: Date.now(),
        institutionId: institutionId
    };

    localStorage.setItem(INSTITUTION_KEY, JSON.stringify(inst));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(adminUser));

    const usersKey = `kurdicards_inst_users_${institutionId}`;
    localStorage.setItem(usersKey, JSON.stringify([]));

    return { adminUser, institution: inst };
};

export const getCurrentInstitution = (): Institution | null => {
    const stored = localStorage.getItem(INSTITUTION_KEY);
    return stored ? JSON.parse(stored) : null;
};

export const getInstitutionUsers = (instId: string): User[] => {
    const key = `kurdicards_inst_users_${instId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : [];
};

export const addUserToInstitution = (instId: string, email: string, name: string): User | null => {
    const inst = getCurrentInstitution();
    if (!inst || inst.id !== instId) return null;

    const currentUsers = getInstitutionUsers(instId);
    if (currentUsers.length >= inst.maxUsers) {
        throw new Error("License limit reached");
    }

    const newUser: User = {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        email,
        name,
        plan: 'PREMIUM', 
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        authProvider: 'email',
        generationsToday: 0,
        downloadsToday: 0,
        lastResetDate: Date.now(),
        streakCount: 0,
        lastActionDate: 0,
        institutionId: instId
    };

    const updatedUsers = [...currentUsers, newUser];
    localStorage.setItem(`kurdicards_inst_users_${instId}`, JSON.stringify(updatedUsers));
    
    return newUser;
};
