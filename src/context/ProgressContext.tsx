import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { UserProgress } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface ProgressContextValue {
  progress: Map<string, UserProgress>;
  loading: boolean;
  markCompleted: (riddleId: string) => Promise<void>;
  toggleFavorite: (riddleId: string) => Promise<void>;
  markViewed: (riddleId: string) => Promise<void>;
  isCompleted: (riddleId: string) => boolean;
  isFavorite: (riddleId: string) => boolean;
  getCompletedCount: () => number;
  getFavoritesCount: () => number;
  getRecentlyViewed: () => UserProgress[];
  clearProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const STORAGE_KEY = 'riddle-progress';

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const prevUserRef = useRef(user);
  const [progress, setProgress] = useState<Map<string, UserProgress>>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return new Map(Object.entries(parsed));
    }
    return new Map();
  });
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Track auth state
  useEffect(() => {
    if (!supabase) {
      // No Supabase - use localStorage only
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setProgress(new Map(Object.entries(parsed)));
      }
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const newUserId = session?.user?.id ?? null;
      setUserId(newUserId);

      if (newUserId) {
        // Load progress from Supabase
        setLoading(true);
        try {
          const { data, error } = await supabase!
            .from('user_progress')
            .select('riddle_id, completed, favorited, viewed_at, completed_at')
            .eq('user_id', newUserId);

          if (!error && data) {
            const map = new Map<string, UserProgress>();
            for (const item of data) {
              map.set(item.riddle_id, {
                riddleId: item.riddle_id,
                completed: item.completed,
                favorited: item.favorited,
                viewedAt: item.viewed_at ? new Date(item.viewed_at) : undefined,
                completedAt: item.completed_at ? new Date(item.completed_at) : undefined,
              });
            }
            setProgress(map);
          }
        } catch (err) {
          console.error('Failed to load progress:', err);
        } finally {
          setLoading(false);
        }
      } else {
        // No user - restore from localStorage
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setProgress(new Map(Object.entries(parsed)));
        } else {
          setProgress(new Map());
        }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Save to localStorage when progress changes (for anonymous users)
  useEffect(() => {
    if (!userId) {
      const obj = Object.fromEntries(progress);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
    }
  }, [progress, userId]);

  // Detect logout: user transitioned from logged-in to null → clear all state immediately
  useEffect(() => {
    if (prevUserRef.current !== null && user === null) {
      setProgress(new Map());
      setUserId(null);
      localStorage.removeItem(STORAGE_KEY);
    }
    prevUserRef.current = user;
  }, [user]);

  // Fallback: also listen for the window event for robustness
  useEffect(() => {
    const handleLogout = () => {
      setProgress(new Map());
      setUserId(null);
      localStorage.removeItem(STORAGE_KEY);
    };
    window.addEventListener('user-logout', handleLogout);
    return () => window.removeEventListener('user-logout', handleLogout);
  }, []);

  const persistProgress = useCallback(
    async (riddleId: string, updates: Partial<UserProgress>) => {
      if (!userId || !supabase) {
        // Anonymous or no Supabase: update local state only
        setProgress(prev => {
          const newMap = new Map(prev);
          const existing = newMap.get(riddleId) || { riddleId, completed: false, favorited: false };
          newMap.set(riddleId, { ...existing, ...updates });
          return newMap;
        });
        return;
      }

      // Authenticated: upsert to Supabase
      const now = new Date().toISOString();
      const { error } = await supabase.from('user_progress').upsert(
        {
          user_id: userId,
          riddle_id: riddleId,
          ...updates,
          viewed_at: updates.viewedAt?.toISOString() ?? now,
          completed_at: updates.completedAt?.toISOString() ?? now,
        },
        { onConflict: 'user_id,riddle_id' }
      );

      if (!error) {
        setProgress(prev => {
          const newMap = new Map(prev);
          const existing = newMap.get(riddleId) || { riddleId, completed: false, favorited: false };
          newMap.set(riddleId, { ...existing, ...updates });
          return newMap;
        });
      }
    },
    [userId]
  );

  const markCompleted = useCallback(
    async (riddleId: string) => {
      await persistProgress(riddleId, { completed: true, completedAt: new Date() });
    },
    [persistProgress]
  );

  const toggleFavoriteDirect = useCallback(
    async (riddleId: string) => {
      const current = progress.get(riddleId);
      const newFavorited = !(current?.favorited ?? false);
      await persistProgress(riddleId, { favorited: newFavorited });
    },
    [progress, persistProgress]
  );

  const markViewed = useCallback(
    async (riddleId: string) => {
      await persistProgress(riddleId, { viewedAt: new Date() });
    },
    [persistProgress]
  );

  const isCompleted = useCallback(
    (riddleId: string) => progress.get(riddleId)?.completed ?? false,
    [progress]
  );

  const isFavorite = useCallback(
    (riddleId: string) => progress.get(riddleId)?.favorited ?? false,
    [progress]
  );

  const getCompletedCount = useCallback(
    () => Array.from(progress.values()).filter(p => p.completed).length,
    [progress]
  );

  const getFavoritesCount = useCallback(
    () => Array.from(progress.values()).filter(p => p.favorited).length,
    [progress]
  );

  const getRecentlyViewed = useCallback(() => {
    return Array.from(progress.values())
      .filter(p => p.viewedAt)
      .sort((a, b) => {
        const aTime = a.viewedAt ? new Date(a.viewedAt).getTime() : 0;
        const bTime = b.viewedAt ? new Date(b.viewedAt).getTime() : 0;
        return bTime - aTime;
      })
      .slice(0, 20);
  }, [progress]);

  const clearProgress = useCallback(() => {
    setProgress(new Map());
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        loading,
        markCompleted,
        toggleFavorite: toggleFavoriteDirect,
        markViewed,
        isCompleted,
        isFavorite,
        getCompletedCount,
        getFavoritesCount,
        getRecentlyViewed,
        clearProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
