// @ts-nocheck — Legacy Supabase queries file (not used in production, kept for reference)
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { Riddle, Pack, UserProgress } from '../types';

// ── Types ─────────────────────────────────────────────────────────────────────

interface DatabaseRiddle {
  id: string;
  title: string;
  question: string;
  answer: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
  pack_id: string;
  hint: string | null;
  explanation: string | null;
  created_at: string;
  updated_at: string;
}

interface DatabasePack {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  riddle_count: number;
  created_at: string;
}

interface DatabaseUserProgress {
  id: string;
  user_id: string;
  riddle_id: string;
  completed: boolean;
  favorited: boolean;
  viewed_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

// ── Converters ─────────────────────────────────────────────────────────────────

function toRiddle(db: DatabaseRiddle): Riddle {
  return {
    id: db.id,
    title: db.title,
    question: db.question,
    answer: db.answer,
    category: db.category,
    difficulty: db.difficulty,
    tags: db.tags,
    packId: db.pack_id,
    packName: '', // Populated separately
    hint: db.hint ?? undefined,
    explanation: db.explanation ?? undefined,
    createdAt: new Date(db.created_at),
    updatedAt: new Date(db.updated_at),
  };
}

function toPack(db: DatabasePack): Pack {
  return {
    id: db.id,
    name: db.name,
    description: db.description ?? '',
    icon: db.icon ?? '?',
    color: db.color ?? '#6B7280',
    riddleCount: db.riddle_count,
    createdAt: new Date(db.created_at),
  };
}

function toUserProgress(db: DatabaseUserProgress): UserProgress {
  return {
    riddleId: db.riddle_id,
    completed: db.completed,
    favorited: db.favorited,
    viewedAt: db.viewed_at ? new Date(db.viewed_at) : undefined,
    completedAt: db.completed_at ? new Date(db.completed_at) : undefined,
  };
}

// ── Pack Queries ──────────────────────────────────────────────────────────────

export function usePacks() {
  const [packs, setPacks] = useState<Pack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchPacks() {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from<DatabasePack>('packs')
          .select('*')
          .order('id');

        if (fetchError) throw fetchError;
        setPacks((data ?? []).map(toPack));
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch packs'));
      } finally {
        setLoading(false);
      }
    }

    fetchPacks();
  }, []);

  return { packs, loading, error };
}

// ── Riddle Queries ─────────────────────────────────────────────────────────────

export function useRiddles(packId: string | null) {
  const [riddles, setRiddles] = useState<Riddle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!packId) {
      setRiddles([]);
      return;
    }

    async function fetchRiddles() {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from<DatabaseRiddle>('riddles')
          .select('*')
          .eq('pack_id', packId)
          .order('id');

        if (fetchError) throw fetchError;

        // Get pack name for each riddle
        const { data: packData } = await supabase
          .from<DatabasePack>('packs')
          .select('id, name')
          .eq('id', packId)
          .single();

        const packName = packData?.name ?? '';
        const converted = (data ?? []).map(r => ({ ...toRiddle(r), packName }));
        setRiddles(converted);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch riddles'));
      } finally {
        setLoading(false);
      }
    }

    fetchRiddles();
  }, [packId]);

  return { riddles, loading, error };
}

export function useRiddle(riddleId: string | undefined) {
  const [riddle, setRiddle] = useState<Riddle | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!riddleId) {
      setRiddle(null);
      return;
    }

    async function fetchRiddle() {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from<DatabaseRiddle>('riddles')
          .select('*')
          .eq('id', riddleId)
          .single();

        if (fetchError) throw fetchError;
        if (!data) {
          setRiddle(null);
          return;
        }

        // Get pack name
        const { data: packData } = await supabase
          .from<DatabasePack>('packs')
          .select('id, name')
          .eq('id', data.pack_id)
          .single();

        setRiddle({ ...toRiddle(data), packName: packData?.name ?? '' });
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to fetch riddle'));
      } finally {
        setLoading(false);
      }
    }

    fetchRiddle();
  }, [riddleId]);

  return { riddle, loading, error };
}

// ── Search ─────────────────────────────────────────────────────────────────────

export async function searchRiddles(
  query: string,
  filters?: { difficulty?: Riddle['difficulty']; packId?: string; limit?: number }
): Promise<Riddle[]> {
  let supabaseQuery = supabase
    .from<DatabaseRiddle>('riddles')
    .select('*');

  if (filters?.packId) {
    supabaseQuery = supabaseQuery.eq('pack_id', filters.packId);
  }

  if (filters?.difficulty) {
    supabaseQuery = supabaseQuery.eq('difficulty', filters.difficulty);
  }

  // Use full-text search if query is non-empty
  if (query.trim()) {
    const { data, error } = await supabase.rpc('search_riddles', {
      search_query: query.trim(),
      p_limit: filters?.limit ?? 100,
    });

    if (error) {
      // Fallback to ILIKE if RPC doesn't exist
      const { data: fallbackData, error: fallbackError } = await supabase
        .from<DatabaseRiddle>('riddles')
        .select('*')
        .or(`question.ilike.%${query}%,answer.ilike.%${query}%`)
        .limit(filters?.limit ?? 100);

      if (fallbackError) throw fallbackError;
      return (fallbackData ?? []).map(toRiddle);
    }

    return (data ?? []).map(toRiddle);
  }

  const { data, error } = await supabaseQuery.limit(filters?.limit ?? 100);
  if (error) throw error;
  return (data ?? []).map(toRiddle);
}

// ── Progress Queries ───────────────────────────────────────────────────────────

export function useProgress(userId: string | undefined) {
  const [progress, setProgress] = useState<Map<string, UserProgress>>(new Map());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) {
      setProgress(new Map());
      return;
    }

    async function fetchProgress() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from<DatabaseUserProgress>('user_progress')
          .select('*')
          .eq('user_id', userId);

        if (error) throw error;

        const map = new Map<string, UserProgress>();
        for (const item of data ?? []) {
          map.set(item.riddle_id, toUserProgress(item));
        }
        setProgress(map);
      } catch (err) {
        console.error('Failed to fetch progress:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchProgress();
  }, [userId]);

  const markCompleted = useCallback(async (riddleId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const now = new Date().toISOString();
    const { error } = await supabase.from('user_progress').upsert(
      {
        user_id: user.id,
        riddle_id: riddleId,
        completed: true,
        completed_at: now,
        viewed_at: now,
      },
      { onConflict: 'user_id,riddle_id' }
    );

    if (!error) {
      setProgress(prev => {
        const next = new Map(prev);
        const existing = next.get(riddleId);
        next.set(riddleId, {
          riddleId,
          completed: true,
          favorited: existing?.favorited ?? false,
          completedAt: new Date(now),
          viewedAt: existing?.viewedAt ?? new Date(now),
        });
        return next;
      });
    }
  }, []);

  const toggleFavorite = useCallback(async (riddleId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const current = progress.get(riddleId);
    const newFavorited = !(current?.favorited ?? false);

    const { error } = await supabase.from('user_progress').upsert(
      {
        user_id: user.id,
        riddle_id: riddleId,
        favorited: newFavorited,
        viewed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,riddle_id' }
    );

    if (!error) {
      setProgress(prev => {
        const next = new Map(prev);
        const existing = next.get(riddleId);
        next.set(riddleId, {
          riddleId,
          completed: existing?.completed ?? false,
          favorited: newFavorited,
          completedAt: existing?.completedAt,
          viewedAt: existing?.viewedAt ?? new Date(),
        });
        return next;
      });
    }
  }, [progress]);

  const markViewed = useCallback(async (riddleId: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from('user_progress').upsert(
      {
        user_id: user.id,
        riddle_id: riddleId,
        viewed_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,riddle_id' }
    );

    if (!error) {
      setProgress(prev => {
        const next = new Map(prev);
        const existing = next.get(riddleId);
        next.set(riddleId, {
          riddleId,
          completed: existing?.completed ?? false,
          favorited: existing?.favorited ?? false,
          completedAt: existing?.completedAt,
          viewedAt: new Date(),
        });
        return next;
      });
    }
  }, []);

  const isCompleted = useCallback(
    (riddleId: string) => progress.get(riddleId)?.completed ?? false,
    [progress]
  );

  const isFavorite = useCallback(
    (riddleId: string) => progress.get(riddleId)?.favorited ?? false,
    [progress]
  );

  const getCompletedCount = useCallback(
    () => Array.from(progress.values()).filter(p => p.completed).length,
    [progress]
  );

  const getFavoritesCount = useCallback(
    () => Array.from(progress.values()).filter(p => p.favorited).length,
    [progress]
  );

  return {
    progress,
    loading,
    markCompleted,
    toggleFavorite,
    markViewed,
    isCompleted,
    isFavorite,
    getCompletedCount,
    getFavoritesCount,
  };
}

// ── Stats ──────────────────────────────────────────────────────────────────────

export async function getStats() {
  const { count: totalRiddles } = await supabase
    .from('riddles')
    .select('*', { count: 'exact', head: true });

  const { count: totalPacks } = await supabase
    .from('packs')
    .select('*', { count: 'exact', head: true });

  return {
    totalRiddles: totalRiddles ?? 0,
    totalPacks: totalPacks ?? 0,
  };
}
