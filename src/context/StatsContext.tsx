import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  count: number;
}

export interface CategoryActivity {
  category: string;
  count: number;
}

interface StatsContextValue {
  dailyActivity: DailyActivity[];
  categoryActivity: CategoryActivity[];
  streak: number;
  longestStreak: number;
  totalViewTime: number; // in minutes
  recordActivity: (category?: string) => void;
  getStreak: () => number;
}

const STORAGE_KEY = 'riddle-stats';

const StatsContext = createContext<StatsContextValue | null>(null);

interface StoredStats {
  dailyActivity: DailyActivity[];
  categoryActivity: CategoryActivity[];
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalViewTime: number;
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function loadStats(): StoredStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* empty */ }
  return { dailyActivity: [], categoryActivity: [], streak: 0, longestStreak: 0, lastActiveDate: null, totalViewTime: 0 };
}

export function StatsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const prevUserRef = useRef(user);
  const [data, setData] = useState<StoredStats>(loadStats);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Reset stats when user logs out
  useEffect(() => {
    const handleLogout = () => {
      const empty = { dailyActivity: [], categoryActivity: [], streak: 0, longestStreak: 0, lastActiveDate: null, totalViewTime: 0 };
      setData(empty);
      localStorage.removeItem(STORAGE_KEY);
    };
    window.addEventListener('user-logout', handleLogout);
    return () => window.removeEventListener('user-logout', handleLogout);
  }, []);

  // Detect logout via AuthContext user transition (primary mechanism)
  useEffect(() => {
    if (prevUserRef.current !== null && user === null) {
      const empty = { dailyActivity: [], categoryActivity: [], streak: 0, longestStreak: 0, lastActiveDate: null, totalViewTime: 0 };
      setData(empty);
      localStorage.removeItem(STORAGE_KEY);
    }
    prevUserRef.current = user;
  }, [user]);

  const recordActivity = useCallback((category?: string) => {
    setData(prev => {
      const today = getToday();
      const newDaily = [...prev.dailyActivity];
      const dayIdx = newDaily.findIndex(d => d.date === today);
      if (dayIdx >= 0) newDaily[dayIdx] = { ...newDaily[dayIdx], count: newDaily[dayIdx].count + 1 };
      else newDaily.push({ date: today, count: 1 });

      const newCat = [...prev.categoryActivity];
      if (category) {
        const catIdx = newCat.findIndex(c => c.category === category);
        if (catIdx >= 0) newCat[catIdx] = { ...newCat[catIdx], count: newCat[catIdx].count + 1 };
        else newCat.push({ category, count: 1 });
      }

      // Update streak
      let newStreak = prev.streak;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (prev.lastActiveDate === null || prev.lastActiveDate === yesterdayStr) {
        if (prev.lastActiveDate !== today) newStreak = prev.streak + 1;
      } else if (prev.lastActiveDate !== today) {
        newStreak = 1;
      }

      const newLongest = Math.max(prev.longestStreak, newStreak);

      return {
        ...prev,
        dailyActivity: newDaily.slice(-30),
        categoryActivity: newCat,
        streak: newStreak,
        longestStreak: newLongest,
        lastActiveDate: today,
      };
    });
  }, []);

  const getStreak = useCallback(() => data.streak, [data.streak]);

  return (
    <StatsContext.Provider value={{
      dailyActivity: data.dailyActivity,
      categoryActivity: data.categoryActivity,
      streak: data.streak,
      longestStreak: data.longestStreak,
      totalViewTime: data.totalViewTime,
      recordActivity,
      getStreak,
    }}>
      {children}
    </StatsContext.Provider>
  );
}

export function useStats() {
  const ctx = useContext(StatsContext);
  if (!ctx) throw new Error('useStats must be inside StatsProvider');
  return ctx;
}
