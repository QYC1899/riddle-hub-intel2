import { Layout } from '../components/Layout';
import { useProgress } from '../context/ProgressContext';
import { packs } from '../data/packs';
import { BarChart3, CheckCircle, Target, TrendingUp, Heart } from 'lucide-react';

export function ProgressPage() {
  const { progress, getCompletedCount, getFavoritesCount } = useProgress();

  const completedCount = getCompletedCount();
  const favoritesCount = getFavoritesCount();
  const totalRiddles = packs.reduce((s, p) => s + p.riddleCount, 0);
  const overallPct = totalRiddles > 0 ? Math.round((completedCount / totalRiddles) * 100) : 0;

  // Per-pack: count completed based on progress Map (IDs that match pack prefix)
  function countCompletedInPack(packId: string): number {
    let count = 0;
    for (const [, p] of progress) {
      if (p.completed && p.riddleId.startsWith(packId.replace('-', ''))) count++;
    }
    return count;
  }

  const packs2k = packs.filter(p => p.id.startsWith('2k-'));
  const packs5k = packs.filter(p => p.id.startsWith('5k-'));

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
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
            { label: '已完成', value: completedCount, icon: CheckCircle, color: 'green' },
            { label: '已收藏', value: favoritesCount, icon: Heart, color: 'red' },
            { label: '剩余', value: totalRiddles - completedCount, icon: TrendingUp, color: 'amber' },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <s.icon className={`w-5 h-5 mb-3 text-${s.color}-500`} />
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {typeof s.value === 'number' ? s.value.toLocaleString() : s.value}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Overall bar */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">总体进度</h2>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-2">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            已完成 {completedCount.toLocaleString()} / {totalRiddles.toLocaleString()} 题
          </p>
        </div>

        {/* Per-series breakdown */}
        {[
          { label: '2000题系列', list: packs2k, accent: '#3B82F6' },
          { label: '5000题系列', list: packs5k, accent: '#F59E0B' },
        ].map(({ label, list, accent }) => (
          <div key={label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{label}</h2>
            <div className="space-y-3">
              {list.map(pack => {
                const completed = countCompletedInPack(pack.id);
                const pct = pack.riddleCount > 0
                  ? Math.round((completed / pack.riddleCount) * 100)
                  : 0;
                return (
                  <div key={pack.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-[60%]">
                        {pack.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {completed}/{pack.riddleCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: pack.color || accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}
