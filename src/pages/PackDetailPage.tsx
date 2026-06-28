import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, ChevronLeft, ChevronRight, Gamepad2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { RiddleCard } from '../components/RiddleCard';
import { api, addRecentlyViewed } from '../lib/api';
import type { Riddle } from '../types';

export function PackDetailPage() {
  const { packId } = useParams<{ packId: string }>();
  const navigate = useNavigate();

  const [pack, setPack] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{
    questions: Riddle[];
    total: number;
    page: number;
    totalPages: number;
  } | null>(null);

  useEffect(() => {
    if (!packId) return;
    setLoading(true);
    setPage(1);
    setData(null);

    api.getBooks().then(books => {
      const foundPack = books.find((p: any) => p.id === packId);
      console.log('Found pack:', foundPack);
      
      if (foundPack) {
        setPack(foundPack);
        addRecentlyViewed(packId);
        api.getQuestions(packId, 1, 20).then(result => {
          setData(result);
          setLoading(false);
        });
      } else {
        console.log('Pack not found for ID:', packId);
        setPack(null);
        setLoading(false);
      }
    });
  }, [packId]);

  useEffect(() => {
    if (packId && page > 1) {
      setPageLoading(true);
      api.getQuestions(packId, page, 20).then(result => {
        setData(result);
        setPageLoading(false);
      });
    }
  }, [packId, page]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!pack) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24 px-4">
          <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">题库未找到</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">您访问的题库不存在或已被删除</p>
          <button
            type="button"
            onClick={() => navigate('/packs')}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            返回题库列表
          </button>
        </div>
      </Layout>
    );
  }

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
            返回题库列表
          </button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
              style={{ backgroundColor: `${pack.color}18`, color: pack.color }}
            >
              {(pack.name || pack.title || '').match(/\d+/)?.[0]?.slice(-2) ?? (pack.name || pack.title || '?').charAt(0) ?? '?'}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{pack.name || pack.title || '题库'}</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{pack.description || `ID: ${packId}`}</p>
              <p className="text-sm font-medium mt-1" style={{ color: pack.color }}>
                {loading ? '加载中...' : `共 ${data?.total?.toLocaleString() || (pack as any).riddleCount?.toLocaleString() || (pack as any).count?.toLocaleString() || 0} 题`}
              </p>
            </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/quiz?mode=classic&pack=${packId}`)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Gamepad2 className="w-4 h-4" />
              开始挑战
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-gray-500 dark:text-gray-400">正在加载题目...</p>
          </div>
        ) : pageLoading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
            <p className="text-sm text-gray-500 dark:text-gray-400">正在加载第 {page} 页...</p>
          </div>
        ) : data && data.questions.length > 0 ? (
          <>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              第 {data.page} / {data.totalPages} 页 · 共 {data.total.toLocaleString()} 题
            </p>

            <div className="space-y-3 mb-6">
              {data.questions.map(riddle => (
                <RiddleCard key={riddle.id} riddle={riddle} />
              ))}
            </div>

            {data.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(data.page - 1)}
                  disabled={data.page === 1}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                  {data.page} / {data.totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => handlePageChange(data.page + 1)}
                  disabled={data.page === data.totalPages}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <p>暂无题目</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
