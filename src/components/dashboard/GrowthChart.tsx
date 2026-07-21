import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion } from 'framer-motion';

interface GrowthChartProps {
  data: Array<{ date: string; riddles: number; packs: number }>;
}

export function GrowthChart({ data }: GrowthChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">数据库增长趋势</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            stroke="#9ca3af"
            fontSize={12}
          />
          <YAxis 
            stroke="#9ca3af"
            fontSize={12}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255, 255, 255, 0.95)',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              color: '#1f2937'
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="riddles" 
            stroke="#3B82F6" 
            strokeWidth={2}
            dot={{ fill: '#3B82F6' }}
            name="谜题数量"
          />
          <Line 
            type="monotone" 
            dataKey="packs" 
            stroke="#10B981" 
            strokeWidth={2}
            dot={{ fill: '#10B981' }}
            name="题库数量"
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
