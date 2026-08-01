import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Trash2, Download, AlertTriangle, CheckCircle, RotateCcw, Palette, Sliders, Sparkles, ChevronDown, ChevronUp, LogIn, Lock } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useTheme, COLOR_THEMES, type ThemeVars } from '../context/ThemeContext';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../contexts/AuthContext';

const CUSTOM_COLOR_FIELDS: { key: keyof ThemeVars; label: string; desc: string }[] = [
  { key: '--accent', label: '主调色彩', desc: '按钮、焦点及高亮图标颜色' },
  { key: '--accent-2', label: '次调色彩', desc: '悬停状态及次级高亮文本' },
  { key: '--bg-base', label: '页面底色', desc: '全局应用主背景颜色' },
  { key: '--bg-card', label: '卡片背景', desc: '面板、弹窗及组件卡片背景' },
  { key: '--bg-nav', label: '导航背景', desc: '顶栏及侧边栏背景' },
  { key: '--border', label: '边框颜色', desc: '分割线及卡片边框' },
  { key: '--text-primary', label: '主要文本', desc: '标题及重要正文文本' },
  { key: '--text-secondary', label: '次要文本', desc: '说明文字及次级文本' },
];

const PRESET_CUSTOM_PALETTES = [
  {
    name: '霓虹赛博',
    vars: {
      '--bg-base': '#080811',
      '--bg-card': '#121225',
      '--bg-nav': '#0a0a18',
      '--border': '#252545',
      '--text-primary': '#f0f5ff',
      '--text-secondary': '#8a99bf',
      '--accent': '#ff007f',
      '--accent-2': '#00f0ff',
    }
  },
  {
    name: '翡翠金辉',
    vars: {
      '--bg-base': '#061412',
      '--bg-card': '#0e2622',
      '--bg-nav': '#091c19',
      '--border': '#1d453e',
      '--text-primary': '#e8fdf8',
      '--text-secondary': '#7cbcae',
      '--accent': '#10b981',
      '--accent-2': '#f59e0b',
    }
  },
  {
    name: '极光冰蓝',
    vars: {
      '--bg-base': '#031326',
      '--bg-card': '#092547',
      '--bg-nav': '#051933',
      '--border': '#153b6b',
      '--text-primary': '#eef8ff',
      '--text-secondary': '#82b7e6',
      '--accent': '#38bdf8',
      '--accent-2': '#818cf8',
    }
  },
  {
    name: '紫罗兰暗影',
    vars: {
      '--bg-base': '#13091f',
      '--bg-card': '#231238',
      '--bg-nav': '#190c2b',
      '--border': '#3d2061',
      '--text-primary': '#f7efff',
      '--text-secondary': '#ae8bd4',
      '--accent': '#a855f7',
      '--accent-2': '#ec4899',
    }
  }
];

export function SettingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { colorThemeId, setColorTheme, resetColorTheme, customVars, updateCustomTheme } = useTheme();
  const { clearProgress, getCompletedCount, getFavoritesCount } = useProgress();
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [showCustomEditor, setShowCustomEditor] = useState(colorThemeId === 'custom');

  if (!user) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center max-w-sm mx-auto px-6 py-12 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600">
              <Lock className="w-7 h-7 text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">需要登录</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">请先登录后访问设置</p>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-all"
            >
              <LogIn className="w-4 h-4" />
              前往登录
            </button>
          </div>
        </div>
      </Layout>
    );
  }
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

  const isCustomActive = colorThemeId === 'custom';

  return (
    <Layout>
      <div className="max-w-3xl mx-auto pb-12">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <Settings className="w-6 h-6" style={{ color: 'var(--accent)' }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>设置</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>个性化你的主题色彩与应用体验</p>
          </div>
        </div>

        {/* ── Theme Picker ── */}
        <div className="rounded-2xl p-6 mb-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>

          {/* Section header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                选择配色主题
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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

            {/* Custom Theme Tile */}
            <button
              type="button"
              onClick={() => {
                setColorTheme('custom');
                setShowCustomEditor(true);
              }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all"
              style={{
                background: isCustomActive ? 'rgba(255,255,255,0.06)' : 'transparent',
                border: isCustomActive ? '1px solid var(--accent)' : '1px dashed var(--accent)',
              }}
            >
              {/* Custom 4 color swatches */}
              <div className="flex gap-[3px] shrink-0">
                <span className="block rounded-sm" style={{ background: customVars['--bg-base'], width: 18, height: 28 }} />
                <span className="block rounded-sm" style={{ background: customVars['--bg-card'], width: 18, height: 28 }} />
                <span className="block rounded-sm" style={{ background: customVars['--accent'], width: 18, height: 28 }} />
                <span className="block rounded-sm" style={{ background: customVars['--accent-2'], width: 18, height: 28 }} />
              </div>

              {/* Label */}
              <span className="text-sm font-medium flex-1 flex items-center gap-1.5"
                style={{ color: isCustomActive ? 'var(--text-primary)' : 'var(--accent)' }}>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                自定义主题
              </span>

              {/* Active badge or Edit prompt */}
              {isCustomActive ? (
                <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    background: 'color-mix(in srgb, var(--accent) 18%, transparent)',
                    color: 'var(--accent-2)',
                    border: '1px solid color-mix(in srgb, var(--accent) 60%, transparent)',
                  }}>
                  使用中
                  <CheckCircle className="w-3 h-3" />
                </span>
              ) : (
                <span className="text-xs px-2 py-0.5 rounded-md"
                  style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                  自定义
                </span>
              )}
            </button>
          </div>

          {/* Toggle Custom Editor Button */}
          <div className="mt-4 pt-4 border-t border-dashed" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={() => setShowCustomEditor(!showCustomEditor)}
              className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)'
              }}
            >
              <span className="flex items-center gap-2">
                <Sliders className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                自定义主题色彩配置 (Custom Theme Palette)
              </span>
              {showCustomEditor ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {/* Custom Color Editor Panel */}
          {showCustomEditor && (
            <div className="mt-4 p-5 rounded-xl space-y-6"
              style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)' }}>
              
              {/* Preset palettes */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider mb-3"
                  style={{ color: 'var(--text-secondary)' }}>
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  快速灵感预设 (Quick Palette Presets)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_CUSTOM_PALETTES.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => updateCustomTheme(preset.vars)}
                      className="flex items-center gap-2 p-2 rounded-lg text-xs transition-all hover:scale-105"
                      style={{ background: preset.vars['--bg-card'], border: `1px solid ${preset.vars['--border']}` }}
                    >
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ background: preset.vars['--accent'] }} />
                      <span className="truncate text-left" style={{ color: preset.vars['--text-primary'] }}>
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color pickers grid */}
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider mb-3"
                  style={{ color: 'var(--text-secondary)' }}>
                  色彩细节微调 (Fine-tune Colors)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {CUSTOM_COLOR_FIELDS.map(({ key, label, desc }) => {
                    const currentColor = customVars[key] || '#000000';
                    return (
                      <div key={key} className="flex items-center justify-between p-3 rounded-xl"
                        style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                        <div className="min-w-0 flex-1 pr-3">
                          <div className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                            {label}
                          </div>
                          <div className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            {desc}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="color"
                            value={currentColor}
                            onChange={(e) => updateCustomTheme({ [key]: e.target.value })}
                            className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                            title={`Choose ${label}`}
                          />
                          <input
                            type="text"
                            value={currentColor}
                            onChange={(e) => updateCustomTheme({ [key]: e.target.value })}
                            className="w-20 px-2 py-1 text-xs font-mono rounded-md border text-center"
                            style={{
                              background: 'var(--bg-base)',
                              borderColor: 'var(--border)',
                              color: 'var(--text-primary)'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Apply custom theme trigger */}
              {!isCustomActive && (
                <button
                  type="button"
                  onClick={() => setColorTheme('custom')}
                  className="w-full py-2.5 rounded-xl font-semibold text-sm transition-all"
                  style={{ background: 'var(--accent)', color: '#fff' }}
                >
                  应用当前自定义主题
                </button>
              )}
            </div>
          )}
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
