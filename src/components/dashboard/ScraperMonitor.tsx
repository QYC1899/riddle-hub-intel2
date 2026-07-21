import { motion } from 'framer-motion';
import { Activity, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface ScraperMonitorProps {
  pagesCrawled: number;
  successful: number;
  failed: number;
  progress: number;
  logs: Array<{ time: string; message: string; type: 'success' | 'error' | 'info' }>;
}

export function ScraperMonitor({ pagesCrawled, successful, failed, progress, logs }: ScraperMonitorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">爬虫监控</h3>
        <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400" />
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">已爬取</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            <AnimatedCounter value={pagesCrawled} />
          </p>
        </div>

        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">成功</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            <AnimatedCounter value={successful} />
          </p>
        </div>

        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">失败</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            <AnimatedCounter value={failed} />
          </p>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
            <span className="text-sm text-gray-600 dark:text-gray-400">爬取进度</span>
          </div>
          <span className="text-sm font-semibold text-gray-900 dark:text-white">
            <AnimatedCounter value={progress} decimals={1} suffix="%" />
          </span>
        </div>
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-blue-500 to-blue-600"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-900 dark:text-white">最近日志</span>
        </div>
        <div className="space-y-2 max-h-40 overflow-y-auto">
          {logs.slice(0, 5).map((log, index) => (
            <div
              key={index}
              className={`flex items-start gap-2 p-2 rounded-lg text-xs ${
                log.type === 'success' 
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                  : log.type === 'error'
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
                  : 'bg-gray-50 dark:bg-gray-700/50 text-gray-700 dark:text-gray-400'
              }`}
            >
              <span className="text-gray-500 dark:text-gray-500 flex-shrink-0">{log.time}</span>
              <span className="flex-1">{log.message}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
