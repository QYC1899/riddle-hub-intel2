import type { Riddle } from '../types';
import { packs } from './packs';
import { parseRiddleFile, detectPackId } from '../utils/riddleParser';
import { loadRiddlesFromJSON, searchRiddlesFromJSON } from './jsonLoader';

// ── File registry (resolved at build time, content loaded on demand) ──────────

const fileLoaders = import.meta.glob('/riddles/**/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>;

// Map: packId → list of file paths that contribute to that pack
const packFilesMap = new Map<string, string[]>();

for (const filePath of Object.keys(fileLoaders)) {
  const filename = filePath.split('/').pop() || '';
  const packId = detectPackId(filename);
  if (!packFilesMap.has(packId)) packFilesMap.set(packId, []);
  packFilesMap.get(packId)!.push(filePath);
}

// ── Per-pack lazy cache ────────────────────────────────────────────────────────

const riddleCache = new Map<string, Riddle[]>();

export async function loadRiddles(packId: string): Promise<Riddle[]> {
  if (riddleCache.has(packId)) return riddleCache.get(packId)!;

  // Try JSON loading first for pack- IDs
  if (packId.startsWith('pack-')) {
    try {
      const riddles = await loadRiddlesFromJSON(packId);
      if (riddles.length > 0) {
        riddleCache.set(packId, riddles);
        return riddles;
      }
    } catch (error) {
      console.error(`Failed to load ${packId} from JSON, trying markdown:`, error);
    }
  }

  // Fallback to markdown loading
  const filePaths = packFilesMap.get(packId) ?? [];
  const riddles: Riddle[] = [];

  await Promise.all(
    filePaths.map(async filePath => {
      try {
        const content = await fileLoaders[filePath]();
        const filename = filePath.split('/').pop() || '';
        riddles.push(...parseRiddleFile(content as string, filename));
      } catch (e) {
        console.error(`Failed to load ${filePath}:`, e);
      }
    })
  );

  // Sort by numeric part of id so they stay in file order
  riddles.sort((a, b) => {
    const na = parseInt(a.id.split('-').pop() ?? '0');
    const nb = parseInt(b.id.split('-').pop() ?? '0');
    return na - nb;
  });

  riddleCache.set(packId, riddles);
  return riddles;
}

// Returns synchronously from cache (empty if not loaded yet)
export function getCachedRiddles(packId: string): Riddle[] {
  return riddleCache.get(packId) ?? [];
}

// ── Search — requires loading all packs; runs progressively ──────────────────

export async function searchAllRiddles(
  query: string,
  filters?: { difficulty?: Riddle['difficulty']; packId?: string; packRange?: string }
): Promise<Riddle[]> {
  // Try JSON-based search first if packRange is specified
  if (filters?.packRange) {
    try {
      const results = await searchRiddlesFromJSON(query, filters.packRange);
      if (results.length > 0) {
        return results;
      }
    } catch (error) {
      console.error('JSON search failed, falling back to markdown:', error);
    }
  }

  const targetPacks = filters?.packId
    ? packs.filter(p => p.id === filters.packId)
    : packs;

  const results: Riddle[] = [];

  await Promise.all(
    targetPacks.map(async pack => {
      const riddles = await loadRiddles(pack.id);
      for (const r of riddles) {
        if (filters?.difficulty && r.difficulty !== filters.difficulty) continue;
        const q = query.toLowerCase();
        if (
          r.question.toLowerCase().includes(q) ||
          r.answer.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.tags.some(t => t.toLowerCase().includes(q))
        ) {
          results.push(r);
        }
      }
    })
  );

  return results;
}

// ── Legacy sync helpers (use cached data; load upfront if needed) ─────────────

export function getRiddleById(id: string): Riddle | undefined {
  for (const riddles of riddleCache.values()) {
    const found = riddles.find(r => r.id === id);
    if (found) return found;
  }
  return undefined;
}

export function getCategories(): string[] {
  const cats = new Set<string>();
  for (const riddles of riddleCache.values()) {
    for (const r of riddles) cats.add(r.category);
  }
  if (cats.size === 0) {
    return ['搞笑', '趣味', '字谜', '逻辑', '数学', '生活', '动物', '物品', '人物', '自然'];
  }
  return Array.from(cats).sort();
}

export function getTags(): string[] {
  const tags = new Set<string>();
  for (const riddles of riddleCache.values()) {
    for (const r of riddles) r.tags.forEach(t => tags.add(t));
  }
  if (tags.size === 0) {
    return ['趣味', '简单', '困难', '智力', '脑筋急转弯', '文字', '数学', '推理', '搞笑', '经典'];
  }
  return Array.from(tags).sort();
}

// Pre-load a pack so getRiddleById works after navigation
export async function ensurePackLoaded(packId: string): Promise<void> {
  if (!riddleCache.has(packId)) {
    await loadRiddles(packId);
  }
}
