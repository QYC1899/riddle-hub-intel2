import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { RiddleCard } from '../components/RiddleCard';
import { searchAllRiddles } from '../data/riddles';
import type { Riddle } from '../types';

const ITEMS_PER_PAGE = 20;

interface Props {
  mode: 'category' | 'tag';
}

export function CategoryPage({ mode }: Props) {
  const { category, tag } = useParams<{ category?: string; tag?: string }>();
  const navigate = useNavigate();
  const [riddles, setRiddles] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const key = decodeURIComponent(mode === 'category' ? (category ?? '') : (tag ?? ''));

  useEffect(() => {
    if (!key) return;
    setCurrentPage(1);
    setLoading(true);

    searchAllRiddles(key).then(all => {
      const filtered = all.filter(r =>
        mode === 'category' ? r.category === key : r.tags.includes(key)
      );
      setRiddles(filtered);
      setLoading(false);
    });
  }, [key, mode]);

  const totalPages = Math.ceil(riddles.length / ITEMS_PER_PAGE);
  const paginatedRiddles = riddles.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const label = mode === 'category' ? '分类' : '标签';

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate('/packs')}
            className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            返回题库
          </button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {label}：{key}
          </h1>
          {!loading && (
            <p className="text-gray-500 dark:text-gray-400">共 {riddles.length.toLocaleString()} 道谜题</p>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-gray-400">搜索中...</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 mb-6">
              {paginatedRiddles.map(riddle => (
                <RiddleCard key={riddle.id} riddle={riddle} compact />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-10 h-10 rounded-lg font-medium ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
