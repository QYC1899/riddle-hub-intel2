import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, BookOpen, Award, ArrowRight, Layers, Search, Shuffle, Heart, Trophy, Gamepad2, Upload, FileText } from 'lucide-react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { useProgress } from '../context/ProgressContext';
import { useSearch } from '../context/SearchContext';
import { useStats } from '../context/StatsContext';
import { AnimatedCounter } from '../components/dashboard/AnimatedCounter';

export function HomePage() {
  const navigate = useNavigate();
  const { getCompletedCount, getFavoritesCount } = useProgress();
  const { open: openSearch } = useSearch();
  const { streak } = useStats();
  const [dynamicPacks, setDynamicPacks] = useState<any[]>([]);
  const [apiStats, setApiStats] = useState<any>(null);

  useEffect(() => {
    api.getBooks().then(books => setDynamicPacks(books));
    api.getStats().then(statsData => setApiStats(statsData));
  }, []);

  const totalRiddles = apiStats?.totalQuestions || 600000;
  const totalPacks = dynamicPacks.length || 1062;
  const completedCount = getCompletedCount();
  const favoritesCount = getFavoritesCount();
  const completionPct = totalRiddles > 0 ? Math.round((completedCount / totalRiddles) * 100) : 0;

  const stats = [
    { label: '谜题总数', value: totalRiddles.toLocaleString(), icon: BookOpen, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
    { label: '题库数量', value: totalPacks.toLocaleString(), icon: Layers, color: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30' },
    { label: '已收藏', value: favoritesCount.toLocaleString(), icon: Heart, color: 'text-red-500 bg-red-100 dark:bg-red-900/30' },
    { label: '学习进度', value: `${completionPct}%`, icon: TrendingUp, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
  ];

  const quickActions = [
    { label: '浏览题库', desc: `浏览${totalPacks}册题库`, icon: BookOpen, color: 'blue', action: () => navigate('/packs') },
    { label: '搜索谜题', desc: '全文搜索', icon: Search, color: 'indigo', action: openSearch },
    { label: '随机挑战', desc: '随机抽取谜题', icon: Shuffle, color: 'purple', action: () => navigate('/random') },
    { label: '挑战模式', desc: '主动回忆练习', icon: Gamepad2, color: 'cyan', action: () => navigate('/quiz?mode=random') },
    { label: '导入题目', desc: '模板导入器', icon: Upload, color: 'orange', action: () => navigate('/admin') },
    { label: '我的收藏', desc: `${favoritesCount}道已收藏`, icon: Heart, color: 'rose', action: () => navigate('/favorites') },
    { label: '学习进度', desc: `已完成${completedCount}道`, icon: Award, color: 'amber', action: () => navigate('/progress') },
    { label: '成就系统', desc: '解锁成就徽章', icon: Trophy, color: 'emerald', action: () => navigate('/achievements') },
    { label: '架构总结', desc: '全景架构概览', icon: Layers, color: 'teal', action: () => navigate('/construction-summary') },
    { label: '更新日志', desc: '查看版本更新', icon: FileText, color: 'gray', action: () => navigate('/changelog') },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-12 pt-4">
          {streak > 0 && (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-full text-sm font-medium mb-4 border border-orange-200 dark:border-orange-800">
              🔥 连续学习 {streak} 天！
            </div>
          )}
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
            <span className="text-blue-600 dark:text-blue-400">谜</span>
            <span className="mx-2">·</span>
            脑筋急转弯大全
          </h1>
              <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-2">
                收录 <span className="font-bold text-blue-600 dark:text-blue-400">{totalRiddles.toLocaleString()}</span> 道脑筋急转弯
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-500 mb-8">
                分 <span className="font-medium">{totalPacks}</span> 册整理 · 支持搜索、收藏、进度追踪
              </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button type="button" onClick={() => navigate('/packs')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors shadow-sm shadow-blue-200 dark:shadow-none"
            >
              浏览题库 <ArrowRight className="w-4 h-4" />
            </button>
            <button type="button" onClick={openSearch}
              className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl font-semibold transition-colors"
            >
              <Search className="w-4 h-4" />搜索谜题
            </button>
            <button type="button" onClick={() => navigate('/random')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-colors"
            >
              <Shuffle className="w-4 h-4" />随机挑战
            </button>
            <button type="button" onClick={() => navigate('/quiz?mode=random')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold transition-colors"
            >
              <Gamepad2 className="w-4 h-4" />开始挑战
            </button>
            <button type="button" onClick={() => navigate('/construction-summary')}
              className="inline-flex items-center gap-2 px-6 py-3 border border-teal-500/40 text-teal-600 dark:text-teal-400 bg-teal-500/10 hover:bg-teal-500/20 rounded-xl font-semibold transition-colors"
            >
              <Layers className="w-4 h-4" />架构总结
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map(s => (
            <div key={s.label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${s.color}`}>
                <s.icon className="w-6 h-6" />
              </div>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{s.value}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">快速开始</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {quickActions.map(action => (
              <button key={action.label} type="button" onClick={action.action}
                className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all text-left group"
              >
                <div className={`w-10 h-10 rounded-xl bg-${action.color}-100 dark:bg-${action.color}-900/30 flex items-center justify-center flex-shrink-0`}>
                  <action.icon className={`w-5 h-5 text-${action.color}-600 dark:text-${action.color}-400`} />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{action.label}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{action.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Categories overview */}
        {apiStats?.categories && (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">题库概览</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {Object.entries(apiStats.categories).sort().map(([range, count]) => {
                const colors: Record<string, string> = {
                  '<200': 'from-sky-400 to-blue-500', '600': 'from-violet-400 to-purple-500',
                  '1000': 'from-emerald-400 to-teal-500', '2000': 'from-orange-400 to-amber-500',
                  '5000': 'from-rose-400 to-pink-500', '700': 'from-cyan-400 to-blue-500',
                };
                const gradient = colors[range] || 'from-gray-400 to-gray-500';
                const rangeLabels: Record<string, string> = {
                  '<200': '<200', '600': '600', '1000': '1000', '2000': '2000', '5000': '5000', '700': '700',
                };
                const avgQuestions: Record<string, number> = {
                  '<200': 91, '600': 600, '1000': 1000, '2000': 2000, '5000': 5000, '700': 727,
                };
                const totalQuestions = (count as number) * (avgQuestions[range] || 100);
                return (
                  <button key={range} type="button" onClick={() => navigate('/packs')}
                    className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} text-white text-center hover:scale-105 transition-transform`}
                  >
                    <p className="text-2xl font-bold mb-1"><AnimatedCounter value={count as number} /></p>
                    <p className="text-sm font-medium opacity-90">{rangeLabels[range] || range}题系列</p>
                    <p className="text-xs opacity-75 mt-0.5">{count as number} 册 × {avgQuestions[range] || 100}</p>
                    <p className="text-xs opacity-75 mt-0.5">共 <AnimatedCounter value={totalQuestions} /> 题</p>
                  </button>
                );
              })}
            </div>
            {/* Total summary */}
            <div className="mt-4 p-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white text-center">
              <p className="text-sm opacity-90 mb-1">合计</p>
              <p className="text-4xl font-bold mb-1"><AnimatedCounter value={totalRiddles} /></p>
              <p className="text-sm opacity-90">道谜题</p>
            </div>
          </div>
        )}

        {/* CTA banner */}
        {dynamicPacks.length > 0 && (
          <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-8 text-white mb-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="text-2xl font-bold mb-2">从第一册开始挑战 🚀</h3>
                <p className="text-blue-100">
                  {dynamicPacks[0].riddleCount?.toLocaleString() || dynamicPacks[0].count?.toLocaleString()} 道精选脑筋急转弯，跟踪你的学习进度
                </p>
              </div>
              <button type="button" onClick={() => navigate(`/pack/${dynamicPacks[0].id}`)}
                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-colors flex-shrink-0"
              >
                开始第一册 →
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
