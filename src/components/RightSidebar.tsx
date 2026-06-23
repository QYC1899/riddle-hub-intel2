import { useState, useEffect } from 'react';
import { Clock, TrendingUp, Target, BookOpen } from 'lucide-react';
import { api, getRecentlyViewed } from '../lib/api';

export function RightSidebar() {
  const [stats, setStats] = useState<any>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);

  useEffect(() => {
    api.getStats().then(data => setStats(data));
    setRecentlyViewed(getRecentlyViewed());
  }, []);

  if (!stats) {
    return (
      <div className="p-4">
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">加载中...</p>
      </div>
    );
  }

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
            <span className="text-lg font-bold text-blue-600 dark:text-blue-400">0%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all"
              style={{ width: '0%' }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            0 / {stats.totalQuestions.toLocaleString()} 题
          </p>
        </div>
      </div>

      {/* Recently viewed packs */}
      {recentlyViewed.length > 0 && (
        <div>
          <h3 className="flex items-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
            <Clock className="w-4 h-4" />
            最近浏览
          </h3>
          <div className="space-y-2">
            {recentlyViewed.slice(0, 5).map(packId => (
              <div key={packId} className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                <p className="text-sm text-gray-700 dark:text-gray-200 truncate">
                  {packId}
                </p>
              </div>
            ))}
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
          {Object.entries(stats.categories || {}).sort().map(([range, count]) => (
            <div key={range} className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>{range}题系列</span>
              <span className="font-medium">{count as number} 册</span>
            </div>
          ))}
          <div className="flex justify-between font-semibold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2 mt-2">
            <span>合计</span>
            <span>{stats.totalQuestions.toLocaleString()} 题</span>
          </div>
        </div>
      </div>
    </div>
  );
}
