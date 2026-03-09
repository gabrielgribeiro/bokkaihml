-- ============================================================================
-- MIGRATION: Fix RLS policies and storage bucket permissions
-- ============================================================================
-- Issues fixed:
--   1. appointments_public_select_for_slots (USING TRUE) → dropped
--      Slot queries now use adminClient on the server, no public RLS needed.
--   2. appointments_insert_booking (WITH CHECK TRUE) → dropped
--      Appointment inserts are made via adminClient in the API.
--   3. clients_insert_anyone (WITH CHECK TRUE) → dropped
--      Client inserts are made via adminClient in the booking API.
--   4. clients_select_for_booking (USING TRUE) → dropped
--      Client lookups during booking use adminClient.
--   5. clients_update_for_booking (USING TRUE) → dropped
--      Client updates during booking use adminClient.
--   6. Storage buckets: replaced catch-all policies with ownership-scoped
--      INSERT/UPDATE/DELETE while keeping public SELECT (buckets are public).
--   7. appointments: added CHECK (start_time < end_time) constraint.
-- ============================================================================

-- ── 1. Drop overly permissive appointment policies ────────────────────────────

DROP POLICY IF EXISTS "appointments_public_select_for_slots" ON appointments;
DROP POLICY IF EXISTS "appointments_insert_booking" ON appointments;

-- ── 2. Drop overly permissive client policies ─────────────────────────────────

DROP POLICY IF EXISTS "clients_insert_anyone" ON clients;
DROP POLICY IF EXISTS "clients_select_for_booking" ON clients;
DROP POLICY IF EXISTS "clients_update_for_booking" ON clients;

-- ── 3. Fix storage bucket policies ───────────────────────────────────────────
-- Buckets are public (public: true), so anonymous SELECT is fine.
-- Write operations must be restricted to authenticated owners.

-- logos bucket
DROP POLICY IF EXISTS "allow_all_logos" ON storage.objects;

CREATE POLICY "logos_select_public" ON storage.objects
  FOR SELECT USING (bucket_id = 'logos');

CREATE POLICY "logos_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'logos' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "logos_update_own" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'logos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "logos_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'logos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- services bucket
DROP POLICY IF EXISTS "allow_all_services_storage" ON storage.objects;

CREATE POLICY "services_storage_select_public" ON storage.objects
  FOR SELECT USING (bucket_id = 'services');

CREATE POLICY "services_storage_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'services' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "services_storage_update_own" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'services' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "services_storage_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'services' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- reviews bucket
DROP POLICY IF EXISTS "allow_all_reviews_storage" ON storage.objects;

CREATE POLICY "reviews_storage_select_public" ON storage.objects
  FOR SELECT USING (bucket_id = 'reviews');

CREATE POLICY "reviews_storage_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'reviews' AND
    auth.uid() IS NOT NULL AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "reviews_storage_update_own" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'reviews' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "reviews_storage_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'reviews' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── 4. Add time validation constraint to appointments ─────────────────────────

ALTER TABLE appointments
  ADD CONSTRAINT IF NOT EXISTS appointments_times_check CHECK (start_time < end_time);
