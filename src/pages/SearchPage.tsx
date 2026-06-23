import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, X, Loader2, Heart, Copy, Share2, BookOpen, CheckCircle, EyeOff, Eye } from 'lucide-react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { useProgress } from '../context/ProgressContext';
import { useDebounce } from '../hooks/useDebounce';
import type { Riddle } from '../types';

function highlightText(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part)
      ? <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 text-gray-900 dark:text-white rounded px-0.5">{part}</mark>
      : part
  );
}

function SearchResultCard({ riddle, query }: { riddle: Riddle; query: string }) {
  const navigate = useNavigate();
  const { toggleFavorite, markCompleted, isFavorite, isCompleted } = useProgress();
  const [showAnswer, setShowAnswer] = useState(false);
  const favorited = isFavorite(riddle.id);
  const completed = isCompleted(riddle.id);

  const handleCopy = async () => {
    const text = `谜题：${riddle.question}\n答案：${riddle.answer}`;
    await navigator.clipboard.writeText(text).catch(() => {});
  };

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/riddle/${riddle.id}`;
    if (navigator.share) {
      await navigator.share({ title: riddle.question, text: riddle.answer, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url).catch(() => {});
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all">
      <div className="p-5">
        {/* Pack info */}
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={() => navigate(`/pack/${riddle.packId}`)}
            className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-100 transition-colors"
          >
            <BookOpen className="w-3 h-3" />
            {riddle.packName}
          </button>
          {completed && (
            <span className="inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
              <CheckCircle className="w-3 h-3" />已完成
            </span>
          )}
        </div>

        {/* Question */}
        <button
          type="button"
          onClick={() => navigate(`/riddle/${riddle.id}`, { state: { packId: riddle.packId } })}
          className="block w-full text-left mb-4"
        >
          <p className="text-base font-medium text-gray-900 dark:text-white leading-relaxed hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            {highlightText(riddle.question, query)}
          </p>
        </button>

        {/* Answer area */}
        <div
          className={`rounded-lg p-3 mb-4 cursor-pointer transition-all ${
            showAnswer
              ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800'
              : 'bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-700 hover:border-blue-300'
          }`}
          onClick={() => setShowAnswer(s => !s)}
          role="button"
          tabIndex={0}
          onKeyDown={e => e.key === 'Enter' && setShowAnswer(s => !s)}
        >
          {showAnswer ? (
            <div className="flex items-center justify-between">
              <p className="text-emerald-700 dark:text-emerald-300 font-medium text-sm">
                {highlightText(riddle.answer, query)}
              </p>
              <EyeOff className="w-4 h-4 text-emerald-500 flex-shrink-0" />
            </div>
          ) : (
            <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500">
              <Eye className="w-4 h-4" />
              <span className="text-sm italic">点击显示答案</span>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => toggleFavorite(riddle.id)}
            className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              favorited
                ? 'border-red-300 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-red-300 hover:text-red-500'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favorited ? 'fill-current' : ''}`} />
            {favorited ? '已收藏' : '收藏'}
          </button>
          <button
            type="button"
            onClick={() => markCompleted(riddle.id)}
            disabled={completed}
            className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              completed
                ? 'border-green-300 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400'
                : 'border-gray-200 dark:border-gray-600 text-gray-500 hover:border-green-300 hover:text-green-600'
            }`}
          >
            <CheckCircle className="w-3.5 h-3.5" />
            {completed ? '已完成' : '标记完成'}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-blue-300 hover:text-blue-600 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            复制
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-purple-300 hover:text-purple-600 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            分享
          </button>
        </div>
      </div>
    </div>
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchType, setSearchType] = useState<'all' | 'question' | 'answer'>('all');
  const [selectedRange, setSelectedRange] = useState<string>('all');
  const debouncedQuery = useDebounce(query, 350);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); setHasSearched(false); return; }
    setLoading(true);
    setHasSearched(true);
    const found = await api.search(q.trim(), 100);
    let filtered = found;
    if (searchType === 'question') filtered = found.filter(r => r.question.toLowerCase().includes(q.toLowerCase()));
    if (searchType === 'answer') filtered = found.filter(r => r.answer.toLowerCase().includes(q.toLowerCase()));
    if (selectedRange !== 'all') filtered = filtered.filter(r => (r as any).range === selectedRange || r.packId.includes(selectedRange));
    setResults(filtered);
    setLoading(false);
  }, [searchType, selectedRange]);

  useEffect(() => {
    doSearch(debouncedQuery);
    if (debouncedQuery) setSearchParams({ q: debouncedQuery }, { replace: true });
    else setSearchParams({}, { replace: true });
  }, [debouncedQuery, doSearch]);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">搜索谜题</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">搜索题目、答案或来源题库</p>
        </div>

        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="输入关键词搜索谜题..."
            className="w-full pl-12 pr-12 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-blue-500 dark:focus:border-blue-500 transition-colors text-lg shadow-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setResults([]); setHasSearched(false); inputRef.current?.focus(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {(['all', 'question', 'answer'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSearchType(type)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  searchType === type
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {type === 'all' ? '全部' : type === 'question' ? '仅题目' : '仅答案'}
              </button>
            ))}
          </div>

          <select
            value={selectedRange}
            onChange={e => setSelectedRange(e.target.value)}
            className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-gray-300 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">全部系列</option>
            <option value="<200">&lt;200题系列</option>
            <option value="600">600题系列</option>
            <option value="1000">1000题系列</option>
            <option value="2000">2000题系列</option>
            <option value="5000">5000题系列</option>
          </select>
        </div>

        {/* Results */}
        {loading ? (
          <div className="flex flex-col items-center py-24 gap-4">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-gray-400">搜索中...</p>
          </div>
        ) : !hasSearched ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 mx-auto bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-6">
              <Search className="w-10 h-10 text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">开始搜索</h3>
            <p className="text-gray-400 text-sm max-w-xs mx-auto">输入关键词，在 515,439 道谜题中查找</p>
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 mx-auto bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-6">
              <Search className="w-10 h-10 text-gray-300 dark:text-gray-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">暂无结果</h3>
            <p className="text-gray-400 text-sm">未找到与 "{query}" 相关的谜题</p>
            <p className="text-xs text-gray-400 mt-2">搜索范围为已加载的题库，浏览更多题库可扩大搜索范围</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                找到 <span className="font-semibold text-gray-900 dark:text-white">{results.length}</span> 个结果
              </p>
            </div>
            <div className="space-y-4">
              {results.map(riddle => (
                <SearchResultCard key={riddle.id} riddle={riddle} query={query} />
              ))}
            </div>
            {results.length >= 100 && (
              <p className="text-center text-xs text-gray-400 mt-6 py-3">
                显示前100条结果，请缩小搜索范围查看更多
              </p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
