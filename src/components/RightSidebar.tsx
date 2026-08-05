import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, TrendingUp, Target, BookOpen, Flame, Trophy, LogIn } from 'lucide-react';
import { api, getRecentlyViewed } from '../lib/api';
import { useProgress } from '../context/ProgressContext';
import { useStats } from '../context/StatsContext';
import { useAchievements } from '../context/AchievementsContext';
import { useAuth } from '../contexts/AuthContext';

export function RightSidebar() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [recentPacks, setRecentPacks] = useState<any[]>([]);
  const { getCompletedCount } = useProgress();
  const { streak } = useStats();
  const { getUnlockedCount, achievements } = useAchievements();

  useEffect(() => {
    api.getStats().then(setStats);
    const recentIds = getRecentlyViewed().slice(0, 5);
    if (recentIds.length > 0) {
      api.getBooks().then(books => {
        const recent = recentIds.map(id => books.find((b: any) => b.id === id)).filter(Boolean);
        setRecentPacks(recent);
      });
    }
  }, []);

  // Clear recently-viewed and progress display on logout
  useEffect(() => {
    const handleLogout = () => {
      setRecentPacks([]);
    };
    window.addEventListener('user-logout', handleLogout);
    return () => window.removeEventListener('user-logout', handleLogout);
  }, []);

  // Show login prompt when not authenticated
  if (!user) {
    return (
      <div className="p-4 flex flex-col items-center justify-center min-h-[200px]">
        <div className="text-center max-w-xs mx-auto px-4 py-8 rounded-2xl bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700">
          <LogIn className="w-10 h-10 mx-auto mb-3 text-gray-400 dark:text-gray-500" />
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">需要登录</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">登录后可查看学习进度、收藏和成就</p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            前往登录
          </button>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-4 flex items-center justify-center min-h-[200px]">
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completedCount = getCompletedCount();
  const totalQuestions = stats.totalQuestions || 515439;
  const completionPct = totalQuestions > 0 ? ((completedCount / totalQuestions) * 100).toFixed(1) : '0';

  return (
    <div className="p-4 space-y-6">
      {/* Streak */}
      {streak > 0 && (
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-2xl p-4 border border-orange-200 dark:border-orange-800">
          <div className="flex items-center gap-2 mb-1">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="font-bold text-orange-700 dark:text-orange-300 text-lg">{streak} 天</span>
          </div>
          <p className="text-xs text-orange-600 dark:text-orange-400">连续学习中！继续保持 🎯</p>
        </div>
      )}

      {/* Progress */}
      <div>
        <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          <TrendingUp className="w-4 h-4" />我的进度
        </h3>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-4 border border-blue-100 dark:border-blue-800">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm text-gray-700 dark:text-gray-200">完成度</span>
            </div>
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{completionPct}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all rounded-full"
              style={{ width: `${completionPct}%` }} />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {completedCount.toLocaleString()} / {totalQuestions.toLocaleString()} 题
          </p>
          <button type="button" onClick={() => navigate('/progress')}
            className="mt-2 text-xs text-blue-600 dark:text-blue-400 hover:underline">
            查看详情 →
          </button>
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          <Trophy className="w-4 h-4" />成就
        </h3>
        <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-100 dark:border-amber-800">
          <p className="text-sm font-semibold text-amber-800 dark:text-amber-200 mb-1">
            已解锁 {getUnlockedCount()} / {achievements.length}
          </p>
          <div className="flex gap-1 flex-wrap mb-2">
            {achievements.filter(a => a.unlockedAt).slice(0, 4).map(a => (
              <span key={a.id} title={a.title} className="text-xl">{a.icon}</span>
            ))}
          </div>
          <button type="button" onClick={() => navigate('/achievements')}
            className="text-xs text-amber-600 dark:text-amber-400 hover:underline">
            查看全部成就 →
          </button>
        </div>
      </div>

      {/* Recently viewed packs */}
      {recentPacks.length > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            <Clock className="w-4 h-4" />最近浏览
          </h3>
          <div className="space-y-2">
            {recentPacks.map((pack: any) => (
              <button key={pack.id} type="button" onClick={() => navigate(`/pack/${pack.id}`)}
                className="w-full flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors text-left"
              >
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: pack.color }} />
                <span className="text-xs text-gray-700 dark:text-gray-200 truncate flex-1">{pack.name || pack.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Series stats */}
      <div>
        <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          <BookOpen className="w-4 h-4" />题库概览
        </h3>
        <div className="space-y-2 text-sm">
          {Object.entries(stats.categories || {}).sort().map(([range, count]) => (
            <div key={range} className="flex justify-between text-gray-600 dark:text-gray-300 py-1 border-b border-gray-100 dark:border-gray-700 last:border-0">
              <span>{range}题系列</span>
              <span className="font-medium">{count as number} 册</span>
            </div>
          ))}
          <div className="flex justify-between font-semibold text-gray-900 dark:text-white pt-1">
            <span>合计</span>
            <span>{stats.totalQuestions.toLocaleString()} 题</span>
          </div>
        </div>
      </div>
    </div>
  );
}
