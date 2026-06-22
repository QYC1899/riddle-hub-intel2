import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Grid, ChevronDown, ChevronRight, BookOpen, Zap } from 'lucide-react';
import { packs } from '../data/packs';

export function LeftSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [show2k, setShow2k] = useState(true);
  const [show5k, setShow5k] = useState(true);

  const packs2k = packs.filter(p => p.id.startsWith('2k-'));
  const packs5k = packs.filter(p => p.id.startsWith('5k-'));

  const isActive = (path: string) => {
    const hash = location.hash.replace('#', '');
    return hash === path || hash.startsWith(path + '/');
  };

  return (
    <div className="p-3 space-y-4">
      {/* All packs shortcut */}
      <button
        type="button"
        onClick={() => navigate('/packs')}
        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
          isActive('/packs')
            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`}
      >
        <Grid className="w-4 h-4 flex-shrink-0" />
        <span>全部题库</span>
        <span className="ml-auto text-xs text-gray-400">{packs.length}</span>
      </button>

      {/* ── 2000题系列 ── */}
      <div>
        <button
          type="button"
          onClick={() => setShow2k(v => !v)}
          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-blue-500" />
          <span className="flex-1 text-left">2000题系列</span>
          <span className="text-gray-400 mr-1">{packs2k.length}</span>
          {show2k ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>

        {show2k && (
          <div className="mt-1 space-y-0.5 max-h-52 overflow-y-auto pr-1">
            {packs2k.map(pack => {
              const active = isActive(`/pack/${pack.id}`);
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => navigate(`/pack/${pack.id}`)}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors text-left ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: pack.color }}
                  />
                  <span className="truncate flex-1 text-xs">{pack.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── 5000题系列 ── */}
      <div>
        <button
          type="button"
          onClick={() => setShow5k(v => !v)}
          className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span className="flex-1 text-left">5000题系列</span>
          <span className="text-gray-400 mr-1">{packs5k.length}</span>
          {show5k ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        </button>

        {show5k && (
          <div className="mt-1 space-y-0.5">
            {packs5k.map(pack => {
              const active = isActive(`/pack/${pack.id}`);
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => navigate(`/pack/${pack.id}`)}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors text-left ${
                    active
                      ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: pack.color }}
                  />
                  <span className="truncate flex-1 text-xs">{pack.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
