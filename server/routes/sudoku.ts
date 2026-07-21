import { Router, Request, Response } from 'express';
import { fetchSudokuFromAPI } from '../utils/sudokuApi.js';
import { loadSudokuQuestions, getSudokuCount } from '../utils/sudokuStore.js';

const router = Router();

function getQueryParam(param: unknown): string {
  if (Array.isArray(param)) return String(param[0] || '');
  if (param === null || param === undefined) return '';
  return String(param);
}

function getQueryNumber(param: unknown, defaultValue: number): number {
  const num = parseInt(getQueryParam(param), 10);
  return isNaN(num) ? defaultValue : num;
}

// GET /api/sudoku/random — fetch new sudoku, save to sudoku_questions.json
router.get('/random', async (req: Request, res: Response) => {
  const difficulty = getQueryParam(req.query.difficulty) || 'easy';
  try {
    const item = await fetchSudokuFromAPI(difficulty, { saveToFile: true });
    res.json({ success: true, data: item, saved: true, total: getSudokuCount() });
  } catch {
    res.status(500).json({ success: false, error: 'Failed to retrieve Sudoku puzzle' });
  }
});

// GET /api/sudoku — list saved sudoku from sudoku_questions.json
router.get('/', (req: Request, res: Response) => {
  const page = Math.max(1, getQueryNumber(req.query.page, 1));
  const limit = Math.min(100, Math.max(1, getQueryNumber(req.query.limit, 20)));
  const difficulty = getQueryParam(req.query.difficulty);

  let items = loadSudokuQuestions();
  if (difficulty) items = items.filter(q => q.difficulty === difficulty);

  const total = items.length;
  const totalPages = Math.ceil(total / limit) || 1;
  const start = (page - 1) * limit;
  const data = items.slice(start, start + limit);

  res.json({
    success: true,
    data,
    pagination: { page, limit, total, total_pages: totalPages },
  });
});

export default router;
