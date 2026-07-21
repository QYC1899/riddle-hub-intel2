import { useState } from 'react';
import { Settings, Trash2, Download, AlertTriangle, CheckCircle, RotateCcw, Plus } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useTheme, COLOR_THEMES } from '../context/ThemeContext';
import { useProgress } from '../context/ProgressContext';

export function SettingsPage() {
  const { colorThemeId, setColorTheme, resetColorTheme } = useTheme();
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

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <Settings className="w-6 h-6" style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>设置</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>个性化你的使用体验</p>
          </div>
        </div>

        {/* ── Theme Picker ── */}
        <div className="rounded-2xl p-6 mb-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>

          {/* Section header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" style={{ color: 'var(--accent)' }}>
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12a4 4 0 0 1 8 0" />
                <circle cx="12" cy="8" r="1" fill="currentColor" />
                <circle cx="8"  cy="14" r="1" fill="currentColor" />
                <circle cx="16" cy="14" r="1" fill="currentColor" />
              </svg>
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                选择主题
              </h2>
            </div>
            <button
              type="button"
              onClick={resetColorTheme}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              重置默认
            </button>
          </div>

          {/* Theme grid */}
          <div className="grid grid-cols-2 gap-2">
            {COLOR_THEMES.map(t => {
              const active = t.id === colorThemeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setColorTheme(t.id)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
                  style={{
                    background: active ? 'rgba(255,255,255,0.06)' : 'transparent',
                    border: active ? '1px solid var(--accent)' : '1px solid var(--border)',
                  }}
                >
                  {/* 4 color swatches */}
                  <div className="flex gap-[3px] shrink-0">
                    {t.swatches.map((c, i) => (
                      <span key={i} className="block rounded-sm"
                        style={{ background: c, width: 18, height: 28 }} />
                    ))}
                  </div>

                  {/* Label */}
                  <span className="text-sm font-medium flex-1"
                    style={{ color: active ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {t.label}
                  </span>

                  {/* Active badge */}
                  {active && (
                    <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        background: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                        color: 'var(--accent-2)',
                        border: '1px solid color-mix(in srgb, var(--accent) 60%, transparent)',
                      }}>
                      使用中
                      <CheckCircle className="w-3 h-3" />
                    </span>
                  )}
                </button>
              );
            })}

            {/* Custom placeholder */}
            <button
              type="button"
              disabled
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-left opacity-40 cursor-not-allowed"
              style={{ border: '1px dashed var(--border)' }}
            >
              <div className="flex items-center justify-center rounded-sm shrink-0"
                style={{ background: 'var(--bg-base)', width: 79, height: 28 }}>
                <Plus className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              </div>
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                自定义（新建）
              </span>
            </button>
          </div>
        </div>

        {/* Progress data */}
        <div className="rounded-2xl p-6 mb-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>学习数据</h2>
          {[
            { label: '已完成题目', value: `${completedCount.toLocaleString()} 道` },
            { label: '已收藏题目', value: `${favoritesCount.toLocaleString()} 道` },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-3"
              style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{value}</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-3">
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>存储方式</span>
            <span className="text-xs px-2 py-1 rounded-full"
              style={{
                background: 'color-mix(in srgb, var(--accent) 15%, transparent)',
                color: 'var(--accent-2)',
                border: '1px solid color-mix(in srgb, var(--accent) 40%, transparent)',
              }}>
              本地存储
            </span>
          </div>
          <div className="mt-4">
            <button type="button" onClick={handleExportProgress}
              className="inline-flex items-center gap-2 text-sm hover:underline transition-colors"
              style={{ color: 'var(--accent-2)' }}>
              <Download className="w-4 h-4" />导出学习进度
            </button>
          </div>
        </div>

        {/* Danger zone */}
        <div className="rounded-2xl p-6"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(239,68,68,0.4)' }}>
          <h2 className="text-base font-semibold mb-4 flex items-center gap-2 text-red-400">
            <AlertTriangle className="w-5 h-5" />危险操作
          </h2>
          {resetDone && (
            <div className="mb-4 p-3 rounded-xl text-sm text-green-300"
              style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
              ✓ 进度已重置
            </div>
          )}
          {showResetConfirm ? (
            <div className="p-4 rounded-xl"
              style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)' }}>
              <p className="text-sm text-red-300 mb-4">确定要清除所有进度吗？此操作不可撤销。</p>
              <div className="flex gap-3">
                <button type="button" onClick={handleReset}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg font-medium transition-colors">
                  确认清除
                </button>
                <button type="button" onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 text-sm rounded-lg font-medium transition-colors"
                  style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  取消
                </button>
              </div>
            </div>
          ) : (
            <button type="button" onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-2 text-sm text-red-400 hover:text-red-300 px-4 py-2 rounded-xl transition-colors"
              style={{ border: '1px solid rgba(239,68,68,0.35)' }}>
              <Trash2 className="w-4 h-4" />清除所有进度
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
