import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { UserProgress } from '../types';

interface ProgressContextValue {
  progress: Map<string, UserProgress>;
  markCompleted: (riddleId: string) => void;
  toggleFavorite: (riddleId: string) => void;
  markViewed: (riddleId: string) => void;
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
  const [progress, setProgress] = useState<Map<string, UserProgress>>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return new Map(Object.entries(parsed));
    }
    return new Map();
  });

  useEffect(() => {
    const obj = Object.fromEntries(progress);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(obj));
  }, [progress]);

  const updateProgress = (riddleId: string, updates: Partial<UserProgress>) => {
    setProgress(prev => {
      const newMap = new Map(prev);
      const existing = newMap.get(riddleId) || { riddleId, completed: false, favorited: false };
      newMap.set(riddleId, { ...existing, ...updates });
      return newMap;
    });
  };

  const markCompleted = (riddleId: string) => {
    updateProgress(riddleId, { completed: true, completedAt: new Date() });
  };

  const toggleFavorite = (riddleId: string) => {
    const current = progress.get(riddleId);
    updateProgress(riddleId, { favorited: !(current?.favorited ?? false) });
  };

  const markViewed = (riddleId: string) => {
    updateProgress(riddleId, { viewedAt: new Date() });
  };

  const isCompleted = (riddleId: string) => {
    return progress.get(riddleId)?.completed ?? false;
  };

  const isFavorite = (riddleId: string) => {
    return progress.get(riddleId)?.favorited ?? false;
  };

  const getCompletedCount = () => {
    return Array.from(progress.values()).filter(p => p.completed).length;
  };

  const getFavoritesCount = () => {
    return Array.from(progress.values()).filter(p => p.favorited).length;
  };

  const getRecentlyViewed = () => {
    return Array.from(progress.values())
      .filter(p => p.viewedAt)
      .sort((a, b) => {
        const aTime = a.viewedAt ? new Date(a.viewedAt).getTime() : 0;
        const bTime = b.viewedAt ? new Date(b.viewedAt).getTime() : 0;
        return bTime - aTime;
      })
      .slice(0, 20);
  };

  const clearProgress = () => {
    setProgress(new Map());
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        markCompleted,
        toggleFavorite,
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
