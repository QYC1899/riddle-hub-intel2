import { fetchPackMetadata, loadRiddlesFromJSON, metadataToPack } from '../data/jsonLoader';
import type { Riddle, Pack } from '../types';

// Smart caching layer
const cache = new Map<string, any>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

function setCache(key: string, value: any): void {
  cache.set(key, { value, timestamp: Date.now() });
}

function getCache(key: string): any | null {
  const cached = cache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }
  return cached.value;
}

function clearCache(): void {
  cache.clear();
}

// API Simulation Layer
export const api = {
  // GET /api/books
  async getBooks(): Promise<Pack[]> {
    const cacheKey = 'books';
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const metadata = await fetchPackMetadata();
    const books = metadata.map(meta => metadataToPack(meta));
    setCache(cacheKey, books);
    return books;
  },

  // GET /api/questions?book=649&page=1&limit=20
  async getQuestions(bookId: string, page: number = 1, limit: number = 20): Promise<{
    questions: Riddle[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const cacheKey = `questions:${bookId}:${page}:${limit}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const allQuestions = await loadRiddlesFromJSON(bookId);
    const total = allQuestions.length;
    const totalPages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const questions = allQuestions.slice(startIndex, endIndex);

    const result = { questions, total, page, totalPages };
    
    // Also cache the total count separately for the pack
    setCache(`questions:${bookId}:total`, total);
    
    setCache(cacheKey, result);
    return result;
  },

  // GET /api/search?q=xxx&limit=50
  async search(query: string, limit: number = 50): Promise<Riddle[]> {
    if (!query.trim()) return [];

    const cacheKey = `search:${query.toLowerCase()}:${limit}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    // For now, search across all packs (this should be optimized with a search index)
    const books = await this.getBooks();
    const results: Riddle[] = [];
    const q = query.toLowerCase();

    // Search in batches to avoid loading everything at once
    for (const book of books.slice(0, 50)) { // Limit to first 50 books for performance
      try {
        const questions = await loadRiddlesFromJSON(book.id);
        for (const question of questions) {
          if (
            question.question.toLowerCase().includes(q) ||
            question.answer.toLowerCase().includes(q)
          ) {
            results.push(question);
            if (results.length >= limit) break;
          }
        }
        if (results.length >= limit) break;
      } catch (error) {
        console.error(`Error searching in book ${book.id}:`, error);
      }
    }

    setCache(cacheKey, results);
    return results;
  },

  // GET /api/stats
  async getStats(): Promise<{
    totalQuestions: number;
    totalBooks: number;
    categories: Record<string, number>;
  }> {
    const cacheKey = 'stats';
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const books = await this.getBooks();
    const totalQuestions = books.reduce((sum, book: any) => sum + (book.riddleCount || book.count || 0), 0);
    const totalBooks = books.length;
    
    const categories: Record<string, number> = {};
    books.forEach((book: any) => {
      const range = book.range || 'unknown';
      categories[range] = (categories[range] || 0) + 1;
    });

    const result = { totalQuestions, totalBooks, categories };
    setCache(cacheKey, result);
    return result;
  },

  clearCache,
};

// Recently viewed system
const RECENTLY_VIEWED_KEY = 'riddle:recently_viewed';
const MAX_RECENT = 10;

export function getRecentlyViewed(): string[] {
  try {
    const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(bookId: string): void {
  const recent = getRecentlyViewed();
  const filtered = recent.filter(id => id !== bookId);
  filtered.unshift(bookId);
  const trimmed = filtered.slice(0, MAX_RECENT);
  localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(trimmed));
}

export function clearRecentlyViewed(): void {
  localStorage.removeItem(RECENTLY_VIEWED_KEY);
}
