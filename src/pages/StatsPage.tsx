import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, TrendingUp, Eye, Heart, Flame, BookOpen, LogIn, Lock } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useProgress } from '../context/ProgressContext';
import { useStats } from '../context/StatsContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

function MiniBarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-1 h-24">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full bg-blue-500 dark:bg-blue-400 rounded-t-sm transition-all hover:bg-blue-600"
            style={{ height: `${(d.value / max) * 80}px`, minHeight: d.value > 0 ? '3px' : '0' }}
            title={`${d.label}: ${d.value}`}
          />
          <span className="text-xs text-gray-400 truncate w-full text-center" style={{ fontSize: '9px' }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function StatsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { progress, getCompletedCount, getFavoritesCount, getRecentlyViewed } = useProgress();
  const { dailyActivity, categoryActivity, streak, longestStreak } = useStats();
  const [apiStats, setApiStats] = useState<any>(null);

  useEffect(() => { api.getStats().then(setApiStats); }, []);

  if (!user) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-sm mx-auto px-6 py-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
              <Lock className="w-7 h-7 text-purple-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">需要登录</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">请先登录后查看学习统计</p>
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
  const viewedCount = Array.from(progress.values()).filter(p => p.viewedAt).length;
  const totalRiddles = apiStats?.totalQuestions || 515439;
  const completionPct = totalRiddles > 0 ? ((completedCount / totalRiddles) * 100).toFixed(2) : '0';

  // Build last 14 days activity
  const last14Days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const key = d.toISOString().split('T')[0];
    const label = `${d.getMonth() + 1}/${d.getDate()}`;
    const found = dailyActivity.find(a => a.date === key);
    return { label, value: found?.count || 0 };
  });

  // Top categories
  const topCategories = [...categoryActivity].sort((a, b) => b.count - a.count).slice(0, 6);
  const recentlyViewed = getRecentlyViewed().slice(0, 8);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">学习统计</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">你的学习数据概览</p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: '已完成', value: completedCount.toLocaleString(), icon: TrendingUp, color: 'blue', sub: `${completionPct}%` },
            { label: '已浏览', value: viewedCount.toLocaleString(), icon: Eye, color: 'indigo', sub: '道谜题' },
            { label: '已收藏', value: favoritesCount.toLocaleString(), icon: Heart, color: 'red', sub: '道谜题' },
            { label: '连续学习', value: `${streak}天`, icon: Flame, color: 'orange', sub: `最长${longestStreak}天` },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <s.icon className={`w-5 h-5 mb-3 text-${s.color}-500`} />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              <p className="text-xs text-gray-400 mt-1">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Activity chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">近14天活动</h2>
          {last14Days.some(d => d.value > 0) ? (
            <MiniBarChart data={last14Days} />
          ) : (
            <div className="h-24 flex items-center justify-center text-gray-400 text-sm">
              暂无活动数据，开始学习后将在此显示
            </div>
          )}
        </div>

        {/* Category activity */}
        {topCategories.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">分类活动</h2>
            <div className="space-y-3">
              {topCategories.map(cat => {
                const max = topCategories[0].count;
                return (
                  <div key={cat.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 dark:text-gray-300">{cat.category}</span>
                      <span className="font-medium text-gray-900 dark:text-white">{cat.count}</span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(cat.count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recently viewed */}
        {recentlyViewed.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-4">
              <Eye className="w-5 h-5 text-blue-500" />最近浏览
            </h2>
            <div className="space-y-2">
              {recentlyViewed.map(p => (
                <div key={p.riddleId} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <span className="text-sm text-gray-600 dark:text-gray-400 truncate">{p.riddleId}</span>
                  {p.viewedAt && (
                    <span className="text-xs text-gray-400 ml-3 flex-shrink-0">
                      {new Date(p.viewedAt).toLocaleDateString('zh-CN')}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DB Overview */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-4">
            <BookOpen className="w-5 h-5 text-emerald-500" />题库总览
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(apiStats?.categories || {}).sort().map(([range, count]) => (
              <div key={range} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{range}题系列</span>
                <span className="text-lg font-bold text-gray-900 dark:text-white">{count as number}册</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
