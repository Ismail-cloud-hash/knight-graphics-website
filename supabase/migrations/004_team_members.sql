-- ============================================================
-- Knight Graphics — Team Members table
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- Requires: 001_knight_graphics_schema.sql (for set_updated_at trigger)
-- ============================================================

CREATE TABLE IF NOT EXISTS team_members (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name     TEXT NOT NULL,
  job_title     TEXT NOT NULL,
  profile_photo TEXT,
  short_bio     TEXT,
  email         TEXT,
  phone         TEXT,
  linkedin_url  TEXT,
  facebook_url  TEXT,
  instagram_url TEXT,
  display_order INT NOT NULL DEFAULT 99,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on row change
CREATE TRIGGER trg_team_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_team_order  ON team_members (display_order);
CREATE INDEX IF NOT EXISTS idx_team_active ON team_members (is_active) WHERE is_active = TRUE;

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- Public website: can only read active members
CREATE POLICY "team_anon_read"
  ON team_members FOR SELECT
  TO anon
  USING (is_active = TRUE);

-- Authenticated admin: full access to all rows
CREATE POLICY "team_auth_all"
  ON team_members FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);
