-- ============================================================================
-- BOKKAI - DATABASE DROP SCRIPT
-- ============================================================================
-- ATENÇÃO: Este script APAGA TODAS as tabelas e dados do banco de dados!
-- Use com cuidado. Recomendado apenas para reset completo do ambiente.
-- ============================================================================

-- Desabilitar verificação de foreign keys temporariamente
SET session_replication_role = 'replica';

-- ── Remover todas as policies de RLS ──────────────────────────────────────────

-- Reviews
DROP POLICY IF EXISTS "reviews_select_public" ON reviews;
DROP POLICY IF EXISTS "reviews_insert_client" ON reviews;
DROP POLICY IF EXISTS "reviews_update_client" ON reviews;
DROP POLICY IF EXISTS "reviews_reply_professional" ON reviews;

-- Service Categories
DROP POLICY IF EXISTS "service_categories_select" ON service_categories;
DROP POLICY IF EXISTS "service_categories_manage_own" ON service_categories;

-- Team Members
DROP POLICY IF EXISTS "team_members_select" ON team_members;
DROP POLICY IF EXISTS "team_members_insert_owner" ON team_members;
DROP POLICY IF EXISTS "team_members_update_own" ON team_members;
DROP POLICY IF EXISTS "team_members_delete_owner" ON team_members;

-- Teams
DROP POLICY IF EXISTS "teams_public_select" ON teams;
DROP POLICY IF EXISTS "teams_insert_own" ON teams;
DROP POLICY IF EXISTS "teams_update_own" ON teams;
DROP POLICY IF EXISTS "teams_delete_own" ON teams;

-- Blocked Dates
DROP POLICY IF EXISTS "blocked_dates_select" ON blocked_dates;
DROP POLICY IF EXISTS "blocked_dates_manage_own" ON blocked_dates;

-- Clients
DROP POLICY IF EXISTS "clients_insert_anyone" ON clients;
DROP POLICY IF EXISTS "clients_select_own" ON clients;
DROP POLICY IF EXISTS "clients_select_auth" ON clients;
DROP POLICY IF EXISTS "clients_update_auth" ON clients;
DROP POLICY IF EXISTS "clients_delete_auth" ON clients;
DROP POLICY IF EXISTS "clients_select_for_booking" ON clients;
DROP POLICY IF EXISTS "clients_update_for_booking" ON clients;

-- Appointments
DROP POLICY IF EXISTS "appointments_select_professional" ON appointments;
DROP POLICY IF EXISTS "appointments_manage_professional" ON appointments;
DROP POLICY IF EXISTS "appointments_select_client" ON appointments;
DROP POLICY IF EXISTS "appointments_public_select_for_slots" ON appointments;
DROP POLICY IF EXISTS "appointments_insert_booking" ON appointments;

-- Availability
DROP POLICY IF EXISTS "availability_select_active" ON availability;
DROP POLICY IF EXISTS "availability_manage_own" ON availability;

-- Services
DROP POLICY IF EXISTS "services_select_active" ON services;
DROP POLICY IF EXISTS "services_manage_own" ON services;

-- Professionals
DROP POLICY IF EXISTS "professionals_select_own" ON professionals;
DROP POLICY IF EXISTS "professionals_insert_own" ON professionals;
DROP POLICY IF EXISTS "professionals_update_own" ON professionals;
DROP POLICY IF EXISTS "professionals_public_select" ON professionals;

-- ── Remover Storage Policies ──────────────────────────────────────────────────

DROP POLICY IF EXISTS "allow_all_logos" ON storage.objects;
DROP POLICY IF EXISTS "allow_all_banners" ON storage.objects;
DROP POLICY IF EXISTS "allow_all_services_storage" ON storage.objects;
DROP POLICY IF EXISTS "allow_all_reviews_storage" ON storage.objects;

-- ── Remover Storage Buckets ───────────────────────────────────────────────────

DELETE FROM storage.objects WHERE bucket_id IN ('logos', 'banners', 'services', 'reviews');
DELETE FROM storage.buckets WHERE id IN ('logos', 'banners', 'services', 'reviews');

-- ── Remover Indexes ───────────────────────────────────────────────────────────

DROP INDEX IF EXISTS idx_appointments_professional_date;
DROP INDEX IF EXISTS idx_appointments_client;
DROP INDEX IF EXISTS idx_services_professional;
DROP INDEX IF EXISTS idx_availability_professional;
DROP INDEX IF EXISTS idx_blocked_dates_professional;
DROP INDEX IF EXISTS idx_teams_owner;
DROP INDEX IF EXISTS idx_teams_slug;
DROP INDEX IF EXISTS idx_team_members_team;
DROP INDEX IF EXISTS idx_team_members_professional;
DROP INDEX IF EXISTS idx_team_members_invite_token;
DROP INDEX IF EXISTS idx_team_members_unique_professional;
DROP INDEX IF EXISTS idx_service_categories_professional;
DROP INDEX IF EXISTS idx_reviews_professional;
DROP INDEX IF EXISTS idx_reviews_client;
DROP INDEX IF EXISTS idx_reviews_appointment;

-- ── Remover Tabelas (ordem importa por causa das foreign keys) ────────────────

DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS team_members CASCADE;
DROP TABLE IF EXISTS teams CASCADE;
DROP TABLE IF EXISTS service_categories CASCADE;
DROP TABLE IF EXISTS blocked_dates CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS availability CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS professionals CASCADE;

-- Reabilitar verificação de foreign keys
SET session_replication_role = 'origin';

-- ============================================================================
-- FIM DO SCRIPT DE DROP
-- ============================================================================
-- Após executar este script, execute o database_create.sql para recriar tudo.
-- ============================================================================
