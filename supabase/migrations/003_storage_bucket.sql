-- ============================================================
-- Knight Graphics — Supabase Storage: uploads bucket
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

-- Create the public uploads bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'uploads',
  'uploads',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Authenticated admins can upload, update and delete files
CREATE POLICY "uploads_auth_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'uploads');

CREATE POLICY "uploads_auth_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'uploads')
  WITH CHECK (bucket_id = 'uploads');

CREATE POLICY "uploads_auth_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'uploads');

-- Anyone can read (public bucket)
CREATE POLICY "uploads_public_select" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'uploads');
