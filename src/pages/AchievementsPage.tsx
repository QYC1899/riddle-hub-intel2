import { useAchievements } from '../context/AchievementsContext';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Trophy, LogIn, Lock } from 'lucide-react';

export function AchievementsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { achievements, unlocked } = useAchievements();
  const { getCompletedCount, getFavoritesCount } = useProgress();

  if (!user) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-sm mx-auto px-6 py-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <Lock className="w-7 h-7 text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">需要登录</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">请先登录后查看成就</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all"
            >
              <LogIn className="w-4 h-4" />
              前往登录
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const completedCount = getCompletedCount();
  const favoritesCount = getFavoritesCount();
  const unlockedCount = unlocked.size;
  const totalCount = achievements.length;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center">
            <Trophy className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">成就系统</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              已解锁 {unlockedCount} / {totalCount} 个成就
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">成就进度</span>
            <span className="text-sm font-bold text-amber-600">{Math.round((unlockedCount / totalCount) * 100)}%</span>
          </div>
          <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-4">
            <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all"
              style={{ width: `${(unlockedCount / totalCount) * 100}%` }} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <p className="text-2xl font-bold text-blue-600">{completedCount.toLocaleString()}</p>
              <p className="text-xs text-gray-500">已完成题目</p>
            </div>
            <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
              <p className="text-2xl font-bold text-red-500">{favoritesCount.toLocaleString()}</p>
              <p className="text-xs text-gray-500">已收藏题目</p>
            </div>
          </div>
        </div>

        {/* Achievement grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map(ach => {
            const isUnlocked = unlocked.has(ach.id);
            let currentValue = 0;
            if (ach.type === 'completed') currentValue = completedCount;
            if (ach.type === 'favorites') currentValue = favoritesCount;
            const pct = Math.min(100, Math.round((currentValue / ach.requirement) * 100));

            return (
              <div key={ach.id} className={`rounded-2xl border p-5 transition-all ${
                isUnlocked
                  ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700 shadow-sm'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-70'
              }`}>
                <div className="flex items-start gap-3 mb-3">
                  <span className={`text-3xl ${isUnlocked ? '' : 'grayscale'}`}>{ach.icon}</span>
                  <div className="flex-1">
                    <h3 className={`font-bold text-sm ${isUnlocked ? 'text-amber-800 dark:text-amber-200' : 'text-gray-700 dark:text-gray-300'}`}>
                      {ach.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{ach.description}</p>
                  </div>
                  {isUnlocked && <span className="text-xs bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-200 px-2 py-0.5 rounded-full">已解锁</span>}
                </div>
                {!isUnlocked && (
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{currentValue.toLocaleString()} / {ach.requirement.toLocaleString()}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
