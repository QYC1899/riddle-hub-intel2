import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Filter, X, Loader2 } from 'lucide-react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Layout } from '../components/Layout';
import { RiddleCard } from '../components/RiddleCard';
import { packs } from '../data/packs';
import { loadRiddles } from '../data/riddles';
import type { Riddle } from '../types';

const difficultyLabels: Record<Riddle['difficulty'], string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

export function PackDetailPage() {
  const { packId } = useParams<{ packId: string }>();
  const navigate = useNavigate();

  const [riddles, setRiddles] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(true);
  const [difficulty, setDifficulty] = useState<Riddle['difficulty'] | ''>('');
  const [category, setCategory] = useState('');

  const pack = packs.find(p => p.id === packId);

  useEffect(() => {
    if (!packId) return;
    setLoading(true);
    setRiddles([]);
    loadRiddles(packId).then(r => {
      setRiddles(r);
      setLoading(false);
    });
  }, [packId]);

  const filtered = useMemo(() => {
    let r = riddles;
    if (difficulty) r = r.filter(x => x.difficulty === difficulty);
    if (category) r = r.filter(x => x.category === category);
    return r;
  }, [riddles, difficulty, category]);

  const categories = useMemo(() => {
    const cats = new Set(riddles.map(r => r.category));
    return Array.from(cats).sort();
  }, [riddles]);

  const hasFilters = difficulty || category;

  // ── Virtual scroll ──────────────────────────────────────────────────────────
  const parentRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 96,
    overscan: 8,
  });

  if (!pack) {
    return (
      <Layout>
        <div className="text-center py-24">
          <p className="text-xl font-bold text-gray-900 dark:text-white mb-4">题库未找到</p>
          <button onClick={() => navigate('/packs')} className="text-blue-600 dark:text-blue-400 hover:underline">
            返回题库列表
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate('/packs')}
            className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            返回题库列表
          </button>

          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold flex-shrink-0"
              style={{ backgroundColor: `${pack.color}18`, color: pack.color }}
            >
              {pack.name.match(/\d+/)?.[0]?.slice(-2) ?? pack.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{pack.name}</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{pack.description}</p>
              <p className="text-sm font-medium mt-1" style={{ color: pack.color }}>
                {loading
                  ? '加载中...'
                  : `已加载 ${riddles.length.toLocaleString()} 题`}
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">筛选</span>
            {hasFilters && (
              <button
                type="button"
                onClick={() => { setDifficulty(''); setCategory(''); }}
                className="ml-auto inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                <X className="w-3 h-3" /> 清除
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <select
              value={difficulty}
              onChange={e => setDifficulty(e.target.value as Riddle['difficulty'] | '')}
              className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white outline-none"
            >
              <option value="">全部难度</option>
              {(Object.entries(difficultyLabels) as [Riddle['difficulty'], string][]).map(([v, label]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              disabled={categories.length === 0}
              className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white outline-none disabled:opacity-50"
            >
              <option value="">全部分类</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Count bar */}
        {!loading && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            显示 {filtered.length.toLocaleString()} / {riddles.length.toLocaleString()} 题
          </p>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-gray-500 dark:text-gray-400">正在加载题目...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-500 dark:text-gray-400">
            <p>暂无符合条件的谜题</p>
          </div>
        ) : (
          // Virtual scroll container — fixed height, scrollable
          <div
            ref={parentRef}
            className="h-[calc(100vh-380px)] min-h-[400px] overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
          >
            <div
              style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}
            >
              {rowVirtualizer.getVirtualItems().map(virtualRow => {
                const riddle = filtered[virtualRow.index];
                return (
                  <div
                    key={riddle.id}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                    className="p-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                  >
                    <RiddleCard riddle={riddle} compact />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
