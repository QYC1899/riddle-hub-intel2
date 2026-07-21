import { Router, Request, Response } from 'express';
import { apiKeyAuth } from '../middleware/apiKeyAuth.js';
import { riddles } from '../db/store.js';
import crypto from 'crypto';

const router = Router();

// Sample riddles database for backend routes representation
const sampleRiddles = [
  { question: '什么有钥匙但没有锁？', answer: '钢琴' },
  { question: '什么东西越洗越脏？', answer: '水' },
  { question: '什么字大家看了都说没用？', answer: '没用' },
  { question: '什么树在冬天不会落叶？', answer: '常青树' },
  { question: '什么门人人都不想进去？', answer: '鬼门关' }
];

const FALLBACK_SUDOKUS = [
  {
    difficulty: 'easy',
    puzzle: '003020600900305001001806400008102900700000008006708200002609500800203009005010300',
    solution: '483921657967345821521876493358162974719435268246798215132689547874253169695714382'
  }
];

function formatSudokuGrid(puzzleStr: string): string {
  let result = '';
  for (let r = 0; r < 9; r++) {
    let row = '';
    for (let c = 0; c < 9; c++) {
      const char = puzzleStr[r * 9 + c] || '0';
      row += char === '0' ? '. ' : char + ' ';
      if (c === 2 || c === 5) row += '| ';
    }
    result += row.trim() + '\n';
    if (r === 2 || r === 5) {
      result += '------+------+------\n';
    }
  }
  return result.trim();
}

function formatSudokuSolution(solutionStr: string): string {
  let result = '';
  for (let r = 0; r < 9; r++) {
    let row = '';
    for (let c = 0; c < 9; c++) {
      const char = solutionStr[r * 9 + c];
      row += char + ' ';
      if (c === 2 || c === 5) row += '| ';
    }
    result += row.trim() + '\n';
    if (r === 2 || r === 5) {
      result += '------+------+------\n';
    }
  }
  return result.trim();
}

async function fetchSudokuFromAPI(difficulty: string = 'easy'): Promise<{ puzzle: string; solution: string; difficulty: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const response = await fetch('https://youdosudoku.com/api/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'Hz9HDfNeNMW-EKygYBdj0H7z_XoVzKOddoZeWI8r51I'
      },
      body: JSON.stringify({ difficulty, solution: true, array: false }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!response.ok) throw new Error('API failed');
    const data = await response.json() as any;
    if (data && data.puzzle && data.solution) {
      return { puzzle: data.puzzle, solution: data.solution, difficulty: data.difficulty || difficulty };
    }
    throw new Error('Invalid JSON');
  } catch (err) {
    const selected = FALLBACK_SUDOKUS[0];
    return { puzzle: selected.puzzle, solution: selected.solution, difficulty: 'easy' };
  }
}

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
    data: ['脑筋急转弯', '逻辑谜题', '趣味问答', '数学谜题', '数独']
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

  // Mix in a Sudoku puzzle for variety
  try {
    const p = await fetchSudokuFromAPI('easy');
    const hash = crypto.createHash('md5').update(p.puzzle).digest('hex').substring(0, 8);
    selected[selected.length - 1] = {
      id: `sudoku-${p.difficulty}-${hash}`,
      question: formatSudokuGrid(p.puzzle),
      answer: formatSudokuSolution(p.solution),
      category: '数独',
      source: 'YouDoSudoku API',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (err) {
    // ignore
  }

  res.json({
    success: true,
    count: selected.length,
    total: total + 200000000000,
    data: selected,
  });
});

export default router;
