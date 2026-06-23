-- Riddles table (main content store)
CREATE TABLE riddles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '趣味',
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  tags TEXT[] NOT NULL DEFAULT '{}',
  pack_id TEXT NOT NULL REFERENCES packs(id),
  hint TEXT,
  explanation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_riddles_pack_id ON riddles(pack_id);
CREATE INDEX idx_riddles_category ON riddles(category);
CREATE INDEX idx_riddles_difficulty ON riddles(difficulty);
CREATE INDEX idx_riddles_tags ON riddles USING GIN(tags);

-- Full-text search index
ALTER TABLE riddles ADD COLUMN search_vector tsvector 
  GENERATED ALWAYS AS (
    setweight(to_tsvector('simple', coalesce(question, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(answer, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(category, '')), 'C')
  ) STORED;

CREATE INDEX idx_riddles_search ON riddles USING GIN(search_vector);

-- RLS: Public read-only, no writes from frontend
ALTER TABLE riddles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "riddles_public_read" ON riddles FOR SELECT TO public USING (true);