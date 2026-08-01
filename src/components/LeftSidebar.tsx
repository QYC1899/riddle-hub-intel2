import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, Grid, Heart, BarChart3, Settings, ChevronDown, ChevronRight,
  BookOpen, Zap, Search, Shuffle, Trophy, LineChart, Clock, FileText, LogIn, LogOut, User, Gamepad2, Globe, Shield,
} from 'lucide-react';
import { getPacks } from '../data/packs';
import { getAvailableRanges, getPacksByRange } from '../data/jsonLoader';
import { clearRecentlyViewed } from '../lib/api';
import { useProgress } from '../context/ProgressContext';
import { useStats } from '../context/StatsContext';
import { useAuth } from '../contexts/AuthContext';

export function LeftSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { getFavoritesCount } = useProgress();
  const { streak } = useStats();
  const { user, logout } = useAuth();
  const [packs, setPacks] = useState<any[]>([]);
  const [showRanges, setShowRanges] = useState<Record<string, boolean>>({});

  useEffect(() => {
    getPacks().then(loadedPacks => {
      if (loadedPacks.length > 0) {
        setPacks(loadedPacks);
        const ranges = getAvailableRanges(loadedPacks);
        const init: Record<string, boolean> = {};
        ranges.forEach(r => { init[r] = false; });
        setShowRanges(init);
      }
    });
  }, []);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const publicNavLinks = [
    { to: '/', label: '首页', icon: Home },
    { to: '/packs', label: '题库', icon: Grid },
    { to: '/search', label: '搜索', icon: Search },
    { to: '/random', label: '随机挑战', icon: Shuffle },
    { to: '/quiz', label: '挑战模式', icon: Gamepad2 },
  ];

  const protectedNavLinks = [
    { to: '/favorites', label: '收藏', icon: Heart, badge: getFavoritesCount() },
    { to: '/progress', label: '学习进度', icon: BarChart3 },
    { to: '/stats', label: '统计', icon: LineChart },
    { to: '/achievements', label: '成就', icon: Trophy },
    { to: '/api-docs', label: 'API 文档', icon: FileText },
    { to: '/api-export', label: 'API 导出', icon: Globe },
    { to: '/settings', label: '设置', icon: Settings },
    ...(user && (user.role === 'admin' || user.role === 'moderator')
      ? [{ to: '/admin', label: '管理', icon: Shield }]
      : []),
  ];

  const ranges = getAvailableRanges(packs.length > 0 ? packs : undefined);

  return (
    <div className="p-3 space-y-4">
      {/* Logo area */}
      <div className="px-3 py-2 mb-2">
        <div className="flex items-center gap-2">
          <img src="/images/light_bulb.png" alt="Logo" className="w-7 h-7 object-contain" />
          <div>
            <p className="text-xs font-bold text-gray-900 dark:text-white">脑筋急转弯大全</p>
            {streak > 0 && (
              <p className="text-xs text-orange-500 flex items-center gap-0.5">
                🔥 {streak}天连续
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Public Navigation Links */}
      <div className="space-y-0.5">
        {publicNavLinks.map(link => (
          <button key={link.to} type="button" onClick={() => navigate(link.to)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive(link.to)
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <link.icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1 text-left">{link.label}</span>
          </button>
        ))}
      </div>

      {/* Protected Navigation Links (only when logged in) */}
      {user && (
        <>
          <div className="border-t border-gray-200 dark:border-gray-700" />
          <div className="space-y-0.5">
            {protectedNavLinks.map(link => (
              <button key={link.to} type="button" onClick={() => navigate(link.to)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to)
                    ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <link.icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1 text-left">{link.label}</span>
                {link.badge !== undefined && link.badge > 0 && (
                  <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                    {link.badge > 99 ? '99+' : link.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* User Section */}
      <div className="px-3 py-2">
        {user ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.displayName}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                clearRecentlyViewed();
                logout();
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>退出登录</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>登录</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>注册</span>
            </button>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* Recently viewed */}
      <div>
        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Clock className="w-3 h-3" />最近浏览
        </p>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700" />

      {/* Packs by Range */}
      {ranges.map(range => {
        const rangePacks = getPacksByRange(packs, range);
        if (rangePacks.length === 0) return null;
        const isExpanded = showRanges[range] ?? false;
        const Icon = range === '5000' ? Zap : BookOpen;
        const colorClass = range === '5000' ? 'text-amber-500' : 'text-blue-500';
        const bgClass = range === '5000'
          ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
          : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';

        return (
          <div key={range}>
            <button type="button"
              onClick={() => setShowRanges(prev => ({ ...prev, [range]: !prev[range] }))}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <Icon className={`w-3.5 h-3.5 ${colorClass}`} />
              <span className="flex-1 text-left">{range}题系列</span>
              <span className="text-gray-400 mr-1">{rangePacks.length}</span>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
            {isExpanded && (
              <div className="mt-1 space-y-0.5 max-h-52 overflow-y-auto pr-1">
                {rangePacks.map(pack => {
                  const active = location.pathname === `/pack/${pack.id}`;
                  return (
                    <button key={pack.id} type="button" onClick={() => navigate(`/pack/${pack.id}`)}
                      className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors text-left ${
                        active ? bgClass : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: pack.color }} />
                      <span className="truncate flex-1 text-xs">{pack.name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
