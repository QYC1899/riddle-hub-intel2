import { motion } from 'framer-motion';
import { Activity, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface DatabaseHealthProps {
  healthScore: number;
  metrics: {
    duplicateRate: number;
    missingAnswers: number;
    brokenPages: number;
    invalidData: number;
    unprocessedItems: number;
  };
}

export function DatabaseHealth({ healthScore, metrics }: DatabaseHealthProps) {
  const getHealthColor = (score: number) => {
    if (score >= 90) return 'text-green-600 dark:text-green-400';
    if (score >= 70) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getHealthBg = (score: number) => {
    if (score >= 90) return 'bg-green-100 dark:bg-green-900/30';
    if (score >= 70) return 'bg-yellow-100 dark:bg-yellow-900/30';
    return 'bg-red-100 dark:bg-red-900/30';
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">数据库健康状态</h3>
        <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600 dark:text-gray-400">健康评分</span>
          <span className={`text-2xl font-bold ${getHealthColor(healthScore)}`}>
            <AnimatedCounter value={healthScore} decimals={1} suffix="%" />
          </span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${healthScore}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={`h-full ${getHealthBg(healthScore)}`}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">重复率</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            <AnimatedCounter value={metrics.duplicateRate} decimals={2} suffix="%" />
          </p>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">缺失答案</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            <AnimatedCounter value={metrics.missingAnswers} />
          </p>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">损坏页面</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            <AnimatedCounter value={metrics.brokenPages} />
          </p>
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">未处理项</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            <AnimatedCounter value={metrics.unprocessedItems} />
          </p>
        </div>
      </div>
    </motion.div>
  );
}
