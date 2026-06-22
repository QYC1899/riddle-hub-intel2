export interface Riddle {
  id: string;
  title: string;
  question: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  packId: string;
  packName: string;
  hint?: string;
  explanation?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Pack {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  riddleCount: number;
  createdAt: Date;
}

export interface UserProgress {
  riddleId: string;
  completed: boolean;
  favorited: boolean;
  viewedAt?: Date;
  completedAt?: Date;
}

export interface SearchFilters {
  query: string;
  category?: string;
  difficulty?: Riddle['difficulty'];
  tags?: string[];
  packId?: string;
  completed?: boolean;
  favorited?: boolean;
}

export type ExportFormat = 'json' | 'csv' | 'md' | 'html' | 'xlsx' | 'docx' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  packId?: string;
  riddleIds?: string[];
  includeAnswers: boolean;
  includeHints: boolean;
}
