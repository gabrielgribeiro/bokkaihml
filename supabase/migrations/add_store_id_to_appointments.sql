-- ============================================================================
-- MIGRATION: Add store_id to appointments
-- ============================================================================
-- store_id = the store owner's professional_id (always João)
-- professional_id = who actually performs the service (Paulo or João)
-- This allows the owner to see ALL store appointments while members see only theirs.
-- ============================================================================

ALTER TABLE appointments ADD COLUMN IF NOT EXISTS store_id UUID REFERENCES professionals(id);

-- Allow the store owner to SELECT appointments via store_id
CREATE POLICY IF NOT EXISTS "appointments_select_store_owner" ON appointments
  FOR SELECT USING (auth.uid()::text = store_id::text);

-- Index for fast owner-dashboard queries
CREATE INDEX IF NOT EXISTS idx_appointments_store_id ON appointments(store_id);
