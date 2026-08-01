import { NavLink, useNavigate } from 'react-router-dom';
import { Search, Palette, Menu, X, Home, Grid, Heart, BarChart3, Shuffle, Gamepad2, LayoutDashboard } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useSearch } from '../context/SearchContext';
import { useAuth } from '../contexts/AuthContext';
import { SearchModal } from './SearchModal';
import { TimezoneClock } from './TimezoneClock';

export function Navigation() {
  useTheme();
  const { user } = useAuth();
  const { isOpen: isSearchOpen, open: openSearch, close: closeSearch } = useSearch();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isSearchOpen) closeSearch();
        else openSearch();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isSearchOpen, openSearch, closeSearch]);

  const publicMobileNavLinks = [
    { to: '/', label: '首页', icon: Home },
    { to: '/packs', label: '题库', icon: Grid },
    { to: '/random', label: '挑战', icon: Shuffle },
    { to: '/quiz', label: '挑战', icon: Gamepad2 },
  ];

  const protectedMobileNavLinks = [
    { to: '/favorites', label: '收藏', icon: Heart },
    { to: '/progress', label: '进度', icon: BarChart3 },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 border-b shadow-sm"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border)' }}>
        <div className="max-w-full mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <NavLink to="/" className="flex items-center gap-2 group">
              <img src="/images/light_bulb.png" alt="Logo" className="w-8 h-8 object-contain" />
              <span className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors hidden sm:block">
                脑筋急转弯大全
              </span>
            </NavLink>

            <div className="flex items-center gap-2">
              <TimezoneClock />

              <button onClick={openSearch}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-gray-500 dark:text-gray-400"
              >
                <Search className="w-4 h-4" />
                <span className="text-sm hidden sm:inline">搜索谜题...</span>
                <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 bg-white dark:bg-gray-800 rounded text-xs text-gray-400 border border-gray-200 dark:border-gray-600">
                  Ctrl K
                </kbd>
              </button>

              <button onClick={() => navigate('/search')} title="搜索页"
                className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300"
              >
                <Search className="w-5 h-5" />
              </button>

              <button onClick={() => navigate('/dashboard')} title="仪表板"
                className="hidden sm:flex p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300"
              >
                <LayoutDashboard className="w-5 h-5" />
              </button>

              <button onClick={() => navigate('/settings')}
                className="p-2 rounded-lg transition-colors"
                style={{ color: 'var(--accent-2)' }}
                aria-label="主题设置"
                title="选择主题"
              >
                <Palette className="w-5 h-5" />
              </button>

              <button onClick={() => setIsMobileMenuOpen(o => !o)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div className="lg:hidden pb-3 border-t border-gray-200 dark:border-gray-700 pt-2 space-y-1">
              {[
                { to: '/', label: '首页' }, { to: '/packs', label: '题库' }, { to: '/search', label: '搜索' },
                { to: '/random', label: '随机挑战' }, { to: '/quiz', label: '挑战模式' },
                { to: '/dashboard', label: '仪表板' },
                ...(user ? [
                  { to: '/favorites', label: '收藏' },
                  { to: '/progress', label: '学习进度' },
                  { to: '/stats', label: '统计' },
                  { to: '/achievements', label: '成就' },
                  { to: '/api-docs', label: 'API文档' },
                  { to: '/api-export', label: 'API 导出' },
                  { to: '/settings', label: '设置' },
                ] : []),
              ].map(link => (
                <button key={link.to} type="button" onClick={() => { navigate(link.to); setIsMobileMenuOpen(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >{link.label}</button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* Mobile bottom navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 safe-area-bottom">
        <div className="flex items-center justify-around py-2">
          {[...publicMobileNavLinks, ...(user ? protectedMobileNavLinks : [])].map(link => (
            <NavLink key={link.to} to={link.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors ${
                  isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                }`
              }
            >
              <link.icon className="w-5 h-5" />
              <span className="text-xs">{link.label}</span>
            </NavLink>
          ))}
        </div>
      </div>

      <SearchModal />
    </>
  );
}
