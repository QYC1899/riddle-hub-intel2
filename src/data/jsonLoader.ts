import type { QuestionPack, QuestionItem, Riddle, Pack } from '../types';

// Cache for loaded JSON data
let cachedPacks: QuestionPack[] | null = null;
let cachedRiddles: Map<string, Riddle[]> = new Map();
let cachedMetadata: any[] | null = null;

// Fetch pack metadata (lightweight, no items)
export async function fetchPackMetadata(): Promise<any[]> {
  if (cachedMetadata) return cachedMetadata;

  try {
    const response = await fetch('/packs-metadata.json');
    if (!response.ok) {
      throw new Error(`Failed to fetch packs-metadata.json: ${response.statusText}`);
    }
    const data = await response.json();
    cachedMetadata = data;
    return data;
  } catch (error) {
    console.error('Error loading pack metadata:', error);
    return [];
  }
}

// Fetch full questions from external JSON file (on-demand)
export async function fetchQuestionPacks(): Promise<QuestionPack[]> {
  if (cachedPacks) return cachedPacks;

  try {
    const response = await fetch('/questions.json');
    if (!response.ok) {
      throw new Error(`Failed to fetch questions.json: ${response.statusText}`);
    }
    const data = await response.json();
    cachedPacks = data as QuestionPack[];
    return cachedPacks;
  } catch (error) {
    console.error('Error loading question packs:', error);
    return [];
  }
}

// Convert QuestionPack to Pack format
export function questionPackToPack(qp: QuestionPack, index: number): Pack {
  const colors = [
    '#3B82F6', '#6366F1', '#8B5CF6', '#0EA5E9', '#14B8A6',
    '#06B6D4', '#2563EB', '#7C3AED', '#0D9488', '#0284C7',
    '#F59E0B', '#EF4444', '#10B981', '#F97316', '#EC4899',
  ];
  const icons = ['Brain', 'Lightbulb', 'MessageSquare', 'Puzzle', 'Smile', 'Star', 'BookOpen', 'Hash'];

  return {
    id: `pack-${index}`,
    name: qp.title,
    description: `包含 ${qp.count} 道脑筋急转弯题目`,
    icon: icons[index % icons.length],
    color: colors[index % colors.length],
    riddleCount: qp.count,
    range: qp.range, // Include range as category/size indicator
    createdAt: new Date(),
  };
}

// Convert metadata to Pack format
export function metadataToPack(meta: any): Pack {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
    '#F8B500', '#FF6F61', '#6B5B95', '#88B04B', '#F7CAC9',
    '#92A8D1', '#955251', '#B565A7', '#009B77', '#DD4124',
    '#D65076', '#45B8AC', '#EFC050', '#5B5EA6', '#9B2335',
    '#DFCFBE', '#55B4B0', '#E15D44', '#7FCDCD', '#BC13FE',
    '#C3447A', '#006466', '#4D8076', '#BDB76B', '#8B0000',
    '#E9967A', '#8FBC8F', '#483D8B', '#2F4F4F', '#00CED1',
    '#9400D3', '#FF1493', '#00BFFF', '#FF4500', '#32CD32',
  ];
  const icons = ['Brain', 'Lightbulb', 'MessageSquare', 'Puzzle', 'Smile', 'Star', 'BookOpen', 'Hash', 'Sparkles', 'Flame', 'Heart', 'Zap'];
  const index = parseInt(meta.id.replace('pack-', '')) || 0;

  return {
    id: meta.id,
    name: meta.title,
    description: `包含 ${meta.count} 道脑筋急转弯题目`,
    icon: icons[index % icons.length],
    color: colors[index % colors.length],
    riddleCount: meta.count,
    range: meta.range,
    createdAt: new Date(),
  };
}

// Convert QuestionItem to Riddle format
export function questionItemToRiddle(item: QuestionItem, packId: string, packName: string, index: number): Riddle {
  return {
    id: `${packId}-${String(index).padStart(4, '0')}`,
    title: `题目 ${index + 1}`,
    question: item.question,
    answer: item.answer,
    category: '通用',
    difficulty: 'medium',
    tags: ['脑筋急转弯'],
    packId,
    packName,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// Load all packs from metadata (lightweight)
export async function loadPacksFromJSON(): Promise<Pack[]> {
  const metadata = await fetchPackMetadata();
  return metadata.map(meta => metadataToPack(meta));
}

// Load riddles for a specific pack from individual JSON file
export async function loadRiddlesFromJSON(packId: string): Promise<Riddle[]> {
  if (cachedRiddles.has(packId)) {
    return cachedRiddles.get(packId)!;
  }

  try {
    const response = await fetch(`/packs/${packId}.json`);
    if (!response.ok) {
      throw new Error(`Failed to fetch pack ${packId}: ${response.statusText}`);
    }
    const questionPack = await response.json();

    const riddles: Riddle[] = questionPack.items.map((item: QuestionItem, index: number) =>
      questionItemToRiddle(item, packId, questionPack.title, index)
    );

    cachedRiddles.set(packId, riddles);
    return riddles;
  } catch (error) {
    console.error(`Error loading riddles for pack ${packId}:`, error);
    return [];
  }
}

// Search across all loaded packs
export async function searchRiddlesFromJSON(query: string, packRange?: string): Promise<Riddle[]> {
  const questionPacks = await fetchQuestionPacks();
  const results: Riddle[] = [];

  const filteredPacks = packRange
    ? questionPacks.filter(qp => qp.range === packRange)
    : questionPacks;

  for (const qp of filteredPacks) {
    const packIndex = questionPacks.indexOf(qp);
    const packId = `pack-${packIndex}`;

    for (const item of qp.items) {
      const q = query.toLowerCase();
      if (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      ) {
        results.push(questionItemToRiddle(item, packId, qp.title, qp.items.indexOf(item)));
      }
    }
  }

  return results;
}

// Get packs by range/category
export function getPacksByRange(packs: Pack[], range: string): Pack[] {
  // Filter packs by their range property directly
  return packs.filter(pack => pack.range === range);
}

// Get all available ranges
export function getAvailableRanges(packs?: Pack[]): string[] {
  if (packs && packs.length > 0) {
    const ranges = new Set(packs.map(p => p.range));
    return Array.from(ranges).sort();
  }

  const metadata = cachedMetadata;
  if (metadata) {
    const ranges = new Set(metadata.map(m => m.range));
    return Array.from(ranges).sort();
  }

  return ['<200', '600', '1000', '2000', '5000'];
}

// Export functionality
export function exportToJSON(data: any[], filename: string = 'questions.json'): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// Export filtered riddles
export function exportRiddles(riddles: Riddle[], filename: string = 'riddles-export.json'): void {
  const exportData = riddles.map(r => ({
    question: r.question,
    answer: r.answer,
    category: r.category,
    packName: r.packName,
  }));
  exportToJSON(exportData, filename);
}

// Clear cache (useful for testing or refresh)
export function clearJSONCache(): void {
  cachedPacks = null;
  cachedMetadata = null;
  cachedRiddles.clear();
}
