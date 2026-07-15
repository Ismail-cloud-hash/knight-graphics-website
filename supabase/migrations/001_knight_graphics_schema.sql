-- ============================================================
-- Knight Graphics — Production Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- Project: ikpucbfpucekhsdyixnp
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: admins
-- Stores admin accounts for the CMS dashboard.
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name     TEXT,
  role          TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'superadmin')),
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: homepage_stats
-- Single-row configuration for the hero statistics display.
-- ============================================================
CREATE TABLE IF NOT EXISTS homepage_stats (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  projects_completed  TEXT NOT NULL DEFAULT '20+',
  happy_clients       TEXT NOT NULL DEFAULT '10+',
  years_experience    TEXT NOT NULL DEFAULT '3+',
  client_satisfaction TEXT NOT NULL DEFAULT '100%',
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed one row so the site always has stats to display
INSERT INTO homepage_stats (projects_completed, happy_clients, years_experience, client_satisfaction)
VALUES ('20+', '10+', '3+', '100%')
ON CONFLICT DO NOTHING;

-- ============================================================
-- TABLE: services
-- The seven core services offered by Knight Graphics.
-- ============================================================
CREATE TABLE IF NOT EXISTS services (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT,
  image_url   TEXT,
  icon_name   TEXT NOT NULL DEFAULT 'Sparkles',
  features    TEXT[] NOT NULL DEFAULT '{}',
  pricing     TEXT,
  display_order INT NOT NULL DEFAULT 99,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: portfolio_projects
-- Showcased client work with gallery support.
-- ============================================================
CREATE TABLE IF NOT EXISTS portfolio_projects (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title         TEXT NOT NULL,
  category      TEXT NOT NULL CHECK (category IN (
                  'Web Design','Branding','Social Media',
                  'Video','Packaging','Print','Billing & POS'
                )),
  description   TEXT,
  cover_image   TEXT,
  gallery       TEXT[] NOT NULL DEFAULT '{}',
  client_name   TEXT,
  tags          TEXT[] NOT NULL DEFAULT '{}',
  results       TEXT,
  external_link TEXT,
  is_featured   BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT NOT NULL DEFAULT 99,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: client_reviews
-- Admin-managed testimonials. No public insert allowed.
-- ============================================================
CREATE TABLE IF NOT EXISTS client_reviews (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  company    TEXT,
  photo_url  TEXT,
  rating     SMALLINT NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: contact_submissions
-- All form submissions from the public contact form.
-- ============================================================
CREATE TABLE IF NOT EXISTS contact_submissions (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT,
  dial_code  TEXT,
  service    TEXT,
  message    TEXT NOT NULL,
  status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'replied', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- UPDATED_AT TRIGGER FUNCTION
-- Automatically sets updated_at on every row update.
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_admins_updated_at
  BEFORE UPDATE ON admins
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_portfolio_updated_at
  BEFORE UPDATE ON portfolio_projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON client_reviews
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_contact_updated_at
  BEFORE UPDATE ON contact_submissions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_stats_updated_at
  BEFORE UPDATE ON homepage_stats
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- INDEXES
-- Speed up the most common query patterns.
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_portfolio_category    ON portfolio_projects (category);
CREATE INDEX IF NOT EXISTS idx_portfolio_featured    ON portfolio_projects (is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_portfolio_order       ON portfolio_projects (display_order);
CREATE INDEX IF NOT EXISTS idx_services_order        ON services (display_order);
CREATE INDEX IF NOT EXISTS idx_services_active       ON services (is_active) WHERE is_active = TRUE;
CREATE INDEX IF NOT EXISTS idx_reviews_featured      ON client_reviews (is_featured) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_contact_status        ON contact_submissions (status);
CREATE INDEX IF NOT EXISTS idx_contact_created       ON contact_submissions (created_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE admins              ENABLE ROW LEVEL SECURITY;
ALTER TABLE homepage_stats      ENABLE ROW LEVEL SECURITY;
ALTER TABLE services            ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_projects  ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_reviews      ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_submissions ENABLE ROW LEVEL SECURITY;

-- ── admins ──────────────────────────────────────────────────
-- No public access. Service role only (edge functions).
CREATE POLICY "admins_service_role_only"
  ON admins FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── homepage_stats ───────────────────────────────────────────
-- Public can read. Only service role can write.
CREATE POLICY "stats_public_read"
  ON homepage_stats FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "stats_service_role_write"
  ON homepage_stats FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── services ─────────────────────────────────────────────────
-- Public can read active services. Only service role can write.
CREATE POLICY "services_public_read"
  ON services FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY "services_service_role_write"
  ON services FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── portfolio_projects ───────────────────────────────────────
-- Public can read all projects. Only service role can write.
CREATE POLICY "portfolio_public_read"
  ON portfolio_projects FOR SELECT
  TO anon, authenticated
  USING (TRUE);

CREATE POLICY "portfolio_service_role_write"
  ON portfolio_projects FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── client_reviews ───────────────────────────────────────────
-- Public can read featured reviews. ADMIN ONLY can write (no public insert).
CREATE POLICY "reviews_public_read"
  ON client_reviews FOR SELECT
  TO anon, authenticated
  USING (is_featured = TRUE);

CREATE POLICY "reviews_service_role_write"
  ON client_reviews FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- ── contact_submissions ──────────────────────────────────────
-- Public can INSERT (submit the form). Service role can read and manage.
CREATE POLICY "contact_public_insert"
  ON contact_submissions FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

CREATE POLICY "contact_service_role_all"
  ON contact_submissions FOR ALL
  TO service_role
  USING (TRUE)
  WITH CHECK (TRUE);

-- ============================================================
-- SEED: Default services
-- ============================================================
INSERT INTO services (title, description, icon_name, features, display_order) VALUES
  ('Website Development',    'Custom websites that drive conversions and elevate your brand presence online.',       'Code',       ARRAY['Responsive & Mobile-First Design','E-Commerce Solutions','Custom CMS Development','SEO Optimization','Performance Optimization'], 1),
  ('Social Media Management','Strategic content creation and management that engages and converts your audience.', 'Megaphone',  ARRAY['Content Strategy & Planning','Daily Posting & Engagement','Social Media Advertising','Analytics & Reporting','Community Management'], 2),
  ('Branding & Logo Design', 'Memorable brand identities that stand out in the market.',                           'Palette',    ARRAY['Logo Design & Variations','Brand Identity Systems','Brand Guidelines','Business Card Design','Stationery Design'], 3),
  ('Printing Solutions',     'Premium quality printing services for all your business and marketing materials.',   'Printer',    ARRAY['Business Cards & Flyers','Brochures & Catalogs','Posters & Banners','Letterheads & Envelopes','Large Format Printing'], 4),
  ('Packaging Design',       'Eye-catching packaging solutions that make your products irresistible.',             'Package',    ARRAY['Product Packaging','Label Design','Box & Container Design','Custom Packaging Solutions','Eco-Friendly Options'], 5),
  ('Promotional Videos',     'Compelling video content that tells your brand story and captivates your audience.','Video',      ARRAY['Corporate Videos','Product Demonstrations','Social Media Videos','Animated Explainers','Video Editing & Post-Production'], 6),
  ('Billing & POS Systems',  'Streamlined digital solutions for modern businesses to manage sales and inventory.', 'CreditCard', ARRAY['Custom POS Solutions','Inventory Management','Sales Analytics','Cloud-Based Systems','Multi-Location Support'], 7)
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED: Default portfolio projects
-- ============================================================
INSERT INTO portfolio_projects (title, category, description, client_name, tags, results, is_featured, display_order) VALUES
  ('Takumi Halal Mart',     'Social Media', 'Comprehensive social media marketing and branding campaign for a premium halal supermarket chain.', 'Takumi Halal Mart', ARRAY['Social Media','Branding','Content Creation'], '350% social engagement increase', TRUE, 1),
  ('Chicken Shop Promotion','Branding',     'High-impact promotional campaign with stunning graphics and advertising materials.',                  'Local Restaurant',  ARRAY['Graphic Design','Advertising','Print'],          '250% foot traffic increase',          TRUE, 2),
  ('Knight Graphics Website','Web Design',  'Premium luxury website development with advanced animations and modern technology stack.',            'Knight Graphics',   ARRAY['Web Development','UI/UX','React'],                'World-class digital presence',        TRUE, 3)
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED: Default client reviews
-- ============================================================
INSERT INTO client_reviews (name, company, rating, review_text, is_featured) VALUES
  ('David Martinez', 'TechCorp International', 5, 'Knight Graphics transformed our brand identity completely. The team''s creativity and professionalism exceeded all expectations.', TRUE),
  ('Sarah Johnson',  'Luxe Fashion',           5, 'Outstanding work on our website and social media. Our engagement rates have tripled since working with Knight Graphics.',          TRUE),
  ('Michael Chen',   'Global Ventures',        5, 'The packaging design they created for our product line is absolutely stunning. Sales have increased by 150%!',                    TRUE)
ON CONFLICT DO NOTHING;
