import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, BookOpen, Award, ArrowRight, Layers } from 'lucide-react';
import { Layout } from '../components/Layout';
import { PackCard } from '../components/PackCard';
import { packs } from '../data/packs';
import { useProgress } from '../context/ProgressContext';
import { useSearch } from '../context/SearchContext';

export function HomePage() {
  const navigate = useNavigate();
  const { getCompletedCount } = useProgress();
  const { open: openSearch } = useSearch();

  const packs2k = packs.filter(p => p.id.startsWith('2k-'));
  const packs5k = packs.filter(p => p.id.startsWith('5k-'));
  const totalRiddles = packs.reduce((s, p) => s + p.riddleCount, 0);
  const completedCount = getCompletedCount();

  const stats = [
    {
      label: '谜题总数',
      value: totalRiddles.toLocaleString(),
      icon: BookOpen,
      color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30',
    },
    {
      label: '题库数量',
      value: packs.length,
      icon: Layers,
      color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30',
    },
    {
      label: '已完成',
      value: completedCount.toLocaleString(),
      icon: Award,
      color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30',
    },
    {
      label: '完成进度',
      value: `${Math.round((completedCount / totalRiddles) * 100)}%`,
      icon: TrendingUp,
      color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30',
    },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            脑筋急转弯大全
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-6">
            收录 <span className="font-bold text-blue-600 dark:text-blue-400">{totalRiddles.toLocaleString()}</span> 道脑筋急转弯，
            分 <span className="font-bold">{packs.length}</span> 册整理，支持搜索、收藏、进度跟踪。
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button
              type="button"
              onClick={() => navigate('/packs')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
            >
              浏览题库
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl font-medium transition-colors"
            >
              <Search className="w-4 h-4" />
              搜索谜题
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {stats.map(s => (
            <div key={s.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${s.color}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{s.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* 2000题系列 preview */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              2000题系列
              <span className="ml-2 text-sm font-normal text-gray-500">25 册</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/packs')}
              className="text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium"
            >
              查看全部
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {packs2k.slice(0, 8).map(pack => <PackCard key={pack.id} pack={pack} />)}
          </div>
        </section>

        {/* 5000题系列 preview */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              5000题系列
              <span className="ml-2 text-sm font-normal text-gray-500">6 册</span>
            </h2>
            <button
              type="button"
              onClick={() => navigate('/packs')}
              className="text-blue-600 dark:text-blue-400 hover:underline text-sm font-medium"
            >
              查看全部
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {packs5k.map(pack => <PackCard key={pack.id} pack={pack} />)}
          </div>
        </section>

        {/* CTA */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-8 text-white">
          <h3 className="text-2xl font-bold mb-2">从第一册开始挑战</h3>
          <p className="text-blue-100 mb-6">
            2000道精选脑筋急转弯，难度由浅入深，跟踪你的学习进度。
          </p>
          <button
            type="button"
            onClick={() => navigate('/pack/2k-01')}
            className="px-6 py-3 bg-white text-blue-600 rounded-xl font-medium hover:bg-blue-50 transition-colors"
          >
            开始第一册 →
          </button>
        </div>
      </div>
    </Layout>
  );
}
