import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { RiddleCard } from '../components/RiddleCard';
import { useProgress } from '../context/ProgressContext';
import { loadRiddles, getRiddleById } from '../data/riddles';
import { packs } from '../data/packs';
import type { Riddle } from '../types';

export function FavoritesPage() {
  const navigate = useNavigate();
  const { progress } = useProgress();
  const [favorites, setFavorites] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(true);

  const favoriteIds = Array.from(progress.values())
    .filter(p => p.favorited)
    .map(p => p.riddleId);

  useEffect(() => {
    if (favoriteIds.length === 0) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    async function load() {
      setLoading(true);

      // First check cache
      const found: Riddle[] = [];
      const missingPackIds = new Set<string>();

      for (const id of favoriteIds) {
        const cached = getRiddleById(id);
        if (cached) {
          found.push(cached);
        } else {
          // Try to guess pack from ID
          const slug = id.replace(/-\d{4}$/, '');
          const m2k = slug.match(/^2000t-(\d+)$/);
          const m5k = slug.match(/^5000t-(\d+)$/);
          const ms2k = slug.match(/^2000(\d+)$/);
          const ms5k = slug.match(/^5000(\d+)$/);
          if (m2k) missingPackIds.add(`2k-${String(parseInt(m2k[1])).padStart(2, '0')}`);
          else if (m5k) missingPackIds.add(`5k-${String(parseInt(m5k[1])).padStart(2, '0')}`);
          else if (ms2k) missingPackIds.add(`2k-${ms2k[1].padStart(2, '0')}`);
          else if (ms5k) missingPackIds.add(`5k-${ms5k[1].padStart(2, '0')}`);
          else {
            // Search all packs
            for (const p of packs) missingPackIds.add(p.id);
          }
        }
      }

      // Load missing packs and search again
      await Promise.all(Array.from(missingPackIds).map(pid => loadRiddles(pid)));
      for (const id of favoriteIds) {
        if (!found.find(r => r.id === id)) {
          const r = getRiddleById(id);
          if (r && !found.find(x => x.id === r.id)) found.push(r);
        }
      }

      setFavorites(found);
      setLoading(false);
    }

    load();
  }, [favoriteIds.join(',')]);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Heart className="w-5 h-5 text-red-500" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">我的收藏</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 ml-[52px]">
            已收藏 {favoriteIds.length} 道谜题
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-gray-400">加载中...</p>
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">暂无收藏</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              点击谜题的心形图标将其收藏到这里
            </p>
            <button
              type="button"
              onClick={() => navigate('/packs')}
              className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
            >
              浏览题库
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {favorites.map(riddle => (
              <RiddleCard key={riddle.id} riddle={riddle} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
