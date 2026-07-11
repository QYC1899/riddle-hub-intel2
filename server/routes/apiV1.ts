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
    difficulty: riddle.difficulty,
    tags: riddle.tags,
    source: riddle.packName,
    createdAt: riddle.createdAt.toISOString(),
    updatedAt: riddle.createdAt.toISOString(),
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
function searchRiddles(query: string, category?: string, difficulty?: string): Riddle[] {
  const allRiddles = Array.from(riddles.values());
  const lowerQuery = query.toLowerCase();
  
  return allRiddles.filter(riddle => {
    const matchesQuery = 
      riddle.question.toLowerCase().includes(lowerQuery) ||
      riddle.answer.toLowerCase().includes(lowerQuery) ||
      riddle.tags.some(tag => tag.toLowerCase().includes(lowerQuery));
    
    const matchesCategory = !category || riddle.category === category;
    const matchesDifficulty = !difficulty || riddle.difficulty === difficulty;
    
    return matchesQuery && matchesCategory && matchesDifficulty;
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
  const { q, page, limit, category, difficulty, tags } = req.query;
  
  const queryStr = getQueryParam(q);
  const pageNum = getQueryNumber(page, 1);
  const limitNum = getQueryNumber(limit, 20);
  const categoryStr = getQueryParam(category);
  const difficultyStr = getQueryParam(difficulty);
  const tagsStr = getQueryParam(tags);
  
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
  const results = searchRiddles(queryStr, categoryStr || undefined, difficultyStr || undefined);
  
  // Filter by tags if provided
  let filteredResults = results;
  if (tagsStr) {
    const tagArray = tagsStr.split(',');
    filteredResults = results.filter(r => 
      tagArray.some((tag: string) => r.tags.includes(tag))
    );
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
router.get('/riddles', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
  const { page = '1', limit = '50', category, difficulty } = req.query;
  
  const pageNum = parseInt(page as string) || 1;
  const limitNum = parseInt(limit as string) || 50;
  
  // Filter riddles
  let filteredRiddles = Array.from(riddles.values());
  
  if (category && typeof category === 'string') {
    filteredRiddles = filteredRiddles.filter(r => r.category === category);
  }
  
  if (difficulty && typeof difficulty === 'string') {
    filteredRiddles = filteredRiddles.filter(r => r.difficulty === difficulty);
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

// GET /api/v1/riddles/:id - Get single riddle by ID
router.get('/riddles/:id', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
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
      difficulty: riddle.difficulty,
    },
  };
  
  res.json(response);
});

// GET /api/v1/riddles/random - Get random riddles
router.get('/riddles/random', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
  const { limit = '1', category, difficulty } = req.query;
  
  const limitNum = Math.min(parseInt(limit as string) || 1, 100);
  
  let filteredRiddles = Array.from(riddles.values());
  
  if (category && typeof category === 'string') {
    filteredRiddles = filteredRiddles.filter(r => r.category === category);
  }
  
  if (difficulty && typeof difficulty === 'string') {
    filteredRiddles = filteredRiddles.filter(r => r.difficulty === difficulty);
  }
  
  // Shuffle and take limit
  const shuffled = [...filteredRiddles].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, limitNum);
  
  const apiRiddles = selected.map(toApiV1Riddle);
  
  res.json({
    success: true,
    data: apiRiddles,
  });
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
router.get('/categories/:name', apiKeyAuth('read:categories'), (req: Request, res: Response) => {
  const { name } = req.params;
  const nameStr = getQueryParam(name);
  const { page, limit } = req.query;
  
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
  
  const pageNum = getQueryNumber(page, 1);
  const limitNum = getQueryNumber(limit, 20);
  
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
    languages: ['中文'],
    last_updated: new Date().toISOString(),
  };
  
  setCache(cacheKey, response);
  res.json(response);
});

export default router;
