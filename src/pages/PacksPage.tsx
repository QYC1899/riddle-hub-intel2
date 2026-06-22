import { useState } from 'react';
import { Search, BookOpen, Zap } from 'lucide-react';
import { Layout } from '../components/Layout';
import { PackCard } from '../components/PackCard';
import { packs } from '../data/packs';

export function PacksPage() {
  const [query, setQuery] = useState('');

  const packs2k = packs.filter(p => p.id.startsWith('2k-'));
  const packs5k = packs.filter(p => p.id.startsWith('5k-'));
  const totalRiddles = packs.reduce((s, p) => s + p.riddleCount, 0);

  const filter = (list: typeof packs) =>
    query
      ? list.filter(p =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase())
        )
      : list;

  const filtered2k = filter(packs2k);
  const filtered5k = filter(packs5k);
  const noResults = filtered2k.length === 0 && filtered5k.length === 0;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">全部题库</h1>
          <p className="text-gray-500 dark:text-gray-400">
            共 {packs.length} 个题库 · {totalRiddles.toLocaleString()} 道谜题
          </p>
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
            {/* 2000题系列 */}
            {filtered2k.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      2000题系列
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {filtered2k.length} 个题库 · 每册 2,000 道
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filtered2k.map(pack => (
                    <PackCard key={pack.id} pack={pack} />
                  ))}
                </div>
              </section>
            )}

            {/* 5000题系列 */}
            {filtered5k.length > 0 && (
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      5000题系列
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {filtered5k.length} 个题库 · 每册 5,000 道
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filtered5k.map(pack => (
                    <PackCard key={pack.id} pack={pack} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
