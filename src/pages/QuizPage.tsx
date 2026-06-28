import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight, BookOpen, CheckCircle2, Clock, Flame, Heart, HelpCircle,
  Loader2, Play, RotateCcw, Shuffle, Sparkles, Target, Trophy, XCircle,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { api } from '../lib/api';
import { useProgress } from '../context/ProgressContext';
import { useStats } from '../context/StatsContext';
import type { Pack, Riddle } from '../types';

type QuizMode = 'classic' | 'random' | 'speed' | 'survival' | 'master';
type Difficulty = 'easy' | 'medium' | 'hard' | 'adaptive';
type Feedback = 'correct' | 'wrong' | 'timeout' | null;

interface QuizStats {
  score: number;
  correct: number;
  wrong: number;
  streak: number;
  bestStreak: number;
  lives: number;
  bonus: number;
}

const QUIZ_SIZE = 50;
const TIMER_SECONDS = 15;

const modeCards: Array<{
  id: QuizMode;
  label: string;
  desc: string;
  icon: typeof Target;
}> = [
  { id: 'classic', label: '经典模式', desc: '固定题库练习', icon: BookOpen },
  { id: 'random', label: '随机乱斗', desc: '多题库混合抽题', icon: Shuffle },
  { id: 'speed', label: '限时速答', desc: '每题 15 秒', icon: Clock },
  { id: 'survival', label: '生存模式', desc: '只有 3 条生命', icon: Heart },
  { id: 'master', label: '大师模式', desc: '高难度长题挑战', icon: Trophy },
];

const ranges = ['all', '<200', '600', '1000', '2000', '5000'];

function normalize(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[，。！？、,.!?;；:："'“”‘’（）()\s]/g, '');
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function makeHint(answer: string): string {
  const trimmed = answer.trim();
  if (!trimmed) return '暂无提示';
  return `${trimmed.slice(0, 1)}${'*'.repeat(Math.max(3, Math.min(6, trimmed.length - 1)))}`;
}

function getAdaptiveLabel(stats: QuizStats): string {
  if (stats.streak > 10) return '脑力燃烧模式';
  if (stats.wrong > 3) return '恢复练习模式';
  return '均衡难度';
}

async function loadQuestionsFromPack(pack: Pack, wanted: number): Promise<Riddle[]> {
  const total = pack.riddleCount || 20;
  const totalPages = Math.max(1, Math.ceil(total / 20));
  const pageSeeds = shuffle(Array.from({ length: totalPages }, (_, i) => i + 1)).slice(0, Math.ceil(wanted / 20) + 2);
  const batches = await Promise.all(pageSeeds.map(page => api.getQuestions(pack.id, page, 20)));
  return shuffle(batches.flatMap(batch => batch.questions)).slice(0, wanted);
}

export function QuizPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { markCompleted } = useProgress();
  const { recordActivity } = useStats();

  const [packs, setPacks] = useState<Pack[]>([]);
  const [mode, setMode] = useState<QuizMode>((searchParams.get('mode') as QuizMode) || 'classic');
  const [selectedRange, setSelectedRange] = useState(searchParams.get('range') || 'all');
  const [selectedPackId, setSelectedPackId] = useState(searchParams.get('pack') || '');
  const [difficulty, setDifficulty] = useState<Difficulty>('adaptive');
  const [timerEnabled, setTimerEnabled] = useState(searchParams.get('mode') === 'speed');

  const [questions, setQuestions] = useState<Riddle[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [started, setStarted] = useState(Boolean(searchParams.get('pack') || searchParams.get('mode') === 'random'));
  const [stats, setStats] = useState<QuizStats>({
    score: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    bestStreak: 0,
    lives: 3,
    bonus: 0,
  });

  useEffect(() => {
    api.getBooks().then(books => {
      setPacks(books);
      if (!selectedPackId && books[0]) setSelectedPackId(books[0].id);
    });
  }, [selectedPackId]);

  const filteredPacks = useMemo(() => {
    if (selectedRange === 'all') return packs;
    return packs.filter(pack => pack.range === selectedRange);
  }, [packs, selectedRange]);

  const current = questions[index] || null;
  const isFinished = started && questions.length > 0 && (index >= questions.length || stats.lives <= 0);
  const progressPct = questions.length > 0 ? Math.min(100, Math.round((index / questions.length) * 100)) : 0;
  const finalScore = stats.score + stats.bonus;
  const activeTimer = timerEnabled || mode === 'speed';

  const startQuiz = useCallback(async () => {
    if (packs.length === 0) return;
    setLoading(true);
    setError('');
    setStarted(true);
    setIndex(0);
    setAnswer('');
    setFeedback(null);
    setShowHint(false);
    setTimeLeft(TIMER_SECONDS);
    setStats({ score: 0, correct: 0, wrong: 0, streak: 0, bestStreak: 0, lives: 3, bonus: 0 });

    try {
      let sourcePacks = filteredPacks.length > 0 ? filteredPacks : packs;
      if (mode === 'classic' && selectedPackId) {
        const pack = packs.find(item => item.id === selectedPackId);
        if (pack) sourcePacks = [pack];
      }
      if (mode === 'master') {
        const masterPacks = packs.filter(pack => pack.range === '5000');
        if (masterPacks.length > 0) sourcePacks = masterPacks;
      }

      const sampledPacks = shuffle(sourcePacks).slice(0, mode === 'classic' ? 1 : 8);
      const perPack = Math.ceil(QUIZ_SIZE / sampledPacks.length);
      const loaded = (await Promise.all(sampledPacks.map(pack => loadQuestionsFromPack(pack, perPack)))).flat();
      let prepared = shuffle(loaded);

      if (difficulty === 'easy') prepared = prepared.sort((a, b) => a.question.length - b.question.length);
      if (difficulty === 'hard' || mode === 'master') prepared = prepared.sort((a, b) => b.question.length - a.question.length);

      const finalQuestions = prepared.slice(0, QUIZ_SIZE);
      if (finalQuestions.length === 0) throw new Error('这个测验来源暂时没有题目。');
      setQuestions(finalQuestions);
    } catch (err) {
      setError(err instanceof Error ? err.message : '测验启动失败，请换一个题库再试。');
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [difficulty, filteredPacks, mode, packs, selectedPackId]);

  useEffect(() => {
    if (started && packs.length > 0 && questions.length === 0 && !loading && !error) {
      startQuiz();
    }
  }, [error, loading, packs.length, questions.length, startQuiz, started]);

  const submitAnswer = useCallback((value: string, timedOut = false) => {
    if (!current || feedback || isFinished) return;

    const correct = !timedOut && normalize(value) === normalize(current.answer);
    setFeedback(correct ? 'correct' : timedOut ? 'timeout' : 'wrong');

    setStats(prev => {
      const nextStreak = correct ? prev.streak + 1 : 0;
      const streakBonus = correct && nextStreak > 0 && nextStreak % 5 === 0 ? nextStreak * 2 : 0;
      return {
        score: prev.score + (correct ? 10 : 0),
        correct: prev.correct + (correct ? 1 : 0),
        wrong: prev.wrong + (correct ? 0 : 1),
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        lives: mode === 'survival' && !correct ? Math.max(0, prev.lives - 1) : prev.lives,
        bonus: prev.bonus + streakBonus,
      };
    });

    if (correct) {
      markCompleted(current.id);
      recordActivity(current.category);
    }
  }, [current, feedback, isFinished, markCompleted, mode, recordActivity]);

  useEffect(() => {
    if (!activeTimer || !current || feedback || isFinished || loading) return;
    if (timeLeft <= 0) {
      submitAnswer('', true);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft(value => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [activeTimer, current, feedback, isFinished, loading, submitAnswer, timeLeft]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submitAnswer(answer);
  };

  const nextQuestion = () => {
    setIndex(value => value + 1);
    setAnswer('');
    setFeedback(null);
    setShowHint(false);
    setTimeLeft(TIMER_SECONDS);
  };

  const restart = () => {
    setQuestions([]);
    startQuiz();
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">挑战模式</p>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">脑筋急转弯挑战模式</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">看题 → 作答 → 计分 → 下一题</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/packs')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <BookOpen className="w-4 h-4" />
            浏览题库
          </button>
        </div>

        {!started || questions.length === 0 ? (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">选择测验来源</h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                {modeCards.map(card => {
                  const Icon = card.icon;
                  const active = mode === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setMode(card.id);
                        setTimerEnabled(card.id === 'speed');
                      }}
                      className={`text-left rounded-xl border p-4 transition-all ${
                        active
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-200'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300'
                      }`}
                    >
                      <Icon className="w-5 h-5 mb-3" />
                      <p className="font-semibold">{card.label}</p>
                      <p className="text-xs opacity-75 mt-1">{card.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">题目分类</span>
                  <select
                    value={selectedRange}
                    onChange={event => setSelectedRange(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-white"
                  >
                    {ranges.map(range => (
                      <option key={range} value={range}>{range === 'all' ? '全部分类' : `${range} 题系列`}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">指定题库</span>
                  <select
                    value={selectedPackId}
                    onChange={event => setSelectedPackId(event.target.value)}
                    disabled={mode !== 'classic'}
                    className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-white disabled:opacity-50"
                  >
                    {(filteredPacks.length > 0 ? filteredPacks : packs).slice(0, 200).map(pack => (
                      <option key={pack.id} value={pack.id}>{pack.name}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">难度</span>
                  <select
                    value={difficulty}
                    onChange={event => setDifficulty(event.target.value as Difficulty)}
                    className="mt-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-gray-900 dark:text-white"
                  >
                    <option value="adaptive">自适应</option>
                    <option value="easy">简单</option>
                    <option value="medium">普通</option>
                    <option value="hard">困难</option>
                  </select>
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-3">
                  <span>
                    <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">计时模式</span>
                    <span className="block text-xs text-gray-500">每题 15 秒</span>
                  </span>
                  <input
                    type="checkbox"
                    checked={timerEnabled || mode === 'speed'}
                    disabled={mode === 'speed'}
                    onChange={event => setTimerEnabled(event.target.checked)}
                    className="h-5 w-5 accent-blue-600"
                  />
                </label>
              </div>

              {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

              <button
                type="button"
                onClick={startQuiz}
                disabled={loading || packs.length === 0}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
                开始挑战
              </button>
            </section>

            <aside className="bg-gray-900 text-white rounded-2xl p-5">
              <div className="flex items-center gap-2 text-blue-200 mb-4">
                <Sparkles className="w-5 h-5" />
                <span className="font-semibold">挑战规则</span>
              </div>
              <div className="space-y-3 text-sm text-gray-200">
                <p>答对一题：+10 分。</p>
                <p>每达到 5 连对，会获得额外连击奖励。</p>
                <p>生存模式开局只有 3 条生命。</p>
                <p>提示会显示答案的第一个字。</p>
                <p>连对超过 10 题后会进入脑力燃烧模式。</p>
              </div>
            </aside>
          </div>
        ) : isFinished ? (
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <Trophy className="w-14 h-14 text-amber-500 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">挑战完成</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              最终得分：<span className="font-bold text-blue-600">{finalScore}</span>
            </p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
              {[
                ['得分', stats.score],
                ['奖励', stats.bonus],
                ['答对', stats.correct],
                ['答错', stats.wrong],
                ['最高连击', stats.bestStreak],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-gray-50 dark:bg-gray-900 p-4">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
                <RotateCcw className="w-5 h-5" />
                再玩一局
              </button>
              <button type="button" onClick={() => setStarted(false)} className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-900">
                更换模式
              </button>
            </div>
          </section>
        ) : current ? (
          <section className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="h-2 bg-gray-100 dark:bg-gray-900">
              <div className="h-full bg-blue-600 transition-all" style={{ width: `${progressPct}%` }} />
            </div>

            <div className="p-5 lg:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">第 {index + 1} / {questions.length} 题</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400">{current.packName} · {getAdaptiveLabel(stats)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {activeTimer && (
                    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${timeLeft <= 5 ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300'}`}>
                      <Clock className="w-4 h-4" />
                      {timeLeft}s
                    </span>
                  )}
                  {mode === 'survival' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1 font-semibold text-red-600 dark:bg-red-900/30">
                      <Heart className="w-4 h-4 fill-current" />
                      {stats.lives}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 font-semibold text-orange-600 dark:bg-orange-900/30">
                    <Flame className="w-4 h-4" />
                    {stats.streak}
                  </span>
                </div>
              </div>

              <div className={`rounded-2xl border p-6 mb-5 transition-all ${feedback === 'wrong' || feedback === 'timeout' ? 'animate-quiz-shake border-red-300 dark:border-red-800' : 'border-gray-200 dark:border-gray-700'}`}>
                <p className="text-2xl font-bold leading-relaxed text-gray-900 dark:text-white">
                  {current.question}
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  value={answer}
                  onChange={event => setAnswer(event.target.value)}
                  disabled={Boolean(feedback)}
                  placeholder="输入你的答案..."
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3 text-lg text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-70"
                />

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={!answer.trim() || Boolean(feedback)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    提交答案
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    disabled={Boolean(feedback)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-3 font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-900 disabled:opacity-50"
                  >
                    <HelpCircle className="w-5 h-5" />
                    提示
                  </button>
                </div>
              </form>

              {showHint && !feedback && (
                <div className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 text-amber-700 dark:text-amber-300">
                  提示：{makeHint(current.answer)}
                </div>
              )}

              {feedback && (
                <div className={`mt-5 rounded-2xl border p-5 animate-quiz-pop ${
                  feedback === 'correct'
                    ? 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-900/20'
                    : 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20'
                }`}>
                  {feedback === 'correct' && stats.streak >= 5 && (
                    <div className="pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 text-2xl animate-quiz-confetti">
                      ✦ ✧ ✦
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    {feedback === 'correct' ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className={`font-bold ${feedback === 'correct' ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
                        {feedback === 'correct' ? '回答正确' : feedback === 'timeout' ? '时间到' : '回答错误'}
                      </p>
                      <p className="mt-2 text-gray-700 dark:text-gray-200">
                        正确答案：<span className="font-bold">{current.answer}</span>
                      </p>
                      <button
                        type="button"
                        onClick={nextQuestion}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 font-semibold text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900"
                      >
                        下一题
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 border-t border-gray-200 dark:border-gray-700">
              {[
                ['得分', stats.score],
                ['答对', stats.correct],
                ['答错', stats.wrong],
                ['连击', stats.streak],
                ['奖励', stats.bonus],
              ].map(([label, value]) => (
                <div key={label} className="p-4 text-center border-r border-gray-200 last:border-r-0 dark:border-gray-700">
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </Layout>
  );
}
