import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Loader2, Info } from 'lucide-react';
import type { Riddle } from '../types';
import { api } from '../lib/api';
import { useSearch } from '../context/SearchContext';

export function SearchModal() {
  const { isOpen, close } = useSearch();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Riddle[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<boolean>(false);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) { setResults([]); setSelectedIndex(0); return; }

    setSearching(true);
    abortRef.current = false;
    setSelectedIndex(0);

    const timer = setTimeout(async () => {
      try {
        const found = await api.search(trimmed, 50);
        if (!abortRef.current) setResults(found);
      } finally {
        if (!abortRef.current) setSearching(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      abortRef.current = true;
    };
  }, [query]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results.length > 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      close();
    }
  }, [results, selectedIndex, close]);

  const handleSelect = useCallback((riddle: Riddle) => {
    navigate(`/pack/${riddle.packId}`);
    close();
  }, [navigate, close]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={close} />
      <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
          <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="搜索谜题问题、答案、分类..."
            className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 outline-none text-lg"
          />
          {searching
            ? <Loader2 className="w-5 h-5 text-blue-500 animate-spin flex-shrink-0" />
            : query && (
              <button type="button" onClick={() => setQuery('')} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            )}
          <button type="button" onClick={close} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {!query.trim() ? (
            <div className="p-8 text-center text-gray-400">
              <Search className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p>输入关键词搜索谜题</p>
            </div>
          ) : results.length === 0 && !searching ? (
            <div className="p-8 text-center text-gray-400">
              <p>未找到与 "{query}" 相关的谜题</p>
              <p className="text-xs mt-2 flex items-center justify-center gap-1">
                <Info className="w-3 h-3" />
                仅搜索已加载的题库，浏览题库页面后可扩大搜索范围
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {results.map((riddle, index) => (
                <button
                  key={riddle.id}
                  type="button"
                  onClick={() => handleSelect(riddle)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full text-left p-4 transition-colors ${
                    index === selectedIndex
                      ? 'bg-blue-50 dark:bg-blue-900/30'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <p className="text-gray-900 dark:text-white font-medium mb-1 truncate">
                    {riddle.question}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {riddle.packName} · {riddle.category}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-center">
          <p className="text-xs text-gray-400">
            按 <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">Esc</kbd> 关闭
          </p>
        </div>
      </div>
    </div>
  );
}
