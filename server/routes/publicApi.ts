import { Router, Request, Response } from 'express';
import { apiKeyAuth } from '../middleware/apiKeyAuth.js';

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
 * GET /api/v1/riddles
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
 * GET /api/v1/categories
 * Protected by API Key Auth with 'read:categories' permission.
 */
router.get('/categories', apiKeyAuth('read:categories'), (req: Request, res: Response) => {
  res.json({
    success: true,
    data: ['脑筋急转弯', '逻辑谜题', '趣味问答', '数学谜题']
  });
});

/**
 * GET /api/v1/random
 * Protected by API Key Auth with 'read:questions' permission.
 */
router.get('/random', apiKeyAuth('read:questions'), (req: Request, res: Response) => {
  const random = sampleRiddles[Math.floor(Math.random() * sampleRiddles.length)];
  res.json({
    success: true,
    data: random
  });
});

export default router;
