import { fetchPackMetadata, loadRiddlesFromJSON, metadataToPack } from '../data/jsonLoader';
import type { Riddle, Pack } from '../types';
import type { ApiKey, ApiKeyLog, ApiKeyCreationForm, ApiKeyStatus, ApiKeyPermission } from '../types/apiKey';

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

// -- User-scoped API key storage ----------------------------------------------
// Keys are namespaced per user so that logging out hides another user's keys,
// and logging in restores only the current user's keys.

// Bootstrap: read stored user immediately so storage key is correct
// before AuthContext has a chance to call setUserId().
let _currentUserId: string | null = (() => {
  try {
    const stored = localStorage.getItem('user');
    if (stored) return (JSON.parse(stored) as { id?: string })?.id ?? null;
  } catch { /* ignore */ }
  return null;
})();

function apiKeysStorageKey(): string {
  return _currentUserId ? `riddle:api_keys:${_currentUserId}` : 'riddle:api_keys:guest';
}
function apiKeyLogsStorageKey(): string {
  return _currentUserId ? `riddle:api_key_logs:${_currentUserId}` : 'riddle:api_key_logs:guest';
}

// Helper functions for API Keys
function generateRawApiKey(environment: 'live' | 'test'): string {
  const array = new Uint8Array(32);
  window.crypto.getRandomValues(array);
  const secret = Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  return `rk_${environment}_${secret}`;
}

async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// API Simulation Layer
export const api = {

  // -- Auth helpers (call these from AuthContext) ---------------------------
  setUserId(userId: string): void {
    _currentUserId = userId;
    clearCache();
  },

  clearUserId(): void {
    _currentUserId = null;
    clearCache();
  },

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
      { id: '1', name: '???', email: 'admin@example.com', role: 'admin', createdAt: '2024-01-01' },
      { id: '2', name: '??', email: 'editor@example.com', role: 'editor', createdAt: '2024-01-02' },
      { id: '3', name: '??', email: 'user@example.com', role: 'user', createdAt: '2024-01-03' },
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
        title: '??????????',
        content: '?????????...',
        category: '??',
        tags: ['??', '??'],
        author: '???',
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
  async deleteUpload(_id: string): Promise<boolean> {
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
        title: '??',
        message: '???????????!',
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
  async suggestTags(_content: string): Promise<string[]> {
    // Simulated AI tag suggestions
    return ['riddle', 'brain-teaser', 'puzzle'];
  },

  // POST /api/ai/duplicate-detection
  async detectDuplicates(_content: string): Promise<Array<{ id: string; similarity: number }>> {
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

  // ==================== API KEY MANAGEMENT ====================
  async createApiKey(data: ApiKeyCreationForm): Promise<{ apiKey: ApiKey; rawKey: string }> {
    const rawKey = generateRawApiKey(data.environment);
    const keyHash = await sha256(rawKey);
    const prefix = `rk_${data.environment}_${rawKey.split('_')[2].substring(0, 4)}`;

    let expiresAt: string | null = null;
    if (data.expiration !== 'never') {
      const date = new Date();
      if (data.expiration === '30') {
        date.setDate(date.getDate() + 30);
      } else if (data.expiration === '90') {
        date.setDate(date.getDate() + 90);
      } else if (data.expiration === 'custom' && data.customExpirationDate) {
        expiresAt = new Date(data.customExpirationDate).toISOString();
      }
      if (data.expiration !== 'custom') {
        expiresAt = date.toISOString();
      }
    }

    const id = `key_${Math.random().toString(36).substring(2, 10)}`;
    const apiKey: ApiKey = {
      id,
      name: data.name,
      description: data.description,
      keyHash,
      prefix,
      permissions: data.permissions,
      environment: data.environment,
      createdAt: new Date().toISOString(),
      expiresAt,
      lastUsed: null,
      requestCount: 0,
      status: 'active'
    };

    const storedKeys = localStorage.getItem(apiKeysStorageKey());
    const keys: ApiKey[] = storedKeys ? JSON.parse(storedKeys) : [];
    keys.push(apiKey);
    localStorage.setItem(apiKeysStorageKey(), JSON.stringify(keys));

    return { apiKey, rawKey };
  },

  async getApiKeys(environment?: 'live' | 'test'): Promise<ApiKey[]> {
    const storedKeys = localStorage.getItem(apiKeysStorageKey());
    let keys: ApiKey[] = storedKeys ? JSON.parse(storedKeys) : [];
    
    // Check and auto-expire keys
    const now = new Date();
    let changed = false;
    keys = keys.map(k => {
      if (k.status === 'active' && k.expiresAt && now > new Date(k.expiresAt)) {
        changed = true;
        return { ...k, status: 'expired' as const };
      }
      return k;
    });

    if (changed) {
      localStorage.setItem(apiKeysStorageKey(), JSON.stringify(keys));
    }

    if (environment) {
      keys = keys.filter(k => k.environment === environment);
    }
    return keys;
  },

  async updateApiKeyStatus(id: string, status: ApiKeyStatus): Promise<ApiKey | null> {
    const keys = await this.getApiKeys();
    const index = keys.findIndex(k => k.id === id);
    if (index === -1) return null;
    keys[index].status = status;
    localStorage.setItem(apiKeysStorageKey(), JSON.stringify(keys));
    return keys[index];
  },

  async deleteApiKey(id: string): Promise<boolean> {
    const keys = await this.getApiKeys();
    const filtered = keys.filter(k => k.id !== id);
    localStorage.setItem(apiKeysStorageKey(), JSON.stringify(filtered));

    // Cleanup associated logs
    const storedLogs = localStorage.getItem(apiKeyLogsStorageKey());
    if (storedLogs) {
      const logs: ApiKeyLog[] = JSON.parse(storedLogs);
      const filteredLogs = logs.filter(l => l.apiKeyId !== id);
      localStorage.setItem(apiKeyLogsStorageKey(), JSON.stringify(filteredLogs));
    }
    return true;
  },

  async regenerateApiKey(id: string): Promise<{ apiKey: ApiKey; rawKey: string } | null> {
    const keys = await this.getApiKeys();
    const index = keys.findIndex(k => k.id === id);
    if (index === -1) return null;

    const key = keys[index];
    const rawKey = generateRawApiKey(key.environment);
    const keyHash = await sha256(rawKey);
    const prefix = `rk_${key.environment}_${rawKey.split('_')[2].substring(0, 4)}`;

    key.keyHash = keyHash;
    key.prefix = prefix;
    key.createdAt = new Date().toISOString();
    key.status = 'active';

    localStorage.setItem(apiKeysStorageKey(), JSON.stringify(keys));
    return { apiKey: key, rawKey };
  },

  async getApiKeyLogs(apiKeyId?: string): Promise<ApiKeyLog[]> {
    const storedLogs = localStorage.getItem(apiKeyLogsStorageKey());
    let logs: ApiKeyLog[] = storedLogs ? JSON.parse(storedLogs) : [];
    if (apiKeyId) {
      logs = logs.filter(l => l.apiKeyId === apiKeyId);
    }
    return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  },

  async simulateProtectedRequest(
    method: string,
    endpoint: string,
    headers: Record<string, string>,
    queryParams?: Record<string, string>
  ): Promise<{ status: number; headers: Record<string, string>; body: any }> {
    const startTime = performance.now();
    let rawKey: string | undefined;

    const authHeader = headers['Authorization'] || headers['authorization'];
    if (authHeader?.startsWith('Bearer ')) {
      rawKey = authHeader.substring(7);
    } else {
      rawKey = headers['X-API-Key'] || headers['x-api-key'];
    }

    const simCache: Map<string, { data: any; ts: number }> =
      (window as any).__riddleApiCache || ((window as any).__riddleApiCache = new Map());
    const CACHE_TTL = 5 * 60 * 1000;
    const HOURLY_LIMIT = 100;
    const DAILY_LIMIT = 1000;
    const HOURLY_MS = 60 * 60 * 1000;
    const DAILY_MS = 24 * 60 * 60 * 1000;
    const now = Date.now();
    const cacheKey = `${method}:${endpoint}:${JSON.stringify(queryParams || {})}`;

    const RIDDLES = [
      { id: '0001', question: '二三四五六七八九', answer: '缺衣少食', category: '成语谜', difficulty: 'hard', tags: ['成语', '文字谜'], source: 'Classic' },
      { id: '0002', question: '什么动物走路不用脚？', answer: '蛇', category: '动物谜', difficulty: 'easy', tags: ['动物', '儿童'], source: 'Popular' },
      { id: '0003', question: '没有腿却会走，没有嘴却会响，没有翅膀却会飞', answer: '时间', category: '哲理谜', difficulty: 'medium', tags: ['哲理', '经典'], source: 'Classic' },
      { id: '0004', question: '什么越洗越脏？', answer: '水', category: '趣味谜', difficulty: 'easy', tags: ['趣味', '儿童'], source: 'Popular' },
      { id: '0005', question: '什么门永远关不上？', answer: '球门', category: '趣味谜', difficulty: 'easy', tags: ['趣味', '体育'], source: 'Popular' },
      { id: '0006', question: '一个人一条腿站着，一个人两条腿坐着，一个人三条腿走路', answer: '猫头鹰、人、老人', category: '逻辑谜', difficulty: 'hard', tags: ['逻辑', '推理'], source: 'Classic' },
      { id: '0007', question: '身穿绿衣裳，肚里水汪汪，生的儿子多，个个黑脸膛', answer: '西瓜', category: '植物谜', difficulty: 'easy', tags: ['植物', '水果', '儿童'], source: 'Classic' },
      { id: '0008', question: '麻屋子，红帐子，里面住个白胖子', answer: '花生', category: '植物谜', difficulty: 'easy', tags: ['植物', '食物'], source: 'Classic' },
      { id: '0009', question: '两棵小树十个叉，不长叶子不开花，能写会算还会画', answer: '手', category: '人体谜', difficulty: 'medium', tags: ['人体', '经典'], source: 'Classic' },
      { id: '0010', question: '一年四季不穿衣，颜色白里带着黑', answer: '斑马', category: '动物谜', difficulty: 'easy', tags: ['动物'], source: 'Popular' },
      { id: '0011', question: '一生都在走，却从不离家', answer: '时钟', category: '物品谜', difficulty: 'medium', tags: ['物品', '哲理'], source: 'Classic' },
      { id: '0012', question: '什么东西有耳朵却听不见？', answer: '玉米', category: '植物谜', difficulty: 'easy', tags: ['植物', '趣味'], source: 'Popular' },
      { id: '0013', question: '什么越多越减少？', answer: '年龄', category: '哲理谜', difficulty: 'medium', tags: ['哲理', '生活'], source: 'Classic' },
      { id: '0014', question: '前面来了一群鹅，扑通扑通跳下河，等到主人来唤它，身上一根毛也没有', answer: '芝麻', category: '植物谜', difficulty: 'hard', tags: ['植物', '经典'], source: 'Classic' },
      { id: '0015', question: '什么字读起来最多？', answer: '"多"字', category: '文字谜', difficulty: 'easy', tags: ['文字', '趣味'], source: 'Popular' },
      { id: '0016', question: '狐狸为什么跑得快？', answer: '因为腿长', category: '动物谜', difficulty: 'easy', tags: ['动物', '趣味', '儿童'], source: 'Popular' },
      { id: '0017', question: '一只狐狸在森林里找到了什么？', answer: '出路', category: '动物谜', difficulty: 'easy', tags: ['动物', '趣味'], source: 'Popular' },
      { id: '0018', question: '什么狗不咬人？', answer: '热狗', category: '趣味谜', difficulty: 'easy', tags: ['趣味', '食物', '动物'], source: 'Popular' },
      { id: '0019', question: '什么苹果不能吃？', answer: 'Apple 手机', category: '趣味谜', difficulty: 'easy', tags: ['趣味', '现代'], source: 'Modern' },
      { id: '0020', question: '一加一什么时候等于三？', answer: '秤不准的时候', category: '数学谜', difficulty: 'medium', tags: ['数学', '趣味'], source: 'Classic' },
    ];

    const ALL_CATS = ['成语谜','动物谜','哲理谜','趣味谜','植物谜','逻辑谜','人体谜','物品谜','文字谜','数学谜'];

    const filterRiddles = (p: { q?: string; answer?: string; tag?: string; category?: string; difficulty?: string }) => {
      let results = [...RIDDLES];
      if (p.q) {
        const isExact = p.q.startsWith('"') && p.q.endsWith('"');
        const term = (isExact ? p.q.slice(1, -1) : p.q).toLowerCase();
        results = isExact
          ? results.filter(r => r.question.toLowerCase() === term || r.answer.toLowerCase() === term)
          : results.filter(r => r.question.toLowerCase().includes(term) || r.answer.toLowerCase().includes(term));
      }
      if (p.answer) results = results.filter(r => r.answer.toLowerCase().includes(p.answer!.toLowerCase()));
      if (p.tag)    results = results.filter(r => r.tags.some(t => t.toLowerCase().includes(p.tag!.toLowerCase())));
      if (p.category)   results = results.filter(r => r.category.toLowerCase().includes(p.category!.toLowerCase()));
      if (p.difficulty) results = results.filter(r => r.difficulty === p.difficulty!.toLowerCase());
      return results;
    };

    const paginateArr = (items: any[], pg: number, lim: number) => {
      const total = items.length;
      return { data: items.slice((pg - 1) * lim, pg * lim), pagination: { page: pg, limit: lim, total, total_pages: Math.ceil(total / lim) } };
    };

    const logAndReturn = async (status: number, body: any, ak?: ApiKey, extraHeaders?: Record<string, string>) => {
      const latency = Math.round(performance.now() - startTime);
      const logEntry: ApiKeyLog = {
        id: `log_${Math.random().toString(36).substring(2, 10)}`,
        apiKeyId: ak?.id || 'anonymous', keyName: ak?.name || 'Anonymous',
        endpoint, method, timestamp: new Date().toISOString(),
        ip: '192.168.1.' + Math.floor(Math.random() * 254 + 1),
        status, latency, responseSize: JSON.stringify(body).length
      };
      const storedLogs = localStorage.getItem(apiKeyLogsStorageKey());
      const logs: ApiKeyLog[] = storedLogs ? JSON.parse(storedLogs) : [];
      logs.push(logEntry);
      localStorage.setItem(apiKeyLogsStorageKey(), JSON.stringify(logs.slice(-500)));
      if (ak) {
        const allKeys = await this.getApiKeys();
        const idx = allKeys.findIndex(k => k.id === ak.id);
        if (idx !== -1) { allKeys[idx].requestCount += 1; allKeys[idx].lastUsed = new Date().toISOString(); localStorage.setItem(apiKeysStorageKey(), JSON.stringify(allKeys)); }
      }
      return { status, headers: { 'Content-Type': 'application/json', 'X-Powered-By': 'RiddleHub-API/1.0', 'Access-Control-Allow-Origin': '*', ...(extraHeaders || {}) }, body };
    };

    const normalEndpoint = endpoint.split('?')[0].replace(/\/+$/, '');

    if (normalEndpoint === '/health' || normalEndpoint === 'health') {
      return logAndReturn(200, { status: 'healthy', version: '1.0.0', database: 'connected', timestamp: new Date().toISOString() }, undefined, { 'X-Cache': 'MISS' });
    }
    if (normalEndpoint === '/' || normalEndpoint === '') {
      return logAndReturn(200, { name: 'Riddle Hub API', version: '1.0.0', authentication: 'API Key', endpoints: { search: '/api/v1/search', riddles: '/api/v1/riddles', categories: '/api/v1/categories', stats: '/api/v1/stats' } }, undefined, { 'X-Cache': 'MISS' });
    }

    if (!rawKey) {
      return logAndReturn(401, { error: { code: 'MISSING_API_KEY', message: 'Authentication required. Provide an API key via X-API-Key or Authorization Bearer.' } });
    }

    const allKeys = await this.getApiKeys();
    const hash = await sha256(rawKey);
    const apiKey = allKeys.find(k => k.keyHash === hash);
    if (!apiKey)                      return logAndReturn(401, { error: { code: 'INVALID_API_KEY',   message: 'API key is invalid.' } });
    if (apiKey.status === 'disabled') return logAndReturn(403, { error: { code: 'API_KEY_DISABLED', message: 'API key is disabled.' } }, apiKey);
    if (apiKey.status === 'expired')  return logAndReturn(403, { error: { code: 'API_KEY_EXPIRED',  message: 'API key has expired.' } }, apiKey);

    const rlStoreRaw = sessionStorage.getItem('riddle:api_rl_v2');
    const rlStore: Record<string, { hCount: number; hReset: number; dCount: number; dReset: number }> = rlStoreRaw ? JSON.parse(rlStoreRaw) : {};
    let rl = rlStore[apiKey.id] || { hCount: 0, hReset: now + HOURLY_MS, dCount: 0, dReset: now + DAILY_MS };
    if (now > rl.hReset) { rl.hCount = 0; rl.hReset = now + HOURLY_MS; }
    if (now > rl.dReset) { rl.dCount = 0; rl.dReset = now + DAILY_MS; }
    const rlHeaders = {
      'X-RateLimit-Limit-Hour':    String(HOURLY_LIMIT),
      'X-RateLimit-Remaining-Hour':String(Math.max(0, HOURLY_LIMIT - rl.hCount - 1)),
      'X-RateLimit-Reset-Hour':    String(Math.ceil(rl.hReset / 1000)),
      'X-RateLimit-Limit-Day':     String(DAILY_LIMIT),
      'X-RateLimit-Remaining-Day': String(Math.max(0, DAILY_LIMIT - rl.dCount - 1)),
      'X-RateLimit-Reset-Day':     String(Math.ceil(rl.dReset / 1000)),
    };
    if (rl.hCount >= HOURLY_LIMIT) { rlStore[apiKey.id] = rl; sessionStorage.setItem('riddle:api_rl_v2', JSON.stringify(rlStore)); return logAndReturn(429, { error: { code: 'RATE_LIMIT_EXCEEDED', message: `Hourly limit of ${HOURLY_LIMIT} exceeded.` } }, apiKey, rlHeaders); }
    if (rl.dCount >= DAILY_LIMIT)  { rlStore[apiKey.id] = rl; sessionStorage.setItem('riddle:api_rl_v2', JSON.stringify(rlStore)); return logAndReturn(429, { error: { code: 'RATE_LIMIT_EXCEEDED', message: `Daily limit of ${DAILY_LIMIT} exceeded.` } }, apiKey, rlHeaders); }
    rl.hCount += 1; rl.dCount += 1; rlStore[apiKey.id] = rl;
    sessionStorage.setItem('riddle:api_rl_v2', JSON.stringify(rlStore));

    const requirePerm = (perm: ApiKeyPermission): { error: { code: string; message: string } } | null =>
      apiKey.permissions.includes(perm) ? null : { error: { code: 'INSUFFICIENT_PERMISSIONS', message: `This key lacks permission: ${perm}` } };

    const tryCache = () => { const c = simCache.get(cacheKey); return (c && now - c.ts < CACHE_TTL) ? c.data : null; };

    const qp = queryParams || {};
    const page = Math.max(1, parseInt(qp.page || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(qp.limit || '20')));

    if (normalEndpoint.endsWith('/search')) {
      const pErr = requirePerm('read:questions'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const cached = tryCache(); const xCache = cached ? 'HIT' : 'MISS'; let resp: any;
      if (cached) { resp = cached; } else {
        const filtered = filterRiddles({ q: qp.q, answer: qp.answer, tag: qp.tag, category: qp.category, difficulty: qp.difficulty });
        const paged = paginateArr(filtered, page, limit);
        resp = { success: true, query: qp.q || null, filters: { answer: qp.answer, tag: qp.tag, category: qp.category, difficulty: qp.difficulty }, results: paged.data, pagination: paged.pagination };
        simCache.set(cacheKey, { data: resp, ts: now });
      }
      return logAndReturn(200, resp, apiKey, { ...rlHeaders, 'X-Cache': xCache });
    }

    if (normalEndpoint.endsWith('/random')) {
      const pErr = requirePerm('read:questions'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const limitN = Math.min(50, Math.max(1, parseInt(qp.limit || '1')));
      const filtered = filterRiddles({ category: qp.category, difficulty: qp.difficulty });
      if (!filtered.length) return logAndReturn(404, { error: { code: 'NOT_FOUND', message: 'No riddles match the filters.' } }, apiKey, rlHeaders);
      const shuffled = [...filtered].sort(() => Math.random() - 0.5).slice(0, limitN);
      return logAndReturn(200, { success: true, data: limitN === 1 ? shuffled[0] : shuffled }, apiKey, { ...rlHeaders, 'X-Cache': 'MISS' });
    }

    const riddleIdMatch = normalEndpoint.match(/\/api\/v1\/riddles\/([^/]+)$/);
    if (riddleIdMatch) {
      const pErr = requirePerm('read:questions'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const riddle = RIDDLES.find(r => r.id === riddleIdMatch[1]);
      if (!riddle) return logAndReturn(404, { error: { code: 'NOT_FOUND', message: `Riddle '${riddleIdMatch[1]}' not found.` } }, apiKey, rlHeaders);
      return logAndReturn(200, { success: true, data: { id: riddle.id, question: riddle.question, answer: riddle.answer, metadata: { category: riddle.category, difficulty: riddle.difficulty, tags: riddle.tags, source: riddle.source } } }, apiKey, { ...rlHeaders, 'X-Cache': 'MISS' });
    }

    if (normalEndpoint.endsWith('/riddles')) {
      const pErr = requirePerm('read:questions'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const cached = tryCache(); const xCache = cached ? 'HIT' : 'MISS'; let resp: any;
      if (cached) { resp = cached; } else {
        const filtered = filterRiddles({ category: qp.category, difficulty: qp.difficulty });
        const paged = paginateArr(filtered, page, limit);
        resp = { success: true, data: paged.data, pagination: paged.pagination };
        simCache.set(cacheKey, { data: resp, ts: now });
      }
      return logAndReturn(200, resp, apiKey, { ...rlHeaders, 'X-Cache': xCache });
    }

    const catNameMatch = normalEndpoint.match(/\/api\/v1\/categories\/([^/]+)$/);
    if (catNameMatch) {
      const pErr = requirePerm('read:categories'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const name = decodeURIComponent(catNameMatch[1]).toLowerCase();
      const questions = RIDDLES.filter(r => r.category.toLowerCase().includes(name));
      if (!questions.length) return logAndReturn(404, { error: { code: 'NOT_FOUND', message: `Category '${catNameMatch[1]}' not found.` } }, apiKey, rlHeaders);
      const paged = paginateArr(questions, page, limit);
      return logAndReturn(200, { success: true, data: { category: catNameMatch[1], count: questions.length, questions: paged.data, pagination: paged.pagination } }, apiKey, { ...rlHeaders, 'X-Cache': 'MISS' });
    }

    if (normalEndpoint.endsWith('/categories')) {
      const pErr = requirePerm('read:categories'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const cached = tryCache(); const xCache = cached ? 'HIT' : 'MISS'; let resp: any;
      if (cached) { resp = cached; } else {
        resp = { success: true, data: ALL_CATS.map(cat => ({ name: cat, count: RIDDLES.filter(r => r.category === cat).length })) };
        simCache.set(cacheKey, { data: resp, ts: now });
      }
      return logAndReturn(200, resp, apiKey, { ...rlHeaders, 'X-Cache': xCache });
    }

    if (normalEndpoint.endsWith('/stats')) {
      const pErr = requirePerm('read:questions'); if (pErr) return logAndReturn(403, pErr, apiKey, rlHeaders);
      const cached = tryCache(); const xCache = cached ? 'HIT' : 'MISS'; let resp: any;
      if (cached) { resp = cached; } else {
        const catCounts: Record<string, number> = {}; const diffCounts: Record<string, number> = {};
        RIDDLES.forEach(r => { catCounts[r.category] = (catCounts[r.category] || 0) + 1; diffCounts[r.difficulty] = (diffCounts[r.difficulty] || 0) + 1; });
        resp = { success: true, data: { total_questions: RIDDLES.length, categories: ALL_CATS.length, category_breakdown: catCounts, difficulty_breakdown: diffCounts, languages: ['Chinese', 'English'], rate_limits: { hourly: HOURLY_LIMIT, daily: DAILY_LIMIT }, api_version: '1.0.0', last_updated: '2026-07-08' } };
        simCache.set(cacheKey, { data: resp, ts: now });
      }
      return logAndReturn(200, resp, apiKey, { ...rlHeaders, 'X-Cache': xCache });
    }

    return logAndReturn(404, { error: { code: 'NOT_FOUND', message: `Endpoint '${normalEndpoint}' not found.` } }, apiKey, rlHeaders);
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