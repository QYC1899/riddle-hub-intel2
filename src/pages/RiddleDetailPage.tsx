import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft, Heart, CheckCircle, Lightbulb, Tag,
  Folder, ChevronLeft, ChevronRight, Eye, EyeOff, Loader2,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { loadRiddles, getRiddleById } from '../data/riddles';
import { useProgress } from '../context/ProgressContext';
import type { Riddle } from '../types';

const difficultyColors: Record<Riddle['difficulty'], string> = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};
const difficultyLabels: Record<Riddle['difficulty'], string> = {
  easy: '简单', medium: '中等', hard: '困难',
};

// Extract packId from a riddle ID (e.g. "2000t-1-0001" → "2k-01")
function guessPackId(riddleId: string): string {
  const slug = riddleId.replace(/-\d{4}$/, '');
  const m2k = slug.match(/^2000t-(\d+)$/);
  if (m2k) return `2k-${String(parseInt(m2k[1])).padStart(2, '0')}`;
  const m5k = slug.match(/^5000t-(\d+)$/);
  if (m5k) return `5k-${String(parseInt(m5k[1])).padStart(2, '0')}`;
  const ms2k = slug.match(/^2000(\d+)$/);
  if (ms2k) return `2k-${ms2k[1].padStart(2, '0')}`;
  const ms5k = slug.match(/^5000(\d+)$/);
  if (ms5k) return `5k-${ms5k[1].padStart(2, '0')}`;
  return 'misc';
}

export function RiddleDetailPage() {
  const { riddleId } = useParams<{ riddleId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [riddle, setRiddle] = useState<Riddle | null>(null);
  const [siblings, setSiblings] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const { markCompleted, markViewed, toggleFavorite, isCompleted, isFavorite } = useProgress();

  useEffect(() => {
    if (!riddleId) return;
    const id = riddleId; // capture for TS narrowing inside async closure
    setShowAnswer(false);
    setShowHint(false);

    async function load() {
      setLoading(true);

      // 1. Check if already in cache
      const cached = getRiddleById(id);
      if (cached) {
        const sibs = await loadRiddles(cached.packId);
        setRiddle(cached);
        setSiblings(sibs);
        markViewed(id);
        setLoading(false);
        return;
      }

      // 2. Guess pack from navigation state or from riddle ID pattern
      const statePackId = (location.state as { packId?: string } | null)?.packId;
      const targetPackId = statePackId || guessPackId(id);

      const sibs = await loadRiddles(targetPackId);
      const found = sibs.find(r => r.id === id);

      if (found) {
        setRiddle(found);
        setSiblings(sibs);
        markViewed(id);
      } else {
        setRiddle(null);
        setSiblings([]);
      }

      setLoading(false);
    }

    load();
  }, [riddleId]);

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
          <p className="text-gray-500 dark:text-gray-400">加载谜题中...</p>
        </div>
      </Layout>
    );
  }

  if (!riddle) {
    return (
      <Layout>
        <div className="text-center py-24">
          <p className="text-xl font-bold text-gray-900 dark:text-white mb-4">谜题未找到</p>
          <button
            type="button"
            onClick={() => navigate('/packs')}
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            返回题库列表
          </button>
        </div>
      </Layout>
    );
  }

  const currentIndex = siblings.findIndex(r => r.id === riddle.id);
  const prevRiddle = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextRiddle = currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;
  const completed = isCompleted(riddle.id);
  const favorited = isFavorite(riddle.id);

  const goToRiddle = (r: Riddle) =>
    navigate(`/riddle/${r.id}`, { state: { packId: r.packId } });

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Back */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate(`/pack/${riddle.packId}`)}
            className="inline-flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            返回 {riddle.packName}
          </button>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => navigate(`/pack/${riddle.packId}`)}
                  className="inline-flex items-center gap-1 text-sm px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <Folder className="w-3 h-3" />
                  {riddle.packName}
                </button>
                <span className={`text-sm px-3 py-1.5 rounded-lg ${difficultyColors[riddle.difficulty]}`}>
                  {difficultyLabels[riddle.difficulty]}
                </span>
                <span className="text-sm px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                  {riddle.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => toggleFavorite(riddle.id)}
                className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                  favorited
                    ? 'text-red-500 bg-red-50 dark:bg-red-900/30'
                    : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30'
                }`}
              >
                <Heart className={`w-5 h-5 ${favorited ? 'fill-current' : ''}`} />
              </button>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {riddle.question}
            </h1>

            {riddle.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {riddle.tags.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => navigate(`/tag/${encodeURIComponent(tag)}`)}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </button>
                ))}
              </div>
            )}

            {siblings.length > 0 && (
              <p className="text-xs text-gray-400 dark:text-gray-500">
                第 {currentIndex + 1} 题（共 {siblings.length.toLocaleString()} 题）
              </p>
            )}
          </div>

          {/* Body */}
          <div className="p-6">
            {/* Hint */}
            {riddle.hint && !showAnswer && (
              <div className="mb-6">
                <button
                  type="button"
                  onClick={() => setShowHint(h => !h)}
                  className="inline-flex items-center gap-2 text-amber-600 dark:text-amber-400 hover:underline text-sm"
                >
                  <Lightbulb className="w-4 h-4" />
                  {showHint ? '隐藏提示' : '需要提示？'}
                </button>
                {showHint && (
                  <div className="mt-2 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-900">
                    <p className="text-amber-800 dark:text-amber-200 text-sm">{riddle.hint}</p>
                  </div>
                )}
              </div>
            )}

            {/* Reveal toggle */}
            <div className="mb-6">
              <button
                type="button"
                onClick={() => setShowAnswer(a => !a)}
                className={`w-full p-4 rounded-xl border-2 border-dashed transition-all flex items-center justify-center gap-2 ${
                  showAnswer
                    ? 'border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20'
                    : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 hover:border-blue-400'
                }`}
              >
                {showAnswer ? (
                  <>
                    <EyeOff className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <span className="font-medium text-green-700 dark:text-green-300">隐藏答案</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    <span className="font-medium text-gray-600 dark:text-gray-300">查看答案</span>
                  </>
                )}
              </button>
            </div>

            {showAnswer && (
              <div className="mb-6 p-5 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-200 dark:border-green-800">
                <p className="text-xs font-semibold text-green-700 dark:text-green-300 mb-2">答案</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{riddle.answer}</p>
                {riddle.explanation && (
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {riddle.explanation}
                  </p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              {completed ? (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium">
                  <CheckCircle className="w-5 h-5" />
                  已解决！
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => markCompleted(riddle.id)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  标记完成
                </button>
              )}

              <div className="flex items-center gap-2">
                {prevRiddle && (
                  <button
                    type="button"
                    onClick={() => goToRiddle(prevRiddle)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    上一题
                  </button>
                )}
                {nextRiddle && (
                  <button
                    type="button"
                    onClick={() => goToRiddle(nextRiddle)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                  >
                    下一题
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
