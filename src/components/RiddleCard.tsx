import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Heart, CheckCircle, EyeOff } from 'lucide-react';
import type { Riddle } from '../types';
import { useProgress } from '../context/ProgressContext';

interface RiddleCardProps {
  riddle: Riddle;
  showAnswer?: boolean;
  compact?: boolean;
  allowToggle?: boolean;
}

const difficultyColors = {
  easy: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  hard: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const difficultyLabels = { easy: '简单', medium: '中等', hard: '困难' };

export function RiddleCard({ riddle, showAnswer = false, compact = false, allowToggle = false }: RiddleCardProps) {
  const navigate = useNavigate();
  const { isCompleted, isFavorite, toggleFavorite, markCompleted } = useProgress();
  const completed = isCompleted(riddle.id);
  const favorited = isFavorite(riddle.id);
  const [localShowAnswer, setLocalShowAnswer] = useState(showAnswer);

  const goToRiddle = () => navigate(`/riddle/${riddle.id}`, { state: { packId: riddle.packId } });

  if (compact) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={goToRiddle}
        onKeyDown={e => e.key === 'Enter' && goToRiddle()}
        className="cursor-pointer p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700
                   hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm transition-all"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900 dark:text-white line-clamp-2">
              {riddle.question}
            </p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[riddle.difficulty]}`}>
                {difficultyLabels[riddle.difficulty]}
              </span>
              <span className="text-xs text-gray-400">{riddle.category}</span>
              {completed && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />}
              {favorited && <Heart className="w-4 h-4 text-red-500 fill-current flex-shrink-0" />}
            </div>
          </div>
          <Eye className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => navigate(`/category/${encodeURIComponent(riddle.category)}`)}
              className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {riddle.category}
            </button>
            <span className={`text-xs px-2 py-1 rounded-lg ${difficultyColors[riddle.difficulty]}`}>
              {difficultyLabels[riddle.difficulty]}
            </span>
            {riddle.tags.slice(0, 2).map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/tag/${encodeURIComponent(tag)}`)}
                className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
              >
                {tag}
              </button>
            ))}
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

        <button
          type="button"
          onClick={goToRiddle}
          className="block w-full text-left group mb-3"
        >
          <p className="text-gray-900 dark:text-white text-lg font-medium group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {riddle.question}
          </p>
        </button>

        <div
          className={`rounded-lg p-3 ${allowToggle && localShowAnswer ? 'bg-gray-100 dark:bg-gray-700' : 'bg-gray-50 dark:bg-gray-900/50'}`}
          onClick={allowToggle ? () => setLocalShowAnswer(!localShowAnswer) : undefined}
          role={allowToggle ? 'button' : undefined}
          tabIndex={allowToggle ? 0 : undefined}
        >
          {allowToggle && localShowAnswer ? (
            <p className="text-gray-900 dark:text-white font-medium">{riddle.answer}</p>
          ) : allowToggle ? (
            <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500 cursor-pointer">
              <EyeOff className="w-4 h-4" />
              <span className="text-sm italic">点击显示答案</span>
            </div>
          ) : showAnswer ? (
            <p className="text-gray-900 dark:text-white font-medium">{riddle.answer}</p>
          ) : (
            <div className="flex items-center gap-2 text-gray-400 dark:text-gray-500">
              <EyeOff className="w-4 h-4" />
              <span className="text-sm italic">点击题目查看详情</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <span className="text-xs text-gray-500 dark:text-gray-400">{riddle.packName}</span>
          <div className="flex items-center gap-2">
            {completed ? (
              <span className="flex items-center gap-1 text-sm text-green-600 dark:text-green-400">
                <CheckCircle className="w-4 h-4" />
                已解决
              </span>
            ) : (
              <button
                type="button"
                onClick={() => markCompleted(riddle.id)}
                className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-400 transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                标记完成
              </button>
            )}
            <button
              type="button"
              onClick={goToRiddle}
              className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline"
            >
              <Eye className="w-4 h-4" />
              查看
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
