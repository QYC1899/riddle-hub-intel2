import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface StatisticsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: string;
  growth?: number;
  prefix?: string;
  suffix?: string;
  delay?: number;
}

export function StatisticsCard({
  title,
  value,
  icon: Icon,
  color,
  growth,
  prefix = '',
  suffix = '',
  delay = 0
}: StatisticsCardProps) {
  const isPositive = growth !== undefined && growth >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-xl transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
        {growth !== undefined && (
          <div className={`flex items-center gap-1 text-sm font-medium ${
            isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <span>{Math.abs(growth)}%</span>
          </div>
        )}
      </div>
      
      <div className="mb-2">
        <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
          <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
        </h3>
      </div>
      
      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{title}</p>
      
      {growth !== undefined && (
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
          {isPositive ? '较上月增长' : '较上月下降'}
        </p>
      )}
    </motion.div>
  );
}
