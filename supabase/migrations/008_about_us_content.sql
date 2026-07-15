-- ============================================================
-- Knight Graphics — Seed / update About Us with real content
-- Run in: Supabase Dashboard → SQL Editor → New Query
-- This is safe to re-run: it upserts the single about_us row.
-- All values are editable from Admin → About Us after this runs.
-- ============================================================

INSERT INTO about_us (
  badge_text,
  title,
  highlight_word,
  short_description,
  paragraph_one,
  paragraph_two,
  paragraph_three,
  button_text,
  button_link,
  media_type,
  media_position,
  background_style,
  is_visible
)
VALUES (
  'About Us',
  'Our Story',
  'Story',
  'Founded with a clear vision, Knight Graphics emerged to create exceptional digital experiences that drive real business results.',
  'Founded with a clear vision, Knight Graphics emerged to create exceptional digital experiences that drive real business results. What started as a passionate creative endeavor has evolved into a trusted digital agency serving local and international clients.',
  'Over the past 3+ years, our journey has been marked by continuous innovation, creative excellence, and an unwavering commitment to our clients'' success. We''ve had the privilege of working with diverse businesses, from local enterprises to international brands, helping them build powerful digital presences and achieve their marketing goals.',
  'Today, we stand as a trusted partner for businesses looking to make their mark in the digital world. With 20+ successful projects and 100% client satisfaction, our team of passionate designers, developers, and strategists work tirelessly to bring your vision to life.',
  'Work With Us',
  '/contact',
  'image',
  'right',
  'black',
  TRUE
)
ON CONFLICT DO NOTHING;

-- If a row already exists (from migration 007), update it with the real content
UPDATE about_us SET
  badge_text        = 'About Us',
  title             = 'Our Story',
  highlight_word    = 'Story',
  short_description = 'Founded with a clear vision, Knight Graphics emerged to create exceptional digital experiences that drive real business results.',
  paragraph_one     = 'Founded with a clear vision, Knight Graphics emerged to create exceptional digital experiences that drive real business results. What started as a passionate creative endeavor has evolved into a trusted digital agency serving local and international clients.',
  paragraph_two     = 'Over the past 3+ years, our journey has been marked by continuous innovation, creative excellence, and an unwavering commitment to our clients'' success. We''ve had the privilege of working with diverse businesses, from local enterprises to international brands, helping them build powerful digital presences and achieve their marketing goals.',
  paragraph_three   = 'Today, we stand as a trusted partner for businesses looking to make their mark in the digital world. With 20+ successful projects and 100% client satisfaction, our team of passionate designers, developers, and strategists work tirelessly to bring your vision to life.',
  button_text       = 'Work With Us',
  button_link       = '/contact',
  media_type        = COALESCE(media_type, 'image'),
  media_position    = COALESCE(media_position, 'right'),
  background_style  = COALESCE(background_style, 'black'),
  is_visible        = TRUE,
  updated_at        = NOW();
