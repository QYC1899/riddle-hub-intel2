export interface SudokuQuestion {
  id: string;
  difficulty: string;
  puzzle: string;
  solution: string;
  formatted_puzzle: string;
  formatted_solution: string;
  source: string;
  createdAt: string;
}

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchRandomSudoku(
  difficulty: string = 'easy',
): Promise<{ data: SudokuQuestion; saved: boolean; total: number }> {
  const res = await fetch(`${API_BASE}/api/sudoku/random?difficulty=${difficulty}`);
  if (!res.ok) throw new Error('Failed to fetch sudoku');
  const json = await res.json();
  return { data: json.data, saved: json.saved, total: json.total };
}

export async function loadSavedSudoku(
  page = 1,
  limit = 20,
  difficulty?: string,
): Promise<{ data: SudokuQuestion[]; total: number }> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (difficulty) params.set('difficulty', difficulty);

  const res = await fetch(`${API_BASE}/api/sudoku?${params}`);
  if (!res.ok) throw new Error('Failed to load saved sudoku');
  const json = await res.json();
  return { data: json.data, total: json.pagination?.total ?? json.data.length };
}

export async function loadSudokuFromFile(): Promise<SudokuQuestion[]> {
  const res = await fetch('/sudoku_questions.json');
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export function getRandomFromList(items: SudokuQuestion[], difficulty?: string): SudokuQuestion | null {
  const filtered = difficulty ? items.filter(q => q.difficulty === difficulty) : items;
  const pool = filtered.length > 0 ? filtered : items;
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
