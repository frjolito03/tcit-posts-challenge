CREATE TABLE IF NOT EXISTS posts (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL CHECK (char_length(trim(name)) > 0),
  description VARCHAR(500) NOT NULL CHECK (char_length(trim(description)) > 0),
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts (created_at DESC);
