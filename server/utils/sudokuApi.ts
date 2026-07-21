import {
  createSudokuId,
  saveSudokuQuestion,
  getRandomSavedSudoku,
  type SudokuQuestion,
} from './sudokuStore.js';

const FALLBACK_SUDOKUS = [
  {
    difficulty: 'easy',
    puzzle: '003020600900305001001806400008102900700000008006708200002609500800203009005010300',
    solution: '483921657967345821521876493358162974719435268246798215132689547874253169695714382',
  },
  {
    difficulty: 'medium',
    puzzle: '200080300060070084030500209000105408000000000402708000301009040920050010004030002',
    solution: '247981356569372184831546279793125468185694237462738951351269847928457613674831592',
  },
  {
    difficulty: 'hard',
    puzzle: '000600081020003000000090004609000010003020400040000802700060000000500030830007000',
    solution: '394672581128453967576891324689734215213528476547196832752369148961582734834217659',
  },
];

export function formatSudokuGrid(puzzleStr: string): string {
  let result = '';
  for (let r = 0; r < 9; r++) {
    let row = '';
    for (let c = 0; c < 9; c++) {
      const char = puzzleStr[r * 9 + c] || '0';
      row += char === '0' ? '. ' : char + ' ';
      if (c === 2 || c === 5) row += '| ';
    }
    result += row.trim() + '\n';
    if (r === 2 || r === 5) result += '------+------+------\n';
  }
  return result.trim();
}

export function formatSudokuSolution(solutionStr: string): string {
  let result = '';
  for (let r = 0; r < 9; r++) {
    let row = '';
    for (let c = 0; c < 9; c++) {
      const char = solutionStr[r * 9 + c];
      row += char + ' ';
      if (c === 2 || c === 5) row += '| ';
    }
    result += row.trim() + '\n';
    if (r === 2 || r === 5) result += '------+------+------\n';
  }
  return result.trim();
}

function toSudokuQuestion(p: { puzzle: string; solution: string; difficulty: string }): SudokuQuestion {
  return {
    id: createSudokuId(p.puzzle, p.difficulty),
    difficulty: p.difficulty,
    puzzle: p.puzzle,
    solution: p.solution,
    formatted_puzzle: formatSudokuGrid(p.puzzle),
    formatted_solution: formatSudokuSolution(p.solution),
    source: 'YouDoSudoku API',
    createdAt: new Date().toISOString(),
  };
}

async function fetchFromYouDoSudoku(difficulty: string): Promise<{ puzzle: string; solution: string; difficulty: string }> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);

  const response = await fetch('https://youdosudoku.com/api/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': 'Hz9HDfNeNMW-EKygYBdj0H7z_XoVzKOddoZeWI8r51I',
    },
    body: JSON.stringify({ difficulty, solution: true, array: false }),
    signal: controller.signal,
  });
  clearTimeout(timeoutId);

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data = (await response.json()) as { puzzle?: string; solution?: string; difficulty?: string };
  if (data?.puzzle && data?.solution) {
    return { puzzle: data.puzzle, solution: data.solution, difficulty: data.difficulty || difficulty };
  }
  throw new Error('Invalid JSON structure from Sudoku API');
}

function getFallback(difficulty: string): { puzzle: string; solution: string; difficulty: string } {
  const filtered = FALLBACK_SUDOKUS.filter(s => s.difficulty === difficulty);
  const pool = filtered.length > 0 ? filtered : FALLBACK_SUDOKUS;
  const selected = pool[Math.floor(Math.random() * pool.length)];
  return { puzzle: selected.puzzle, solution: selected.solution, difficulty: selected.difficulty };
}

export async function fetchSudokuFromAPI(
  difficulty: string = 'easy',
  options: { saveToFile?: boolean; preferSaved?: boolean } = {},
): Promise<SudokuQuestion> {
  const { saveToFile = true, preferSaved = false } = options;

  if (preferSaved) {
    const saved = getRandomSavedSudoku(difficulty);
    if (saved) return saved;
  }

  try {
    const raw = await fetchFromYouDoSudoku(difficulty);
    const item = toSudokuQuestion(raw);
    return saveToFile ? saveSudokuQuestion(item) : item;
  } catch (err) {
    console.warn('Failed to fetch Sudoku from external API, using fallback:', err);
    const fallback = getFallback(difficulty);
    const item = toSudokuQuestion({ ...fallback, difficulty: fallback.difficulty });
    return saveToFile ? saveSudokuQuestion(item) : item;
  }
}
