import { Router, Request, Response } from 'express';
import { apiKeyAuth } from '../middleware/apiKeyAuth.js';
import { riddles } from '../db/store.js';

const router = Router();

// Sample riddles database for backend routes representation
const sampleRiddles = [
  { question: '什么有钥匙但没有锁？', answer: '钢琴' },
  { question: '什么东西越洗越脏？', answer: '水' },
  { question: '什么字大家看了都说没用？', answer: '没用' },
  { question: '什么树在冬天不会落叶？', answer: '常青树' },
  { question: '什么门人人都不想进去？', answer: '鬼门关' }
];

/**
 * Reservoir sampling — picks k random items from any iterable in a single O(n) pass.
 * Avoids allocating a full sorted copy of the 515K collection on every request.
 */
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

/**
 * GET /api/public/riddles
 * Protected by API Key Auth with 'read:questions' permission.
 */
router.get('/riddles', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 10;
  res.json({
    success: true,
    data: sampleRiddles.slice(0, limit)
  });
});

/**
 * GET /api/public/categories
 * Protected by API Key Auth with 'read:categories' permission.
 */
router.get('/categories', apiKeyAuth('read:categories'), (req: Request, res: Response) => {
  res.json({
    success: true,
    data: ['脑筋急转弯', '逻辑谜题', '趣味问答', '数学谜题']
  });
});

/**
 * GET /api/public/random
 * Returns 5 truly random riddles from the full 515K+ database using reservoir sampling.
 * Protected by API Key Auth with 'read:questions' permission.
 */
router.get('/random', apiKeyAuth('read:questions'), async (req: Request, res: Response) => {
  const total = riddles.size;

  if (total === 0) {
    // Fallback to sample data if packs haven't loaded yet
    const fallback = reservoirSample(sampleRiddles, 5);
    res.json({ success: true, count: fallback.length, total: sampleRiddles.length, data: fallback });
    return;
  }

  const selected = reservoirSample(riddles.values(), 5).map(r => ({
    id: r.id,
    question: r.question,
    answer: r.answer,
    category: r.category,
    source: r.source,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  }));

  res.json({
    success: true,
    count: selected.length,
    total: total,
    data: selected,
  });
});

export default router;
