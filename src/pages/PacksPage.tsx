import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, Zap, Gamepad2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { PackCard } from '../components/PackCard';
import { api } from '../lib/api';
import { AnimatedCounter } from '../components/dashboard/AnimatedCounter';

export function PacksPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [packs, setPacks] = useState<any[]>([]);

  useEffect(() => {
    // Clear cache to force reload with new colors
    api.clearCache();
    api.getBooks().then(books => {
      setPacks(books);
    });
  }, []);

  const packsByRange = packs.reduce((acc: Record<string, any[]>, pack) => {
    const range = pack.range || 'unknown';
    if (!acc[range]) acc[range] = [];
    acc[range].push(pack);
    return acc;
  }, {});

  const ranges = Object.keys(packsByRange).sort();
  const totalRiddles = packs.reduce((s: number, p: any) => s + (p.riddleCount || p.count || 0), 0);

  // Calculate stats for each range
  const rangeStats = ranges.map(range => {
    const rangePacks = packsByRange[range];
    const count = rangePacks.length;
    const total = rangePacks.reduce((sum: number, p: any) => sum + (p.riddleCount || p.count || 0), 0);
    const avgPerPack = count > 0 ? Math.round(total / count) : 0;
    return { range, count, total, avgPerPack };
  });

  const filter = (list: any[]) =>
    query
      ? list.filter((p: any) =>
          (p.name || p.title || '').toLowerCase().includes(query.toLowerCase()) ||
          (p.description || '').toLowerCase().includes(query.toLowerCase())
        )
      : list;

  const filteredPacksByRange = ranges.map((range: string) => ({
    range,
    packs: filter(packsByRange[range] || []),
  }));

  const noResults = filteredPacksByRange.every(r => r.packs.length === 0);

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">全部题库</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            共 {packs.length} 个题库 · {totalRiddles.toLocaleString()} 道谜题
          </p>
          <button
            type="button"
            onClick={() => navigate('/quiz?mode=random')}
            className="mb-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Gamepad2 className="w-4 h-4" />
            开始挑战
          </button>

          {/* Stats Overview */}
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">题库概览</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rangeStats.map(stat => (
                <div key={stat.range} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.range}题系列</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                    <AnimatedCounter value={stat.count} /> 册 × <AnimatedCounter value={stat.avgPerPack} />
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    共 <AnimatedCounter value={stat.total} /> 题
                  </p>
                </div>
              ))}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">合计</p>
                <p className="text-2xl font-bold text-blue-900 dark:text-blue-100 mb-1">
                  <AnimatedCounter value={totalRiddles} />
                </p>
                <p className="text-xs text-blue-600 dark:text-blue-400">道谜题</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="搜索题库..."
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
          />
        </div>

        {noResults ? (
          <p className="text-center py-16 text-gray-500 dark:text-gray-400">
            未找到与 "{query}" 相关的题库
          </p>
        ) : (
          <div className="space-y-10">
            {filteredPacksByRange.map(({ range, packs: rangePacks }) => {
              if (rangePacks.length === 0) return null;

              const is5000 = range === '5000';
              const Icon = is5000 ? Zap : BookOpen;
              const colorClass = is5000 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';

              return (
                <section key={range}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-8 h-8 rounded-lg ${colorClass} flex items-center justify-center`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {range}题系列
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {rangePacks.length} 个题库
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {rangePacks.map(pack => (
                      <PackCard key={pack.id} pack={pack} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
