import { Router, Request, Response } from 'express';
import { apiKeyAuth } from '../middleware/apiKeyAuth.js';
import { riddles } from '../db/store.js';
import type {
  ApiV1Riddle,
  ApiV1RiddleDetail,
  ApiV1Category,
  ApiV1CategoryDetail,
  ApiV1Stats,
  ApiV1Pagination,
  ApiV1SearchResponse,
  ApiV1RiddlesResponse,
  ApiV1CategoriesResponse,
  ApiV1HealthResponse,
  ApiV1InfoResponse,
  ApiV1ErrorResponse,
  Riddle
} from '../types/index.js';

const router = Router();

// Set UTF-8 charset for all responses in this router
router.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});

// Simple in-memory cache
const cache = new Map<string, { data: any; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// Helper to safely extract string from query parameter
function getQueryParam(param: any): string {
  if (Array.isArray(param)) {
    return String(param[0] || '');
  }
  if (param === null || param === undefined) {
    return '';
  }
  return String(param);
}

// Helper to safely extract number from query parameter
function getQueryNumber(param: any, defaultValue: number): number {
  const str = getQueryParam(param);
  const num = parseInt(str, 10);
  return isNaN(num) ? defaultValue : num;
}

function getCache(key: string): any | null {
  const cached = cache.get(key);
  if (!cached) return null;
  if (Date.now() > cached.expiresAt) {
    cache.delete(key);
    return null;
  }
  return cached.data;
}

function setCache(key: string, data: any): void {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// Convert internal Riddle to ApiV1Riddle
function toApiV1Riddle(riddle: Riddle): ApiV1Riddle {
  return {
    id: riddle.id,
    question: riddle.question,
    answer: riddle.answer,
    category: riddle.category,
    source: riddle.source,
    createdAt: riddle.createdAt.toISOString(),
    updatedAt: riddle.updatedAt.toISOString(),
  };
}

// Pagination helper
function paginate<T>(items: T[], page: number, limit: number): { data: T[]; pagination: ApiV1Pagination } {
  const maxLimit = 100;
  const actualLimit = Math.min(limit, maxLimit);
  const offset = (page - 1) * actualLimit;
  const total = items.length;
  const totalPages = Math.ceil(total / actualLimit);
  
  return {
    data: items.slice(offset, offset + actualLimit),
    pagination: {
      page,
      limit: actualLimit,
      total,
      total_pages: totalPages,
    },
  };
}

// Search helper (fuzzy search)
function searchRiddles(query: string, category?: string): Riddle[] {
  const allRiddles = Array.from(riddles.values());
  const lowerQuery = query.toLowerCase();
  
  return allRiddles.filter(riddle => {
    const matchesQuery = 
      riddle.question.toLowerCase().includes(lowerQuery) ||
      riddle.answer.toLowerCase().includes(lowerQuery);
    
    const matchesCategory = !category || riddle.category === category;
    
    return matchesQuery && matchesCategory;
  });
}

// GET /health - Health check endpoint (no authentication required)
router.get('/health', (_req: Request, res: Response) => {
  const response: ApiV1HealthResponse = {
    status: 'healthy',
    version: '1.0.0',
    database: 'connected',
    timestamp: new Date().toISOString(),
  };
  res.json(response);
});

// GET / - API information endpoint (no authentication required)
router.get('/', (_req: Request, res: Response) => {
  const response: ApiV1InfoResponse = {
    name: 'Riddle Hub API',
    version: '1.0.0',
    authentication: 'API Key',
    endpoints: {
      search: '/api/v1/search',
      riddles: '/api/v1/riddles',
      categories: '/api/v1/categories',
    },
  };
  res.json(response);
});

// GET /api/v1/search - Search riddles
router.get('/search', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
  const { q, page, limit, category, tags, sort, order } = req.query;
  
  const queryStr = getQueryParam(q);
  const pageNum = getQueryNumber(page, 1);
  const limitNum = getQueryNumber(limit, 20);
  const categoryStr = getQueryParam(category);
  const tagsStr = getQueryParam(tags);
  const sortStr = sort ? String(sort) : undefined;
  const orderStr = (order ? String(order) : 'asc').toLowerCase();
  
  if (!queryStr) {
    const error: ApiV1ErrorResponse = {
      error: {
        code: 'INVALID_QUERY',
        message: 'Query parameter "q" is required',
      },
    };
    res.status(400).json(error);
    return;
  }
  
  // Search riddles
  const results = searchRiddles(queryStr, categoryStr || undefined);
  
  // Filter by tags if provided (source-based for backward compat)
  let filteredResults = results;
  if (tagsStr) {
    const tagArray = tagsStr.split(',');
    filteredResults = results.filter(r =>
      tagArray.some((tag: string) => r.source.includes(tag))
    );
  }
  
  // Sort
  if (sortStr) {
    filteredResults.sort((a, b) => {
      let valA = (a as any)[sortStr];
      let valB = (b as any)[sortStr];
      
      if (valA instanceof Date) valA = valA.getTime();
      if (valB instanceof Date) valB = valB.getTime();
      
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      
      if (valA < valB) return orderStr === 'desc' ? 1 : -1;
      if (valA > valB) return orderStr === 'desc' ? -1 : 1;
      return 0;
    });
  }

  const apiRiddles = filteredResults.map(toApiV1Riddle);
  const { data, pagination } = paginate(apiRiddles, pageNum, limitNum);
  
  const response: ApiV1SearchResponse = {
    query: queryStr,
    results: data,
    pagination,
  };
  
  res.json(response);
});

// GET /api/v1/riddles - Get paginated riddles
router.get('/riddles', apiKeyAuth('read:questions'), async (req: Request, res: Response) => {
  const { page = '1', limit = '50', category, sort, order } = req.query;
  
  const pageNum = parseInt(page as string) || 1;
  const limitNum = parseInt(limit as string) || 50;
  const sortStr = sort ? String(sort) : undefined;
  const orderStr = (order ? String(order) : 'asc').toLowerCase();



  // Filter riddles
  let filteredRiddles = Array.from(riddles.values());
  
  if (category && typeof category === 'string') {
    filteredRiddles = filteredRiddles.filter(r => r.category === category);
  }
  
  // Sort
  if (sortStr) {
    filteredRiddles.sort((a, b) => {
      let valA = (a as any)[sortStr];
      let valB = (b as any)[sortStr];
      
      if (valA instanceof Date) valA = valA.getTime();
      if (valB instanceof Date) valB = valB.getTime();
      
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();
      
      if (valA < valB) return orderStr === 'desc' ? 1 : -1;
      if (valA > valB) return orderStr === 'desc' ? -1 : 1;
      return 0;
    });
  }

  const apiRiddles = filteredRiddles.map(toApiV1Riddle);
  const { data, pagination } = paginate(apiRiddles, pageNum, limitNum);
  
  const response: ApiV1RiddlesResponse = {
    success: true,
    data,
    pagination,
  };
  
  res.json(response);
});

// Reservoir sampling — picks k random items from an iterable in a single O(n) pass.
// Far more efficient than [...all].sort(random) when the collection is large (515K+).
function reservoirSample<T>(source: Iterable<T>, k: number): T[] {
  const reservoir: T[] = [];
  let i = 0;
  for (const item of source) {
    if (i < k) {
      reservoir.push(item);
    } else {
      const j = Math.floor(Math.random() * (i + 1));
      if (j < k) reservoir[j] = item;
    }
    i++;
  }
  return reservoir;
}

// GET /api/v1/riddles/random - Get random riddles
// GET /api/v1/riddles/random - Get random riddles
router.get('/riddles/random', apiKeyAuth('read:questions'), async (req: Request, res: Response) => {
  const { limit = '5', category } = req.query;
  const limitNum = Math.min(parseInt(limit as string) || 5, 100);

  let source: Iterable<Riddle>;

  if (category && typeof category === 'string') {
    const cat = category;
    source = (function* () {
      for (const r of riddles.values()) {
        if (r.category === cat) yield r;
      }
    })();
  } else {
    source = riddles.values();
  }

  const selected = reservoirSample(source, limitNum);
  const apiRiddles = selected.map(toApiV1Riddle);

  res.json({
    success: true,
    count: apiRiddles.length,
    total: riddles.size,
    data: apiRiddles,
  });
});

// GET /api/v1/riddles/:id - Get single riddle by ID
router.get('/riddles/:id', apiKeyAuth('read:questions'), async (req: Request, res: Response) => {
  const { id } = req.params;
  const idStr = getQueryParam(id);
  
  const riddle = riddles.get(idStr);
  
  if (!riddle) {
    const error: ApiV1ErrorResponse = {
      error: {
        code: 'NOT_FOUND',
        message: 'Riddle not found',
      },
    };
    res.status(404).json(error);
    return;
  }
  
  const response: ApiV1RiddleDetail = {
    id: riddle.id,
    question: riddle.question,
    answer: riddle.answer,
    metadata: {
      category: riddle.category,
      difficulty: riddle.difficulty || 'easy',
    },
  };
  
  res.json(response);
});

// GET /api/v1/categories - Get all categories
router.get('/categories', apiKeyAuth('read:categories'), (req: Request, res: Response) => {
  const cacheKey = 'categories';
  const cached = getCache(cacheKey);
  
  if (cached) {
    res.json(cached);
    return;
  }
  
  // Count riddles by category
  const categoryMap = new Map<string, number>();
  Array.from(riddles.values()).forEach(riddle => {
    const count = categoryMap.get(riddle.category) || 0;
    categoryMap.set(riddle.category, count + 1);
  });
  
  const categories: ApiV1Category[] = Array.from(categoryMap.entries()).map(([name, count]) => ({
    name,
    count,
  }));
  
  const response: ApiV1CategoriesResponse = {
    data: categories,
  };
  
  setCache(cacheKey, response);
  res.json(response);
});

// GET /api/v1/categories/:name - Get category detail with riddles
router.get('/categories/:name', apiKeyAuth('read:categories'), async (req: Request, res: Response) => {
  const { name } = req.params;
  const nameStr = getQueryParam(name);
  const { page, limit } = req.query;
  
  const pageNum = getQueryNumber(page, 1);
  const limitNum = getQueryNumber(limit, 20);
  
  const categoryRiddles = Array.from(riddles.values()).filter(r => r.category === nameStr);
  
  if (categoryRiddles.length === 0) {
    const error: ApiV1ErrorResponse = {
      error: {
        code: 'NOT_FOUND',
        message: 'Category not found',
      },
    };
    res.status(404).json(error);
    return;
  }
  
  const apiRiddles = categoryRiddles.map(toApiV1Riddle);
  const { data, pagination } = paginate(apiRiddles, pageNum, limitNum);
  
  const response: ApiV1CategoryDetail = {
    name: nameStr,
    count: categoryRiddles.length,
    questions: data,
  };
  
  res.json(response);
});

// GET /api/v1/stats - Get statistics
router.get('/stats', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
  const cacheKey = 'stats';
  const cached = getCache(cacheKey);
  
  if (cached) {
    res.json(cached);
    return;
  }
  
  const allRiddles = Array.from(riddles.values());
  const categories = new Set(allRiddles.map(r => r.category));
  
  const response: ApiV1Stats = {
    total_questions: allRiddles.length,
    categories: categories.size,
    languages: ['中文', '英文'],
    last_updated: new Date().toISOString(),
  };
  
  setCache(cacheKey, response);
  res.json(response);
});

export default router;
