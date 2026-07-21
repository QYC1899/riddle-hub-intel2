import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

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

const FILE_PATH = path.join(process.cwd(), 'public', 'sudoku_questions.json');

export function getSudokuFilePath(): string {
  return FILE_PATH;
}

export function loadSudokuQuestions(): SudokuQuestion[] {
  try {
    if (!fs.existsSync(FILE_PATH)) return [];
    const raw = fs.readFileSync(FILE_PATH, 'utf-8');
    const data = JSON.parse(raw);
    if (Array.isArray(data)) return data;
    if (data?.items && Array.isArray(data.items)) return data.items;
    return [];
  } catch {
    return [];
  }
}

export function saveSudokuQuestion(item: SudokuQuestion): SudokuQuestion {
  const existing = loadSudokuQuestions();
  if (existing.some(q => q.id === item.id || q.puzzle === item.puzzle)) {
    return existing.find(q => q.id === item.id || q.puzzle === item.puzzle)!;
  }
  existing.push(item);
  fs.writeFileSync(FILE_PATH, JSON.stringify(existing, null, 2), 'utf-8');
  return item;
}

export function createSudokuId(puzzle: string, difficulty: string): string {
  const hash = crypto.createHash('md5').update(puzzle).digest('hex').substring(0, 8);
  return `sudoku-${difficulty}-${hash}`;
}

export function getSudokuCount(): number {
  return loadSudokuQuestions().length;
}

export function getRandomSavedSudoku(difficulty?: string): SudokuQuestion | null {
  const items = loadSudokuQuestions();
  const filtered = difficulty ? items.filter(q => q.difficulty === difficulty) : items;
  const pool = filtered.length > 0 ? filtered : items;
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
