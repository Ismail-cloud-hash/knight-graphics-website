-- ============================================================
-- Knight Graphics — Hero Banners table
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- Requires: 001_knight_graphics_schema.sql (for set_updated_at trigger)
-- ============================================================

CREATE TABLE IF NOT EXISTS hero_banners (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  image_url             TEXT,
  small_title           TEXT,
  main_heading          TEXT NOT NULL,
  description           TEXT,
  primary_button_text   TEXT,
  primary_button_link   TEXT,
  secondary_button_text TEXT,
  secondary_button_link TEXT,
  display_order         INT NOT NULL DEFAULT 99,
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  start_date            DATE,
  end_date              DATE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on row change
CREATE TRIGGER trg_hero_banners_updated_at
  BEFORE UPDATE ON hero_banners
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_hero_order  ON hero_banners (display_order);
CREATE INDEX IF NOT EXISTS idx_hero_active ON hero_banners (is_active) WHERE is_active = TRUE;

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE hero_banners ENABLE ROW LEVEL SECURITY;

-- Public website: can only read active banners
CREATE POLICY "hero_anon_read"
  ON hero_banners FOR SELECT
  TO anon
  USING (is_active = TRUE);

-- Authenticated admin: full access
CREATE POLICY "hero_auth_all"
  ON hero_banners FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);
