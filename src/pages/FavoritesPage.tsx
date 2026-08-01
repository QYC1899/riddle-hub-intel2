import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Loader2, Search, Download, Trash2, LogIn, Lock } from 'lucide-react';
import { Layout } from '../components/Layout';
import { RiddleCard } from '../components/RiddleCard';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../contexts/AuthContext';
import { loadRiddles, getRiddleById } from '../data/riddles';
import type { Riddle } from '../types';

function extractPackId(riddleId: string): string | null {
  const mPack = riddleId.match(/^(pack-\d+)-\d{4}$/);
  if (mPack) return mPack[1];
  const mLegacy = riddleId.match(/^([25]k-\d{2})-\d{4}$/);
  if (mLegacy) return mLegacy[1];
  return null;
}

function LoginGate() {
  const navigate = useNavigate();
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-sm mx-auto px-6 py-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
          <Lock className="w-7 h-7 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">需要登录</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">请先登录后查看收藏的谜题</p>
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
  );
}

export function FavoritesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { progress, toggleFavorite } = useProgress();
  const [favorites, setFavorites] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  if (!user) {
    return <Layout><LoginGate /></Layout>;
  }

  const favoriteIds = useMemo(
    () => Array.from(progress.values()).filter(p => p.favorited).map(p => p.riddleId),
    [progress]
  );

  useEffect(() => {
    if (favoriteIds.length === 0) { setFavorites([]); setLoading(false); return; }
    async function load() {
      setLoading(true);
      const missingPackIds = new Set<string>();
      for (const id of favoriteIds) {
        if (!getRiddleById(id)) {
          const packId = extractPackId(id);
          if (packId) missingPackIds.add(packId);
        }
      }
      await Promise.all(Array.from(missingPackIds).map(pid => loadRiddles(pid)));
      const found: Riddle[] = [];
      for (const id of favoriteIds) {
        const r = getRiddleById(id);
        if (r) found.push(r);
      }
      setFavorites(found);
      setLoading(false);
    }
    load();
  }, [favoriteIds]);

  const filtered = searchQuery
    ? favorites.filter(r =>
        r.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : favorites;

  const handleExport = () => {
    const data = filtered.map(r => ({ question: r.question, answer: r.answer, pack: r.packName }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'favorites.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Heart className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">我的收藏</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">已收藏 {favoriteIds.length} 道谜题</p>
            </div>
          </div>
          {favorites.length > 0 && (
            <button type="button" onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-gray-700 text-sm rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Download className="w-4 h-4" />导出
            </button>
          )}
        </div>

        {/* Search bar */}
        {favorites.length > 0 && (
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索收藏的谜题..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-gray-400">加载中...</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
            <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">暂无收藏</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm">点击谜题的心形图标将其收藏到这里</p>
            <button type="button" onClick={() => navigate('/packs')}
              className="text-blue-600 dark:text-blue-400 hover:underline text-sm">
              浏览题库
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">未找到匹配的收藏</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(riddle => (
              <div key={riddle.id} className="relative group">
                <RiddleCard riddle={riddle} />
                <button type="button" onClick={() => toggleFavorite(riddle.id)}
                  title="取消收藏"
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 bg-red-50 dark:bg-red-900/30 rounded-lg text-red-400 hover:text-red-600 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
