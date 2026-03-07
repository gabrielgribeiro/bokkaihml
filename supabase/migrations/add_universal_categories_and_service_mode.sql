-- ============================================================================
-- Migration: Universal Business Categories, Dynamic Service Categories, Service Mode
-- ============================================================================

-- 1. Expand business_type CHECK constraint on professionals
ALTER TABLE professionals DROP CONSTRAINT IF EXISTS professionals_business_type_check;
ALTER TABLE professionals ADD CONSTRAINT professionals_business_type_check
  CHECK (business_type IN (
    'barbershop', 'aesthetics', 'petshop', 'dentist',
    'personal_trainer', 'tattoo', 'therapist', 'photographer', 'other'
  ));

-- Migrate existing 'clinic' to 'aesthetics'
UPDATE professionals SET business_type = 'aesthetics' WHERE business_type = 'clinic';

-- 2. Add service_mode to professionals (presencial / domicilio / hibrido)
ALTER TABLE professionals
  ADD COLUMN IF NOT EXISTS service_mode TEXT NOT NULL DEFAULT 'presencial'
  CHECK (service_mode IN ('presencial', 'domicilio', 'hibrido'));

-- 3. Add service_mode and client_address to appointments
ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS service_mode TEXT DEFAULT 'presencial',
  ADD COLUMN IF NOT EXISTS client_address TEXT;

-- 4. Create service_categories table
CREATE TABLE IF NOT EXISTS service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(professional_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_service_categories_professional ON service_categories(professional_id);

-- 5. RLS for service_categories
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service_categories_select" ON service_categories
  FOR SELECT USING (TRUE);

CREATE POLICY "service_categories_manage_own" ON service_categories
  FOR ALL USING (auth.uid()::text = professional_id::text);
