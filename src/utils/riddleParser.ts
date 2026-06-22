import matter from 'gray-matter';
import type { Riddle } from '../types';
import { packs } from '../data/packs';

// Derive pack ID from the filename
export function detectPackId(filename: string): string {
  // 脑筋急转弯2000题（N）.md or 2000题（N）.md
  const m2k = filename.match(/2000题[（(](\d+)[）)]/);
  if (m2k) return `2k-${String(parseInt(m2k[1])).padStart(2, '0')}`;

  // 脑筋急转弯5000题（N）.md
  const m5k = filename.match(/5000题[（(](\d+)[）)]/);
  if (m5k) return `5k-${String(parseInt(m5k[1])).padStart(2, '0')}`;

  // Short form: 20001.md → 2k-01, 20025.md → 2k-25
  const mShort2k = filename.match(/^2000(\d+)\.md$/);
  if (mShort2k) return `2k-${mShort2k[1].padStart(2, '0')}`;

  // Short form: 50001.md → 5k-01
  const mShort5k = filename.match(/^5000(\d+)\.md$/);
  if (mShort5k) return `5k-${mShort5k[1].padStart(2, '0')}`;

  // Frontmatter pack field fallback
  return 'misc';
}

export function getPackName(packId: string): string {
  return packs.find(p => p.id === packId)?.name ?? packId;
}

// ── Frontmatter-based single riddle ──────────────────────────────────────────

interface FrontmatterData {
  id?: string;
  title?: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  tags?: string[];
  pack?: string;
  hint?: string;
}

function parseFrontmatterRiddle(content: string, filename: string): Riddle | null {
  try {
    const { data, content: body } = matter(content);
    const fm = data as FrontmatterData;

    const questionMatch = body.match(/# 问题\s*\n\s*([\s\S]*?)(?=\n# 答案)/);
    const answerMatch = body.match(/# 答案\s*\n\s*([\s\S]*?)(?=\n#|$)/);
    const explanationMatch = body.match(/# 解析\s*\n\s*([\s\S]*?)$/);

    const question = questionMatch ? questionMatch[1].trim() : '';
    const answer = answerMatch ? answerMatch[1].trim() : '';
    const explanation = explanationMatch ? explanationMatch[1].trim() : undefined;

    if (!question || !answer) return null;

    const packId = fm.pack || detectPackId(filename);
    return {
      id: fm.id || filename.replace(/\.md$/, ''),
      title: fm.title || `谜题`,
      question,
      answer,
      category: fm.category || '未分类',
      difficulty: fm.difficulty || 'medium',
      tags: fm.tags || [],
      packId,
      packName: getPackName(packId),
      hint: fm.hint,
      explanation,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch {
    return null;
  }
}

// ── List-format multiple riddles ──────────────────────────────────────────────
// Format: {N}、谜面：{question} ——  谜底：{answer}

function slugifyFilename(filename: string): string {
  return filename
    .replace(/\.md$/, '')
    .replace(/脑筋急转弯/g, '')
    .replace(/题/g, 't')
    .replace(/[（(）)【】]/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    || 'riddle';
}

function detectCategory(q: string, a: string): string {
  const text = q + a;
  if (/字|词|汉字|文字/.test(text)) return '字谜';
  if (/数学|计算|几个|多少|\d+/.test(q)) return '数学';
  if (/动物|鸟|鱼|狗|猫|熊|牛|马|企鹅/.test(text)) return '动物';
  if (/为什么/.test(q)) return '趣味';
  if (/什么.*不能|什么.*没有/.test(q)) return '搞笑';
  return '趣味';
}

function detectDifficulty(q: string): 'easy' | 'medium' | 'hard' {
  if (q.length > 60) return 'hard';
  if (q.length > 30) return 'medium';
  return 'easy';
}

function detectTags(q: string, a: string): string[] {
  const tags: string[] = [];
  if (/趣味|搞笑|好笑/.test(q + a)) tags.push('趣味');
  if (/字|汉字/.test(q + a)) tags.push('文字');
  if (/\d|数/.test(q)) tags.push('数学');
  if (/动物/.test(q + a)) tags.push('动物');
  if (tags.length === 0) tags.push('经典');
  return tags.slice(0, 3);
}

function parseListFormatRiddles(content: string, filename: string): Riddle[] {
  const riddles: Riddle[] = [];
  const packId = detectPackId(filename);
  const packName = getPackName(packId);
  const fileSlug = slugifyFilename(filename);

  // Primary pattern: N、谜面：Q —— 谜底：A  (all on one line)
  const inlinePat = /^(\d+)[、,.，]\s*(?:谜面[：:])?(.+?)\s*——+\s*(?:谜底[：:])?(.+?)\s*$/;

  for (const rawLine of content.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;

    const m = line.match(inlinePat);
    if (!m) continue;

    const num = m[1];
    const question = m[2].replace(/^谜面[：:]/, '').trim();
    const answer = m[3].replace(/^谜底[：:]/, '').trim();
    if (!question || !answer) continue;

    riddles.push({
      id: `${fileSlug}-${String(num).padStart(4, '0')}`,
      title: `第 ${num} 题`,
      question,
      answer,
      category: detectCategory(question, answer),
      difficulty: detectDifficulty(question),
      tags: detectTags(question, answer),
      packId,
      packName,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  return riddles;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function parseRiddleFile(content: string, filename: string): Riddle[] {
  if (content.trimStart().startsWith('---')) {
    const riddle = parseFrontmatterRiddle(content, filename);
    return riddle ? [riddle] : [];
  }
  return parseListFormatRiddles(content, filename);
}
