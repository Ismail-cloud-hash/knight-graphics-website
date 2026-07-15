-- ============================================================
-- Knight Graphics — RLS: grant authenticated users full access
-- Run AFTER 001_knight_graphics_schema.sql
-- Supabase Dashboard → SQL Editor → New Query
-- ============================================================
-- Because no public registration exists, every authenticated
-- user is an admin.  These policies replace the service_role-
-- only write policies so the Supabase JS client (with the
-- user's JWT) can perform CRUD directly from the browser.
-- ============================================================

-- ── Drop old service_role-only write policies ─────────────────
DROP POLICY IF EXISTS "stats_service_role_write"       ON homepage_stats;
DROP POLICY IF EXISTS "services_service_role_write"    ON services;
DROP POLICY IF EXISTS "portfolio_service_role_write"   ON portfolio_projects;
DROP POLICY IF EXISTS "reviews_service_role_write"     ON client_reviews;
DROP POLICY IF EXISTS "contact_service_role_all"       ON contact_submissions;
DROP POLICY IF EXISTS "admins_service_role_only"       ON admins;

-- ── homepage_stats ────────────────────────────────────────────
CREATE POLICY "stats_auth_all"
  ON homepage_stats FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── services ─────────────────────────────────────────────────
-- Authenticated (admin) can see ALL rows, including hidden ones.
DROP POLICY IF EXISTS "services_public_read" ON services;

CREATE POLICY "services_public_read"
  ON services FOR SELECT
  TO anon
  USING (is_active = TRUE);

CREATE POLICY "services_auth_all"
  ON services FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── portfolio_projects ────────────────────────────────────────
CREATE POLICY "portfolio_auth_all"
  ON portfolio_projects FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── client_reviews ────────────────────────────────────────────
-- Authenticated (admin) can see ALL rows, not just featured.
DROP POLICY IF EXISTS "reviews_public_read" ON client_reviews;

CREATE POLICY "reviews_public_read"
  ON client_reviews FOR SELECT
  TO anon
  USING (is_featured = TRUE);

CREATE POLICY "reviews_auth_all"
  ON client_reviews FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── contact_submissions ───────────────────────────────────────
CREATE POLICY "contact_auth_all"
  ON contact_submissions FOR ALL
  TO authenticated
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── admins ────────────────────────────────────────────────────
CREATE POLICY "admins_auth_read"
  ON admins FOR SELECT
  TO authenticated
  USING (TRUE);
