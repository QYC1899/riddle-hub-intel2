import { useState } from 'react';
import { Settings, Sun, Moon, Monitor, Trash2, Download, AlertTriangle } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useTheme } from '../context/ThemeContext';
import { useProgress } from '../context/ProgressContext';

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { clearProgress, getCompletedCount, getFavoritesCount } = useProgress();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const completedCount = getCompletedCount();
  const favoritesCount = getFavoritesCount();

  const handleReset = () => {
    clearProgress();
    setShowResetConfirm(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  const handleExportProgress = () => {
    const data = localStorage.getItem('riddle-progress');
    if (!data) return;
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'riddle-progress.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const themeOptions = [
    { value: 'light', label: '浅色', icon: Sun },
    { value: 'dark', label: '深色', icon: Moon },
  ];

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
            <Settings className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">设置</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">个性化你的使用体验</p>
          </div>
        </div>

        {/* Theme */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">外观主题</h2>
          <div className="flex gap-3">
            {themeOptions.map(opt => (
              <button key={opt.value} type="button"
                onClick={() => { if (theme !== opt.value) toggleTheme(); }}
                className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors ${
                  theme === opt.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}>
                <opt.icon className={`w-6 h-6 ${theme === opt.value ? 'text-blue-600' : 'text-gray-400'}`} />
                <span className={`text-sm font-medium ${theme === opt.value ? 'text-blue-700 dark:text-blue-300' : 'text-gray-500 dark:text-gray-400'}`}>
                  {opt.label}
                </span>
              </button>
            ))}
            <button type="button"
              onClick={() => { const sys = window.matchMedia('(prefers-color-scheme: dark)').matches; if ((sys && theme !== 'dark') || (!sys && theme !== 'light')) toggleTheme(); }}
              className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-gray-200 dark:border-gray-600 hover:border-gray-300 transition-colors">
              <Monitor className="w-6 h-6 text-gray-400" />
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">跟随系统</span>
            </button>
          </div>
        </div>

        {/* Progress data */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-4">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">学习数据</h2>
          <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">已完成题目</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">{completedCount.toLocaleString()} 道</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">已收藏题目</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">{favoritesCount.toLocaleString()} 道</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-sm text-gray-600 dark:text-gray-400">存储方式</span>
            <span className="text-xs px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">本地存储</span>
          </div>
          <div className="mt-4">
            <button type="button" onClick={handleExportProgress}
              className="inline-flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline">
              <Download className="w-4 h-4" />导出学习进度
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-red-200 dark:border-red-800 p-6">
          <h2 className="text-base font-semibold text-red-600 dark:text-red-400 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />危险操作
          </h2>
          {resetDone && (
            <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-sm text-green-700 dark:text-green-300">
              ✓ 进度已重置
            </div>
          )}
          {showResetConfirm ? (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-700 dark:text-red-300 mb-4">确定要清除所有进度吗？此操作不可撤销。</p>
              <div className="flex gap-3">
                <button type="button" onClick={handleReset}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg font-medium">
                  确认清除
                </button>
                <button type="button" onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm rounded-lg font-medium text-gray-700 dark:text-gray-300">
                  取消
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-2 text-sm text-red-600 dark:text-red-400 hover:text-red-700 border border-red-200 dark:border-red-700 px-4 py-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              <Trash2 className="w-4 h-4" />清除所有进度
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
