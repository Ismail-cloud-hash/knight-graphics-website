-- ============================================================
-- Knight Graphics — About Us section
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

CREATE TABLE IF NOT EXISTS about_us (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  badge_text        TEXT,
  title             TEXT NOT NULL DEFAULT 'About Us',
  highlight_word    TEXT,
  short_description TEXT,
  paragraph_one     TEXT,
  paragraph_two     TEXT,
  paragraph_three   TEXT,
  button_text       TEXT,
  button_link       TEXT,
  media_type        TEXT NOT NULL DEFAULT 'image'
                    CHECK (media_type IN ('image', 'video', 'youtube')),
  image_url         TEXT,
  video_url         TEXT,
  youtube_url       TEXT,
  media_position    TEXT NOT NULL DEFAULT 'right'
                    CHECK (media_position IN ('left', 'right')),
  background_style  TEXT NOT NULL DEFAULT 'black'
                    CHECK (background_style IN ('black', 'gradient')),
  is_visible        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed a single default row so the frontend always has something to display
INSERT INTO about_us (
  badge_text, title, highlight_word, short_description,
  paragraph_one, is_visible
)
SELECT
  'Our Story',
  'Creative Agency Built on Results',
  'Results',
  'We are Knight Graphics — a full-service creative studio helping brands stand out.',
  'Founded with a passion for design and a commitment to excellence, Knight Graphics has been delivering world-class creative solutions for businesses of all sizes.',
  TRUE
WHERE NOT EXISTS (SELECT 1 FROM about_us);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS about_us_updated_at ON about_us;
CREATE TRIGGER about_us_updated_at
  BEFORE UPDATE ON about_us
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- RLS: public read, authenticated write
ALTER TABLE about_us ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read about_us"  ON about_us;
DROP POLICY IF EXISTS "admin write about_us"  ON about_us;

CREATE POLICY "public read about_us"
  ON about_us FOR SELECT USING (TRUE);

CREATE POLICY "admin write about_us"
  ON about_us FOR ALL
  USING       (auth.role() = 'authenticated')
  WITH CHECK  (auth.role() = 'authenticated');
