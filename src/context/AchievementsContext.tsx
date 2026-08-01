import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  requirement: number;
  type: 'completed' | 'favorites' | 'viewed' | 'streak';
  unlockedAt?: Date;
}

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: '初次挑战', description: '完成第一道谜题', icon: '🌱', requirement: 1, type: 'completed' },
  { id: 'ten', title: '小试牛刀', description: '完成10道谜题', icon: '⭐', requirement: 10, type: 'completed' },
  { id: 'fifty', title: '初学者', description: '完成50道谜题', icon: '🎯', requirement: 50, type: 'completed' },
  { id: 'hundred', title: '百题达人', description: '完成100道谜题', icon: '🏅', requirement: 100, type: 'completed' },
  { id: 'fivehundred', title: '思维猎手', description: '完成500道谜题', icon: '🦅', requirement: 500, type: 'completed' },
  { id: 'thousand', title: '谜语专家', description: '完成1000道谜题', icon: '🏆', requirement: 1000, type: 'completed' },
  { id: 'fivek', title: '谜题高手', description: '完成5000道谜题', icon: '💎', requirement: 5000, type: 'completed' },
  { id: 'tenk', title: '谜语大师', description: '完成10000道谜题', icon: '👑', requirement: 10000, type: 'completed' },
  { id: 'fav1', title: '心动收藏', description: '收藏10道谜题', icon: '❤️', requirement: 10, type: 'favorites' },
  { id: 'fav2', title: '收藏达人', description: '收藏50道谜题', icon: '💝', requirement: 50, type: 'favorites' },
  { id: 'view50', title: '好奇探索者', description: '浏览50道谜题', icon: '🔍', requirement: 50, type: 'viewed' },
  { id: 'view200', title: '博览群谜', description: '浏览200道谜题', icon: '📚', requirement: 200, type: 'viewed' },
];

const STORAGE_KEY = 'riddle-achievements';

interface AchievementsContextValue {
  achievements: Achievement[];
  unlocked: Set<string>;
  newlyUnlocked: Achievement | null;
  checkAchievements: (completedCount: number, favoritesCount: number, viewedCount: number) => void;
  dismissNew: () => void;
  getUnlockedCount: () => number;
}

const AchievementsContext = createContext<AchievementsContextValue | null>(null);

export function AchievementsProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState<Set<string>>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return new Set(JSON.parse(stored));
    return new Set<string>();
  });
  const [newlyUnlocked, setNewlyUnlocked] = useState<Achievement | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(unlocked)));
  }, [unlocked]);

  // Reset achievements when user logs out
  useEffect(() => {
    const handleLogout = () => {
      setUnlocked(new Set());
      setNewlyUnlocked(null);
      localStorage.removeItem(STORAGE_KEY);
    };
    window.addEventListener('user-logout', handleLogout);
    return () => window.removeEventListener('user-logout', handleLogout);
  }, []);

  const checkAchievements = useCallback((completedCount: number, favoritesCount: number, viewedCount: number) => {
    for (const ach of ACHIEVEMENTS) {
      if (unlocked.has(ach.id)) continue;
      let met = false;
      if (ach.type === 'completed' && completedCount >= ach.requirement) met = true;
      if (ach.type === 'favorites' && favoritesCount >= ach.requirement) met = true;
      if (ach.type === 'viewed' && viewedCount >= ach.requirement) met = true;
      if (met) {
        setUnlocked(prev => new Set([...prev, ach.id]));
        setNewlyUnlocked({ ...ach, unlockedAt: new Date() });
        break;
      }
    }
  }, [unlocked]);

  const dismissNew = useCallback(() => setNewlyUnlocked(null), []);
  const getUnlockedCount = useCallback(() => unlocked.size, [unlocked]);

  const achievementsWithState = ACHIEVEMENTS.map(a => ({
    ...a,
    unlockedAt: unlocked.has(a.id) ? new Date() : undefined,
  }));

  return (
    <AchievementsContext.Provider value={{ achievements: achievementsWithState, unlocked, newlyUnlocked, checkAchievements, dismissNew, getUnlockedCount }}>
      {children}
    </AchievementsContext.Provider>
  );
}

export function useAchievements() {
  const ctx = useContext(AchievementsContext);
  if (!ctx) throw new Error('useAchievements must be inside AchievementsProvider');
  return ctx;
}
