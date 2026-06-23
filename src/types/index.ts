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
  range: string; // Category/size indicator (e.g., "<200", "600", "1000", "2000", "5000")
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

// PACK JSON schema for external data loading
export interface QuestionItem {
  question: string;
  answer: string;
}

export interface QuestionPack {
  url: string;
  title: string;
  range: string; // Category/size indicator (e.g., "<200", "600", "1000", "2000", "5000")
  count: number;
  items: QuestionItem[];
}
