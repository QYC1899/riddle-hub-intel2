import { useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, Heart, TrendingUp, Target, BookOpen } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { packs } from '../data/packs';
import { getRiddleById } from '../data/riddles';

export function RightSidebar() {
  const navigate = useNavigate();
  const { getCompletedCount, getFavoritesCount, getRecentlyViewed } = useProgress();

  const completedCount = getCompletedCount();
  const favoritesCount = getFavoritesCount();
  const totalRiddles = packs.reduce((s, p) => s + p.riddleCount, 0);
  const pct = totalRiddles > 0 ? Math.round((completedCount / totalRiddles) * 100) : 0;

  const recentlyViewed = getRecentlyViewed().slice(0, 5);

  return (
    <div className="p-4 space-y-6">
      {/* Progress summary */}
      <div>
        <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          <TrendingUp className="w-4 h-4" />
          我的进度
        </h3>
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm text-gray-700 dark:text-gray-200">完成度</span>
            </div>
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{pct}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all"
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {completedCount.toLocaleString()} / {totalRiddles.toLocaleString()} 题
          </p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-green-50 dark:bg-green-900/30 rounded-xl p-3 text-center">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mx-auto mb-1" />
          <p className="text-xl font-bold text-green-600 dark:text-green-400">{completedCount}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">已完成</p>
        </div>
        <div className="bg-red-50 dark:bg-red-900/30 rounded-xl p-3 text-center">
          <Heart className="w-5 h-5 text-red-500 mx-auto mb-1" />
          <p className="text-xl font-bold text-red-500">{favoritesCount}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">已收藏</p>
        </div>
      </div>

      {/* Recently viewed */}
      {recentlyViewed.length > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            <Clock className="w-4 h-4" />
            最近浏览
          </h3>
          <div className="space-y-2">
            {recentlyViewed.map(item => {
              const riddle = getRiddleById(item.riddleId);
              return (
                <button
                  key={item.riddleId}
                  type="button"
                  onClick={() => navigate(
                    `/riddle/${item.riddleId}`,
                    riddle ? { state: { packId: riddle.packId } } : undefined
                  )}
                  className="w-full text-left p-3 rounded-lg bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <p className="text-sm text-gray-700 dark:text-gray-200 truncate">
                    {riddle?.question ?? item.riddleId}
                  </p>
                  {item.viewedAt && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(item.viewedAt).toLocaleDateString('zh-CN')}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Series stats */}
      <div>
        <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          <BookOpen className="w-4 h-4" />
          题库概览
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>2000题系列</span>
            <span className="font-medium">25 册 × 2,000</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-300">
            <span>5000题系列</span>
            <span className="font-medium">6 册 × 5,000</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
            <span>合计</span>
            <span>{totalRiddles.toLocaleString()} 题</span>
          </div>
        </div>
      </div>

      {/* Tip */}
      <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4">
        <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-200 mb-1">今日小贴士</h4>
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Ctrl+K 快速搜索 · 浏览过的题库会被缓存，搜索结果更全面
        </p>
      </div>
    </div>
  );
}
