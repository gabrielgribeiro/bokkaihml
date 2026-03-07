-- Migration: add customization fields to professionals and services
-- Run this manually in the Supabase SQL editor

-- ── professionals ─────────────────────────────────────────────────────────────

ALTER TABLE professionals ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS banner_url TEXT;
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS about TEXT;
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS theme_color TEXT DEFAULT '#1E3A5F';
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS instagram TEXT;
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS facebook TEXT;
ALTER TABLE professionals ADD COLUMN IF NOT EXISTS website TEXT;

-- ── services ─────────────────────────────────────────────────────────────────

ALTER TABLE services ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'geral';

-- ── storage buckets ───────────────────────────────────────────────────────────

INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('banners', 'banners', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('services', 'services', true) ON CONFLICT DO NOTHING;

-- Policies for public upload (dev mode)
CREATE POLICY "allow_all_logos" ON storage.objects FOR ALL USING (bucket_id = 'logos') WITH CHECK (bucket_id = 'logos');
CREATE POLICY "allow_all_banners" ON storage.objects FOR ALL USING (bucket_id = 'banners') WITH CHECK (bucket_id = 'banners');
CREATE POLICY "allow_all_services_storage" ON storage.objects FOR ALL USING (bucket_id = 'services') WITH CHECK (bucket_id = 'services');
