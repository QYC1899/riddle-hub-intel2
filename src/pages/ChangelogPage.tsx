import { Calendar, GitCommit, Package, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { Layout } from '../components/Layout';

interface ChangelogEntry {
  version: string;
  date: string;
  type: 'feature' | 'fix' | 'improvement';
  changes: string[];
}

const changelogData: ChangelogEntry[] = [
  {
    version: '1.3.0',
    date: '2026-07-21',
    type: 'feature',
    changes: [
      'Added premium statistics dashboard with Apple-style design',
      'Implemented animated number counters with Framer Motion',
      'Added timezone clock component with multi-timezone support',
      'Created category distribution donut chart',
      'Added database growth trend line chart',
      'Implemented difficulty analysis bar chart',
      'Added database health monitoring panel',
      'Created scraper monitoring with real-time logs',
      'Added KPI cards with growth indicators',
      'Integrated Recharts for data visualization'
    ]
  },
  {
    version: '1.2.0',
    date: '2026-07-21',
    type: 'feature',
    changes: [
      'Added 700-question series with 246 new packs (178,955 questions)',
      'Fixed character encoding issues in pack metadata',
      'Updated range notation from "default 700" to "700" for consistency',
      'Regenerated complete metadata from all 1,062 pack files',
      'Total question count now: 694,394 across all series'
    ]
  },
  {
    version: '1.1.0',
    date: '2026-07-15',
    type: 'feature',
    changes: [
      'Added API documentation page',
      'Added API export functionality',
      'Implemented achievement system with badges',
      'Added statistics tracking and visualization',
      'New quiz mode with random challenges'
    ]
  },
  {
    version: '1.0.5',
    date: '2026-07-10',
    type: 'improvement',
    changes: [
      'Improved search performance with debouncing',
      'Added dark mode support throughout the app',
      'Enhanced mobile responsiveness',
      'Added favorites management',
      'Implemented progress tracking system'
    ]
  },
  {
    version: '1.0.0',
    date: '2026-07-01',
    type: 'feature',
    changes: [
      'Initial release with 816 packs',
      'Core riddle browsing functionality',
      'Pack detail pages with question navigation',
      'Category and tag filtering',
      'User authentication system',
      'Admin panel for content management'
    ]
  }
];

const typeConfig = {
  feature: { icon: Zap, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', label: '新功能' },
  fix: { icon: CheckCircle, color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', label: '修复' },
  improvement: { icon: AlertCircle, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', label: '改进' }
};

export function ChangelogPage() {
  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
            <GitCommit className="w-8 h-8 text-blue-600" />
            更新日志
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            查看应用的最新更新和改进
          </p>
        </div>

        <div className="space-y-6">
          {changelogData.map((entry, index) => {
            const config = typeConfig[entry.type];
            const Icon = config.icon;
            
            return (
              <div key={entry.version} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        v{entry.version}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
                        <Icon className="w-4 h-4" />
                        {config.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm">{entry.date}</span>
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  <ul className="space-y-3">
                    {entry.changes.map((change, changeIndex) => (
                      <li key={changeIndex} className="flex items-start gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-700 dark:text-gray-300">{change}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-4">
            <Package className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">当前版本统计</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">1,062</p>
                  <p className="text-gray-600 dark:text-gray-400">题库数量</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">694,394</p>
                  <p className="text-gray-600 dark:text-gray-400">谜题总数</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">6</p>
                  <p className="text-gray-600 dark:text-gray-400">题库系列</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">246</p>
                  <p className="text-gray-600 dark:text-gray-400">700题系列</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
