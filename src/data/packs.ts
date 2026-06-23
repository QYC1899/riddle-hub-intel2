import type { Pack } from '../types';
import { loadPacksFromJSON } from './jsonLoader';

// Color palette for 2000-riddle series
const colors2k = [
  '#3B82F6', '#6366F1', '#8B5CF6', '#0EA5E9', '#14B8A6',
  '#06B6D4', '#2563EB', '#7C3AED', '#0D9488', '#0284C7',
  '#1D4ED8', '#6D28D9', '#0F766E', '#0369A1', '#1E40AF',
  '#5B21B6', '#115E59', '#075985', '#1E3A8A', '#4C1D95',
  '#0C4A6E', '#1D4ED8', '#312E81', '#134E4A', '#0F3460',
];

// Color palette for 5000-riddle series
const colors5k = [
  '#F59E0B', '#EF4444', '#10B981', '#F97316', '#EC4899', '#84CC16',
];

// Icons rotate through these values
const icons2k = [
  'Brain', 'Lightbulb', 'MessageSquare', 'Puzzle', 'Smile',
  'Star', 'BookOpen', 'Hash', 'Compass', 'Target',
  'Feather', 'Layers', 'Grid', 'Cloud', 'Globe',
  'Cpu', 'Aperture', 'Box', 'Camera', 'Coffee',
  'Disc', 'Eye', 'Flag', 'Gift', 'Heart',
];
const icons5k = ['Zap', 'Flame', 'Crown', 'Trophy', 'Award', 'Shield'];

function make2kPack(n: number): Pack {
  return {
    id: `2k-${String(n).padStart(2, '0')}`,
    name: `脑筋急转弯2000题（${n}）`,
    description: `第 ${n} 册经典脑筋急转弯，共 2000 道精选趣味题目。考验思维敏捷度，适合全年龄段挑战。`,
    icon: icons2k[(n - 1) % icons2k.length],
    color: colors2k[(n - 1) % colors2k.length],
    riddleCount: 2000,
    range: '2000', // Category/size indicator
    createdAt: new Date('2024-01-01'),
  };
}

function make5kPack(n: number): Pack {
  return {
    id: `5k-${String(n).padStart(2, '0')}`,
    name: `脑筋急转弯5000题（${n}）`,
    description: `第 ${n} 册超级挑战版，共 5000 道脑筋急转弯。题目难度递进，从简单到烧脑，挑战极限思维。`,
    icon: icons5k[(n - 1) % icons5k.length],
    color: colors5k[(n - 1) % colors5k.length],
    riddleCount: 5000,
    range: '5000', // Category/size indicator
    createdAt: new Date('2024-06-01'),
  };
}

// Legacy packs for fallback
export const legacyPacks: Pack[] = [
  ...Array.from({ length: 25 }, (_, i) => make2kPack(i + 1)),
  ...Array.from({ length: 6 }, (_, i) => make5kPack(i + 1)),
];

// Dynamic packs loaded from JSON
let dynamicPacks: Pack[] | null = null;

// Get packs - try JSON first, fallback to legacy
export async function getPacks(): Promise<Pack[]> {
  if (dynamicPacks === null) {
    try {
      dynamicPacks = await loadPacksFromJSON();
      if (dynamicPacks.length === 0) {
        // Fallback to legacy if JSON is empty
        dynamicPacks = legacyPacks;
      }
    } catch (error) {
      console.error('Failed to load packs from JSON, using legacy:', error);
      dynamicPacks = legacyPacks;
    }
  }
  return dynamicPacks;
}

// Synchronous getter for backward compatibility (returns legacy packs)
export const packs: Pack[] = legacyPacks;

export function getPackById(id: string): Pack | undefined {
  return packs.find(p => p.id === id);
}
