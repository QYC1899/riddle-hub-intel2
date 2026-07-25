import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

// ── Theme definitions ────────────────────────────────────────────────────────

export interface ThemeVars {
  '--bg-base': string;
  '--bg-card': string;
  '--bg-nav': string;
  '--border': string;
  '--text-primary': string;
  '--text-secondary': string;
  '--accent': string;
  '--accent-2': string;
}

export interface ColorTheme {
  id: string;
  label: string;
  /** 4 swatch hex colors shown in the picker tile */
  swatches: [string, string, string, string];
  /** CSS variable values applied to :root when this theme is active */
  vars: ThemeVars;
}

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: '暗夜紫',
    label: '暗夜紫',
    swatches: ['#1a1a2e', '#16213e', '#7c3aed', '#a78bfa'],
    vars: {
      '--bg-base':       '#0f0e1a',
      '--bg-card':       '#1a1830',
      '--bg-nav':        '#161428',
      '--border':        '#2e2a4a',
      '--text-primary':  '#f0eeff',
      '--text-secondary':'#a89ec9',
      '--accent':        '#7c3aed',
      '--accent-2':      '#a78bfa',
    },
  },
  {
    id: '深海蓝',
    label: '深海蓝',
    swatches: ['#0a192f', '#112240', '#00b4d8', '#90e0ef'],
    vars: {
      '--bg-base':       '#070f1c',
      '--bg-card':       '#0d1f35',
      '--bg-nav':        '#0a1828',
      '--border':        '#163250',
      '--text-primary':  '#e0f4ff',
      '--text-secondary':'#7bafc9',
      '--accent':        '#00b4d8',
      '--accent-2':      '#90e0ef',
    },
  },
  {
    id: '翡翠绿',
    label: '翡翠绿',
    swatches: ['#0d2b1f', '#134a2e', '#10b981', '#6ee7b7'],
    vars: {
      '--bg-base':       '#091c14',
      '--bg-card':       '#102b1e',
      '--bg-nav':        '#0c2318',
      '--border':        '#1a4030',
      '--text-primary':  '#d1fae5',
      '--text-secondary':'#6cb898',
      '--accent':        '#10b981',
      '--accent-2':      '#6ee7b7',
    },
  },
  {
    id: '玫瑰',
    label: '玫瑰',
    swatches: ['#2a0a14', '#4a1728', '#f43f5e', '#fda4af'],
    vars: {
      '--bg-base':       '#1c0710',
      '--bg-card':       '#2d0f1c',
      '--bg-nav':        '#230c16',
      '--border':        '#4a1a2a',
      '--text-primary':  '#ffe4e8',
      '--text-secondary':'#c97a88',
      '--accent':        '#f43f5e',
      '--accent-2':      '#fda4af',
    },
  },
  {
    id: '落日',
    label: '落日',
    swatches: ['#2a1500', '#3d1f00', '#f97316', '#fed7aa'],
    vars: {
      '--bg-base':       '#1c0e00',
      '--bg-card':       '#2e1800',
      '--bg-nav':        '#241300',
      '--border':        '#4a2800',
      '--text-primary':  '#fff0dc',
      '--text-secondary':'#c49060',
      '--accent':        '#f97316',
      '--accent-2':      '#fed7aa',
    },
  },
  {
    id: '午夜黑',
    label: '午夜黑',
    swatches: ['#0a0a0a', '#141414', '#6b7280', '#d1d5db'],
    vars: {
      '--bg-base':       '#050505',
      '--bg-card':       '#111111',
      '--bg-nav':        '#0d0d0d',
      '--border':        '#222222',
      '--text-primary':  '#f9fafb',
      '--text-secondary':'#9ca3af',
      '--accent':        '#6b7280',
      '--accent-2':      '#d1d5db',
    },
  },
  {
    id: '石墨灰',
    label: '石墨灰',
    swatches: ['#1c1c1e', '#2c2c2e', '#636e72', '#b2bec3'],
    vars: {
      '--bg-base':       '#141416',
      '--bg-card':       '#1e1e22',
      '--bg-nav':        '#18181c',
      '--border':        '#303038',
      '--text-primary':  '#eceff1',
      '--text-secondary':'#90a4ae',
      '--accent':        '#78909c',
      '--accent-2':      '#b0bec5',
    },
  },
  {
    id: '樱花粉',
    label: '樱花粉',
    swatches: ['#2a1020', '#3d1830', '#ec4899', '#f9a8d4'],
    vars: {
      '--bg-base':       '#1c0a18',
      '--bg-card':       '#2c1228',
      '--bg-nav':        '#230e20',
      '--border':        '#451a3c',
      '--text-primary':  '#fce7f3',
      '--text-secondary':'#c084a0',
      '--accent':        '#ec4899',
      '--accent-2':      '#f9a8d4',
    },
  },
  {
    id: '熔岩',
    label: '熔岩',
    swatches: ['#2a0800', '#4a1000', '#ef4444', '#fca5a5'],
    vars: {
      '--bg-base':       '#1c0500',
      '--bg-card':       '#2e0a00',
      '--bg-nav':        '#230800',
      '--border':        '#4a1000',
      '--text-primary':  '#fee2e2',
      '--text-secondary':'#c07070',
      '--accent':        '#ef4444',
      '--accent-2':      '#fca5a5',
    },
  },
  {
    id: '薄荷青',
    label: '薄荷青',
    swatches: ['#0a2020', '#10302e', '#2dd4bf', '#99f6e4'],
    vars: {
      '--bg-base':       '#071818',
      '--bg-card':       '#0f2828',
      '--bg-nav':        '#0c2020',
      '--border':        '#183c3a',
      '--text-primary':  '#ccfbf1',
      '--text-secondary':'#60b0a8',
      '--accent':        '#2dd4bf',
      '--accent-2':      '#99f6e4',
    },
  },
  {
    id: '琥珀金',
    label: '琥珀金',
    swatches: ['#221600', '#362000', '#d97706', '#fcd34d'],
    vars: {
      '--bg-base':       '#170f00',
      '--bg-card':       '#261a00',
      '--bg-nav':        '#1e1400',
      '--border':        '#3d2a00',
      '--text-primary':  '#fefce8',
      '--text-secondary':'#b8960a',
      '--accent':        '#d97706',
      '--accent-2':      '#fcd34d',
    },
  },
  {
    id: '午夜蓝',
    label: '午夜蓝',
    swatches: ['#080c1a', '#0d1530', '#6366f1', '#a5b4fc'],
    vars: {
      '--bg-base':       '#050810',
      '--bg-card':       '#0c1226',
      '--bg-nav':        '#090f1e',
      '--border':        '#151e40',
      '--text-primary':  '#eef2ff',
      '--text-secondary':'#818cf8',
      '--accent':        '#6366f1',
      '--accent-2':      '#a5b4fc',
    },
  },
  {
    id: '葡萄紫',
    label: '葡萄紫',
    swatches: ['#1e0a2e', '#30104a', '#9333ea', '#d8b4fe'],
    vars: {
      '--bg-base':       '#140620',
      '--bg-card':       '#220d38',
      '--bg-nav':        '#1a0a2c',
      '--border':        '#3a1860',
      '--text-primary':  '#f3e8ff',
      '--text-secondary':'#c084e0',
      '--accent':        '#9333ea',
      '--accent-2':      '#d8b4fe',
    },
  },
];

export const DEFAULT_CUSTOM_VARS: ThemeVars = {
  '--bg-base':       '#0f172a',
  '--bg-card':       '#1e293b',
  '--bg-nav':        '#0f172a',
  '--border':        '#334155',
  '--text-primary':  '#f8fafc',
  '--text-secondary':'#94a3b8',
  '--accent':        '#38bdf8',
  '--accent-2':      '#7dd3fc',
};

const DEFAULT_THEME_ID = '暗夜紫';

// ── Context ──────────────────────────────────────────────────────────────────

interface ThemeContextValue {
  /** Active named color theme id */
  colorThemeId: string;
  colorTheme: ColorTheme;
  customVars: ThemeVars;
  setColorTheme: (id: string) => void;
  updateCustomTheme: (vars: Partial<ThemeVars>) => void;
  resetColorTheme: () => void;
  /** Legacy light/dark — kept for any components that still reference it */
  theme: 'dark';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeVars(t: ColorTheme) {
  const root = document.documentElement;
  for (const [k, v] of Object.entries(t.vars)) {
    root.style.setProperty(k, v);
  }
  // Always force dark class so Tailwind dark: variants work
  root.classList.add('dark');
  root.classList.remove('light');
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [colorThemeId, setColorThemeId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('color-theme') ?? DEFAULT_THEME_ID;
    }
    return DEFAULT_THEME_ID;
  });

  const [customVars, setCustomVars] = useState<ThemeVars>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('custom-color-vars');
      if (saved) {
        try {
          return { ...DEFAULT_CUSTOM_VARS, ...JSON.parse(saved) };
        } catch (e) {
          // ignore
        }
      }
    }
    return DEFAULT_CUSTOM_VARS;
  });

  const getCustomTheme = (vars: ThemeVars): ColorTheme => ({
    id: 'custom',
    label: '自定义主题',
    swatches: [vars['--bg-base'], vars['--bg-card'], vars['--accent'], vars['--accent-2']],
    vars,
  });

  const activeTheme = colorThemeId === 'custom'
    ? getCustomTheme(customVars)
    : (COLOR_THEMES.find(t => t.id === colorThemeId) ?? COLOR_THEMES[0]);

  useEffect(() => {
    applyThemeVars(activeTheme);
    localStorage.setItem('color-theme', colorThemeId);
  }, [activeTheme, colorThemeId]);

  const setColorThemeFn = (id: string) => {
    if (id === 'custom' || COLOR_THEMES.some(t => t.id === id)) {
      setColorThemeId(id);
    }
  };

  const updateCustomTheme = (newVarsPartial: Partial<ThemeVars>) => {
    setCustomVars(prev => {
      const updated = { ...prev, ...newVarsPartial };
      localStorage.setItem('custom-color-vars', JSON.stringify(updated));
      return updated;
    });
    if (colorThemeId !== 'custom') {
      setColorThemeId('custom');
    }
  };

  const resetColorTheme = () => {
    setColorThemeId(DEFAULT_THEME_ID);
  };

  return (
    <ThemeContext.Provider value={{
      colorThemeId,
      colorTheme: activeTheme,
      customVars,
      setColorTheme: setColorThemeFn,
      updateCustomTheme,
      resetColorTheme,
      theme: 'dark',
      toggleTheme: () => {},
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}
