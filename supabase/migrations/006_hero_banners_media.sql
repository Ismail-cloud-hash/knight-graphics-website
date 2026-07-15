-- ============================================================
-- Knight Graphics — Add media_type to hero_banners
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

ALTER TABLE hero_banners
  ADD COLUMN IF NOT EXISTS media_type TEXT NOT NULL DEFAULT 'image';

ALTER TABLE hero_banners
  DROP CONSTRAINT IF EXISTS hero_banners_media_type_check;

ALTER TABLE hero_banners
  ADD CONSTRAINT hero_banners_media_type_check
  CHECK (media_type IN ('image', 'video', 'youtube'));

CREATE INDEX IF NOT EXISTS idx_hero_media_type ON hero_banners (media_type);
