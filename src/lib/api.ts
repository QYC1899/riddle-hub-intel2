import { fetchPackMetadata, loadRiddlesFromJSON, metadataToPack } from '../data/jsonLoader';
import type { Riddle, Pack } from '../types';

// Type definitions for new APIs
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'user';
  createdAt: string;
}

interface Article {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: string;
  articleId: string;
  author: string;
  content: string;
  createdAt: string;
  parentId?: string;
}

interface Notification {
  id: string;
  type: 'comment' | 'wiki_update' | 'announcement';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface Revision {
  id: string;
  pageId: string;
  content: string;
  author: string;
  createdAt: string;
}

interface Analytics {
  pageViews: number;
  userActivity: number;
  popularContent: Array<{ id: string; views: number }>;
}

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

  // ==================== USER API ====================
  // GET /api/users
  async getUsers(): Promise<User[]> {
    const cacheKey = 'users';
    const cached = getCache(cacheKey);
    if (cached) return cached;

    // Try to get from localStorage first
    const stored = localStorage.getItem('riddle:users');
    if (stored) {
      const users = JSON.parse(stored);
      setCache(cacheKey, users);
      return users;
    }

    // Default users
    const users: User[] = [
      { id: '1', name: '管理员', email: 'admin@example.com', role: 'admin', createdAt: '2024-01-01' },
      { id: '2', name: '编辑', email: 'editor@example.com', role: 'editor', createdAt: '2024-01-02' },
      { id: '3', name: '用户', email: 'user@example.com', role: 'user', createdAt: '2024-01-03' },
    ];
    localStorage.setItem('riddle:users', JSON.stringify(users));
    setCache(cacheKey, users);
    return users;
  },

  // GET /api/users/:id
  async getUser(id: string): Promise<User | null> {
    const users = await this.getUsers();
    return users.find(u => u.id === id) || null;
  },

  // PUT /api/users/:id
  async updateUser(id: string, data: Partial<User>): Promise<User | null> {
    const users = await this.getUsers();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    users[index] = { ...users[index], ...data };
    localStorage.setItem('riddle:users', JSON.stringify(users));
    setCache('users', users);
    return users[index];
  },

  // DELETE /api/users/:id
  async deleteUser(id: string): Promise<boolean> {
    const users = await this.getUsers();
    const filtered = users.filter(u => u.id !== id);
    localStorage.setItem('riddle:users', JSON.stringify(filtered));
    setCache('users', filtered);
    return true;
  },

  // ==================== CONTENT API ====================
  // GET /api/articles
  async getArticles(): Promise<Article[]> {
    const cacheKey = 'articles';
    const cached = getCache(cacheKey);
    if (cached) return cached;

    // Try to get from localStorage first
    const stored = localStorage.getItem('riddle:articles');
    if (stored) {
      const articles = JSON.parse(stored);
      setCache(cacheKey, articles);
      return articles;
    }

    // Default articles
    const articles: Article[] = [
      {
        id: '1',
        slug: 'what-has-keys-but-no-locks',
        title: '什么有钥匙但没有锁？',
        content: '钢琴有钥匙但没有锁...',
        category: '谜题',
        tags: ['谜题', '经典'],
        author: '管理员',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
    ];
    localStorage.setItem('riddle:articles', JSON.stringify(articles));
    setCache(cacheKey, articles);
    return articles;
  },

  // GET /api/articles/:slug
  async getArticle(slug: string): Promise<Article | null> {
    const articles = await this.getArticles();
    return articles.find(a => a.slug === slug) || null;
  },

  // POST /api/articles
  async createArticle(data: Omit<Article, 'id' | 'createdAt' | 'updatedAt'>): Promise<Article> {
    const articles = await this.getArticles();
    const newArticle: Article = {
      ...data,
      id: String(articles.length + 1),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    articles.push(newArticle);
    localStorage.setItem('riddle:articles', JSON.stringify(articles));
    setCache('articles', articles);
    return newArticle;
  },

  // PUT /api/articles/:id
  async updateArticle(id: string, data: Partial<Article>): Promise<Article | null> {
    const articles = await this.getArticles();
    const index = articles.findIndex(a => a.id === id);
    if (index === -1) return null;
    articles[index] = { ...articles[index], ...data, updatedAt: new Date().toISOString() };
    localStorage.setItem('riddle:articles', JSON.stringify(articles));
    setCache('articles', articles);
    return articles[index];
  },

  // DELETE /api/articles/:id
  async deleteArticle(id: string): Promise<boolean> {
    const articles = await this.getArticles();
    const filtered = articles.filter(a => a.id !== id);
    localStorage.setItem('riddle:articles', JSON.stringify(filtered));
    setCache('articles', filtered);
    return true;
  },

  // ==================== SEARCH API (Enhanced) ====================
  // GET /api/search?q=xxx&limit=50&tags=xxx
  async searchAdvanced(query: string, options: { limit?: number; tags?: string[] } = {}): Promise<{
    results: Array<{ title: string; category: string; id: string }>;
    total: number;
  }> {
    const { limit = 50, tags } = options;
    const cacheKey = `search:${query.toLowerCase()}:${limit}:${tags?.join(',') || ''}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const riddles = await this.search(query, limit);
    const results = riddles.map(r => ({
      title: r.question,
      category: 'Riddle',
      id: r.id,
    }));

    const result = { results, total: results.length };
    setCache(cacheKey, result);
    return result;
  },

  // Autocomplete
  async autocomplete(query: string, limit: number = 10): Promise<string[]> {
    if (!query.trim()) return [];
    const searchResult = await this.searchAdvanced(query, { limit });
    return searchResult.results.map(r => r.title);
  },

  // ==================== MEDIA UPLOAD API ====================
  // POST /api/upload
  async uploadFile(file: File): Promise<{ id: string; url: string; thumbnail?: string }> {
    // Simulated upload - in real app, this would upload to cloud storage
    const id = `upload-${Date.now()}`;
    const url = URL.createObjectURL(file);
    return { id, url };
  },

  // DELETE /api/upload/:id
  async deleteUpload(id: string): Promise<boolean> {
    // Simulated delete
    return true;
  },

  // ==================== COMMENTS API ====================
  // GET /api/comments/:articleId
  async getComments(articleId: string): Promise<Comment[]> {
    const cacheKey = `comments:${articleId}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    // Try to get from localStorage first
    const stored = localStorage.getItem(`riddle:comments:${articleId}`);
    if (stored) {
      const comments = JSON.parse(stored);
      setCache(cacheKey, comments);
      return comments;
    }

    const comments: Comment[] = [];
    localStorage.setItem(`riddle:comments:${articleId}`, JSON.stringify(comments));
    setCache(cacheKey, comments);
    return comments;
  },

  // POST /api/comments
  async createComment(data: Omit<Comment, 'id' | 'createdAt'>): Promise<Comment> {
    const comments = await this.getComments(data.articleId);
    const newComment: Comment = {
      ...data,
      id: `comment-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    comments.push(newComment);
    localStorage.setItem(`riddle:comments:${data.articleId}`, JSON.stringify(comments));
    setCache(`comments:${data.articleId}`, comments);
    return newComment;
  },

  // DELETE /api/comments/:id
  async deleteComment(id: string, articleId: string): Promise<boolean> {
    const comments = await this.getComments(articleId);
    const filtered = comments.filter(c => c.id !== id);
    localStorage.setItem(`riddle:comments:${articleId}`, JSON.stringify(filtered));
    setCache(`comments:${articleId}`, filtered);
    return true;
  },

  // ==================== ANALYTICS API ====================
  // GET /api/stats/views
  async getAnalytics(): Promise<Analytics> {
    const cacheKey = 'analytics';
    const cached = getCache(cacheKey);
    if (cached) return cached;

    const analytics: Analytics = {
      pageViews: Math.floor(Math.random() * 10000),
      userActivity: Math.floor(Math.random() * 1000),
      popularContent: [],
    };
    setCache(cacheKey, analytics);
    return analytics;
  },

  // GET /api/stats/popular
  async getPopularContent(limit: number = 10): Promise<Array<{ id: string; views: number }>> {
    const analytics = await this.getAnalytics();
    return analytics.popularContent.slice(0, limit);
  },

  // ==================== NOTIFICATION API ====================
  // GET /api/notifications
  async getNotifications(): Promise<Notification[]> {
    const cacheKey = 'notifications';
    const cached = getCache(cacheKey);
    if (cached) return cached;

    // Try to get from localStorage first
    const stored = localStorage.getItem('riddle:notifications');
    if (stored) {
      const notifications = JSON.parse(stored);
      setCache(cacheKey, notifications);
      return notifications;
    }

    const notifications: Notification[] = [
      {
        id: '1',
        type: 'announcement',
        title: '欢迎',
        message: '欢迎使用脑筋急转弯大全！',
        read: false,
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem('riddle:notifications', JSON.stringify(notifications));
    setCache(cacheKey, notifications);
    return notifications;
  },

  // POST /api/notifications/read
  async markNotificationRead(id: string): Promise<boolean> {
    const notifications = await this.getNotifications();
    const index = notifications.findIndex(n => n.id === id);
    if (index === -1) return false;
    notifications[index].read = true;
    localStorage.setItem('riddle:notifications', JSON.stringify(notifications));
    setCache('notifications', notifications);
    return true;
  },

  // ==================== REVISION HISTORY API ====================
  // GET /api/revisions/:pageId
  async getRevisions(pageId: string): Promise<Revision[]> {
    const cacheKey = `revisions:${pageId}`;
    const cached = getCache(cacheKey);
    if (cached) return cached;

    // Try to get from localStorage first
    const stored = localStorage.getItem(`riddle:revisions:${pageId}`);
    if (stored) {
      const revisions = JSON.parse(stored);
      setCache(cacheKey, revisions);
      return revisions;
    }

    const revisions: Revision[] = [];
    localStorage.setItem(`riddle:revisions:${pageId}`, JSON.stringify(revisions));
    setCache(cacheKey, revisions);
    return revisions;
  },

  // POST /api/revert/:revisionId
  async revertRevision(revisionId: string, pageId: string): Promise<Revision | null> {
    const revisions = await this.getRevisions(pageId);
    const revision = revisions.find(r => r.id === revisionId);
    if (!revision) return null;
    // In real app, this would update the page content
    return revision;
  },

  // ==================== AI API (Simulated) ====================
  // POST /api/ai/generate-summary
  async generateSummary(content: string): Promise<string> {
    // Simulated AI summary
    return `Summary of: ${content.substring(0, 50)}...`;
  },

  // POST /api/ai/suggest-tags
  async suggestTags(content: string): Promise<string[]> {
    // Simulated AI tag suggestions
    return ['riddle', 'brain-teaser', 'puzzle'];
  },

  // POST /api/ai/duplicate-detection
  async detectDuplicates(content: string): Promise<Array<{ id: string; similarity: number }>> {
    // Simulated duplicate detection
    return [];
  },

  // ==================== PUBLIC DEVELOPER API ====================
  // GET /api/v1/riddles
  async getPublicRiddles(limit: number = 20): Promise<Array<{ question: string; answer: string }>> {
    const books = await this.getBooks();
    const results: Array<{ question: string; answer: string }> = [];

    for (const book of books.slice(0, 5)) {
      const questions = await loadRiddlesFromJSON(book.id);
      for (const q of questions.slice(0, Math.ceil(limit / 5))) {
        results.push({ question: q.question, answer: q.answer });
        if (results.length >= limit) break;
      }
      if (results.length >= limit) break;
    }
    return results;
  },

  // GET /api/v1/categories
  async getPublicCategories(): Promise<string[]> {
    const stats = await this.getStats();
    return Object.keys(stats.categories);
  },

  // GET /api/v1/random
  async getRandomRiddle(): Promise<{ question: string; answer: string }> {
    const books = await this.getBooks();
    const randomBook = books[Math.floor(Math.random() * books.length)];
    const questions = await loadRiddlesFromJSON(randomBook.id);
    const randomQuestion = questions[Math.floor(Math.random() * questions.length)];
    return { question: randomQuestion.question, answer: randomQuestion.answer };
  },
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
