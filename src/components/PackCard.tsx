import { Link } from 'react-router-dom';
import { Brain, Lightbulb, MessageSquare, Puzzle, Zap, ChevronRight } from 'lucide-react';
import type { Pack } from '../types';

const iconMap: Record<string, React.ElementType> = {
  Brain,
  Lightbulb,
  MessageSquare,
  Puzzle,
  Zap,
};

interface PackCardProps {
  pack: Pack;
  completedCount?: number;
}

export function PackCard({ pack, completedCount = 0 }: PackCardProps) {
  const IconComponent = iconMap[pack.icon] || Brain;
  const progress = pack.riddleCount > 0 ? (completedCount / pack.riddleCount) * 100 : 0;

  return (
    <Link
      to={`/pack/${pack.id}`}
      className="group block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all"
    >
      <div
        className="h-2"
        style={{ background: `linear-gradient(90deg, ${pack.color}, ${pack.color}88)` }}
      />
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${pack.color}15` }}
          >
            <IconComponent className="w-6 h-6" style={{ color: pack.color }} />
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
        </div>

        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {pack.name}
        </h3>

        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 line-clamp-2">
          {pack.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-gray-400">
            {pack.riddleCount.toLocaleString()} 道谜题
          </span>
          {progress > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-16 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(progress, 100)}%`,
                    backgroundColor: pack.color,
                  }}
                />
              </div>
              <span className="text-xs text-gray-500">{Math.round(progress)}%</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
