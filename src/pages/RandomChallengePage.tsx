import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, RefreshCw, Eye, EyeOff, Heart, CheckCircle, ArrowLeft, Flame } from 'lucide-react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { useProgress } from '../context/ProgressContext';
import { useStats } from '../context/StatsContext';
import type { Riddle } from '../types';

export function RandomChallengePage() {
  const navigate = useNavigate();
  const { toggleFavorite, markCompleted, isFavorite, isCompleted } = useProgress();
  const { streak, recordActivity } = useStats();

  const [packs, setPacks] = useState<any[]>([]);
  const [currentRiddle, setCurrentRiddle] = useState<Riddle | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [sessionStreak, setSessionStreak] = useState(0);
  const [selectedRange, setSelectedRange] = useState<string>('all');
  const [history, setHistory] = useState<Riddle[]>([]);

  useEffect(() => {
    api.getBooks().then(books => { setPacks(books); });
  }, []);

  const getRandomRiddle = useCallback(async () => {
    if (packs.length === 0) return;
    setLoading(true);
    setShowAnswer(false);
    try {
      const filtered = selectedRange === 'all' ? packs : packs.filter((p: any) => p.range === selectedRange);
      const randomPack = filtered[Math.floor(Math.random() * filtered.length)];
      const total = randomPack.riddleCount || randomPack.count || 20;
      const randomPage = Math.floor(Math.random() * Math.ceil(total / 20)) + 1;
      const result = await api.getQuestions(randomPack.id, randomPage, 20);
      if (result.questions.length > 0) {
        const randomRiddle = result.questions[Math.floor(Math.random() * result.questions.length)];
        setCurrentRiddle(randomRiddle);
        setHistory(prev => [randomRiddle, ...prev].slice(0, 5));
        recordActivity(randomRiddle.category);
      }
    } finally { setLoading(false); }
  }, [packs, selectedRange, recordActivity]);

  useEffect(() => { if (packs.length > 0 && !currentRiddle) getRandomRiddle(); }, [packs]);

  const handleNext = () => { setSessionCount(c => c + 1); getRandomRiddle(); };
  const handleMark = async () => {
    if (!currentRiddle) return;
    await markCompleted(currentRiddle.id);
    setSessionStreak(s => s + 1);
  };

  const favorited = currentRiddle ? isFavorite(currentRiddle.id) : false;
  const completed = currentRiddle ? isCompleted(currentRiddle.id) : false;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button type="button" onClick={() => navigate('/')} className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-4 h-4" />返回
          </button>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-500">{sessionStreak}</p>
              <p className="text-xs text-gray-500">本局连击</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{sessionCount}</p>
              <p className="text-xs text-gray-500">本局数量</p>
            </div>
            <div className="flex items-center gap-1.5 bg-orange-50 dark:bg-orange-900/20 px-3 py-1.5 rounded-full">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-bold text-orange-600">{streak}天连续</span>
            </div>
          </div>
        </div>

        {/* Range filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(['all', '<200', '600', '1000', '2000', '5000'] as const).map(r => (
            <button key={r} type="button" onClick={() => setSelectedRange(r)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                selectedRange === r ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-400'
              }`}>
              {r === 'all' ? '随机系列' : `${r}题`}
            </button>
          ))}
        </div>

        {/* Main card */}
        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <p className="text-gray-500">抽取谜题中...</p>
          </div>
        ) : currentRiddle ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-1" />
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full">
                  <Zap className="w-3 h-3" />随机挑战
                </span>
                <button type="button" onClick={() => toggleFavorite(currentRiddle.id)}
                  className={`p-2 rounded-xl transition-colors ${favorited ? 'text-red-500 bg-red-50 dark:bg-red-900/30' : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'}`}>
                  <Heart className={`w-5 h-5 ${favorited ? 'fill-current' : ''}`} />
                </button>
              </div>

              <p className="text-2xl font-bold text-gray-900 dark:text-white leading-relaxed mb-8">
                {currentRiddle.question}
              </p>

              {/* Answer reveal */}
              <button type="button" onClick={() => setShowAnswer(s => !s)}
                className={`w-full p-5 rounded-xl border-2 border-dashed transition-all mb-6 flex items-center justify-center gap-3 text-lg font-medium ${
                  showAnswer
                    ? 'border-green-400 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300'
                    : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:border-blue-400'
                }`}>
                {showAnswer ? (
                  <><EyeOff className="w-5 h-5" />{currentRiddle.answer}</>
                ) : (
                  <><Eye className="w-5 h-5" />点击显示答案</>
                )}
              </button>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <button type="button" onClick={handleMark} disabled={completed}
                  className={`flex-1 py-3 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 ${
                    completed ? 'bg-green-100 text-green-600 dark:bg-green-900/30 cursor-default' : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}>
                  <CheckCircle className="w-5 h-5" />
                  {completed ? '已完成' : '标记完成'}
                </button>
                <button type="button" onClick={handleNext}
                  className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center justify-center gap-2 transition-colors">
                  <RefreshCw className="w-5 h-5" />下一题
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <button type="button" onClick={getRandomRiddle}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg flex items-center gap-3 mx-auto">
              <Zap className="w-6 h-6" />开始随机挑战
            </button>
          </div>
        )}

        {/* History */}
        {history.length > 1 && (
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">最近题目</h3>
            <div className="space-y-2">
              {history.slice(1).map((r, i) => (
                <div key={`${r.id}-${i}`} className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-400 truncate">
                  {r.question}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
