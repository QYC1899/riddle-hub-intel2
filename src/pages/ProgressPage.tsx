import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { BarChart3, CheckCircle, Target, TrendingUp, Heart, Loader2, LogIn, Lock } from 'lucide-react';

export function ProgressPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { progress, getCompletedCount, getFavoritesCount } = useProgress();

  if (!user) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-sm mx-auto px-6 py-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
              <Lock className="w-7 h-7 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">需要登录</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">请先登录后查看学习进度</p>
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
  const [packs, setPacks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiStats, setApiStats] = useState<any>(null);

  useEffect(() => {
    Promise.all([api.getBooks(), api.getStats()]).then(([books, stats]) => {
      setPacks(books);
      setApiStats(stats);
      setLoading(false);
    });
  }, []);

  const completedCount = getCompletedCount();
  const favoritesCount = getFavoritesCount();
  const totalRiddles = apiStats?.totalQuestions || packs.reduce((s, p) => s + (p.riddleCount || p.count || 0), 0);
  const overallPct = totalRiddles > 0 ? Math.round((completedCount / totalRiddles) * 100) : 0;

  function countCompletedInPack(packId: string): number {
    let count = 0;
    for (const [id, p] of progress) {
      if (p.completed && id.startsWith(packId)) count++;
    }
    return count;
  }

  const packsByRange = packs.reduce((acc: Record<string, any[]>, pack) => {
    const range = pack.range || 'unknown';
    if (!acc[range]) acc[range] = [];
    acc[range].push(pack);
    return acc;
  }, {});

  const rangeColors: Record<string, string> = {
    '<200': '#3B82F6', '600': '#8B5CF6', '1000': '#10B981', '2000': '#F59E0B', '5000': '#EF4444',
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">学习进度</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              共 {packs.length} 个题库 · {totalRiddles.toLocaleString()} 题
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: '完成度', value: `${overallPct}%`, icon: Target, color: 'blue' },
            { label: '已完成', value: completedCount.toLocaleString(), icon: CheckCircle, color: 'green' },
            { label: '已收藏', value: favoritesCount.toLocaleString(), icon: Heart, color: 'red' },
            { label: '剩余', value: (totalRiddles - completedCount).toLocaleString(), icon: TrendingUp, color: 'amber' },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <s.icon className={`w-5 h-5 mb-3 text-${s.color}-500`} />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">{s.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Overall bar */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">总体进度</h2>
          <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
            <div className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all rounded-full"
              style={{ width: `${overallPct}%` }} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            已完成 {completedCount.toLocaleString()} / {totalRiddles.toLocaleString()} 题
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 gap-3">
            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
            <span className="text-gray-400">加载题库数据...</span>
          </div>
        ) : (
          Object.entries(packsByRange).sort().map(([range, rangePacks]) => (
            <div key={range} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{range}题系列</h2>
              <div className="space-y-3">
                {(rangePacks as any[]).map((pack: any) => {
                  const packCompleted = countCompletedInPack(pack.id);
                  const packTotal = pack.riddleCount || pack.count || 0;
                  const pct = packTotal > 0 ? Math.round((packCompleted / packTotal) * 100) : 0;
                  return (
                    <div key={pack.id} className="cursor-pointer" onClick={() => navigate(`/pack/${pack.id}`)}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[60%] hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                          {pack.name || pack.title}
                        </span>
                        <span className="text-xs text-gray-400">{packCompleted}/{packTotal.toLocaleString()}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: rangeColors[range] || pack.color || '#3B82F6' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
}
