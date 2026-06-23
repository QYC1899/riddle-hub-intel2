import { useEffect } from 'react';
import { useAchievements } from '../context/AchievementsContext';
import { useProgress } from '../context/ProgressContext';

export function AchievementToast() {
  const { newlyUnlocked, dismissNew, checkAchievements } = useAchievements();
  const { getCompletedCount, getFavoritesCount } = useProgress();

  useEffect(() => {
    checkAchievements(getCompletedCount(), getFavoritesCount(), 0);
  }, [getCompletedCount, getFavoritesCount, checkAchievements]);

  if (!newlyUnlocked) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-slide-up">
      <div className="bg-amber-50 dark:bg-amber-900/90 border border-amber-300 dark:border-amber-700 rounded-2xl shadow-xl p-4 flex items-center gap-4 max-w-sm">
        <span className="text-3xl">{newlyUnlocked.icon}</span>
        <div className="flex-1">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-0.5">🏆 成就解锁！</p>
          <p className="font-bold text-gray-900 dark:text-white">{newlyUnlocked.title}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{newlyUnlocked.description}</p>
        </div>
        <button type="button" onClick={dismissNew}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xl leading-none"
        >×</button>
      </div>
    </div>
  );
}
