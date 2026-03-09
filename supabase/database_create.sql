-- ============================================================================
-- BOKKAI - DATABASE CREATE SCRIPT
-- ============================================================================
-- Este script cria todas as tabelas, indexes, RLS policies e storage buckets
-- necessários para o funcionamento do Bokkai.
-- 
-- Execute este script em um banco LIMPO (após rodar database_drop.sql)
-- ============================================================================

-- ── Extensões ─────────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- TABELAS
-- ============================================================================

-- ── Professionals ─────────────────────────────────────────────────────────────

CREATE TABLE professionals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  business_name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('barbershop', 'aesthetics', 'petshop', 'dentist', 'personal_trainer', 'tattoo', 'therapist', 'photographer', 'other')),
  description TEXT,
  logo_url TEXT,
  about TEXT,
  theme_color TEXT DEFAULT '#1E3A5F',
  instagram TEXT,
  facebook TEXT,
  website TEXT,
  address TEXT,
  phone TEXT,
  service_mode TEXT NOT NULL DEFAULT 'presencial' CHECK (service_mode IN ('presencial', 'domicilio', 'hibrido')),
  cancellation_policy_minutes INTEGER NOT NULL DEFAULT 60,
  slot_interval_minutes INTEGER NOT NULL DEFAULT 30 CHECK (slot_interval_minutes IN (15, 30, 45, 60)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Clients ───────────────────────────────────────────────────────────────────

CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id UUID UNIQUE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  birth_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Services ──────────────────────────────────────────────────────────────────

CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL,
  price_cents INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  photos TEXT[],
  category TEXT DEFAULT 'geral',
  show_price BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Service Categories ────────────────────────────────────────────────────────

CREATE TABLE service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(professional_id, slug)
);

-- ── Availability ──────────────────────────────────────────────────────────────

CREATE TABLE availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  break_start TIME,
  break_end TIME,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE(professional_id, day_of_week)
);

-- ── Appointments ──────────────────────────────────────────────────────────────

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  store_id UUID REFERENCES professionals(id),
  service_id UUID NOT NULL REFERENCES services(id),
  client_id UUID NOT NULL REFERENCES clients(id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  notes TEXT,
  service_mode TEXT DEFAULT 'presencial',
  client_address TEXT,
  reminder_sent_at TIMESTAMPTZ,
  price_cents INTEGER,
  client_rating INTEGER CHECK (client_rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT appointments_times_check CHECK (start_time < end_time)
);

-- ── Blocked Dates ─────────────────────────────────────────────────────────────

CREATE TABLE blocked_dates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  reason TEXT,
  start_time TIME,   -- NULL = full-day block
  end_time TIME      -- NULL = full-day block
  -- No UNIQUE constraint: multiple time-range blocks are allowed per day
);

-- ── Teams ─────────────────────────────────────────────────────────────────────

CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Team Members ──────────────────────────────────────────────────────────────

CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  professional_id UUID REFERENCES professionals(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  invite_token TEXT UNIQUE,
  invite_email TEXT,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ
);

-- ── Reviews ───────────────────────────────────────────────────────────────────

CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  photos TEXT[] DEFAULT '{}',
  reply TEXT,
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX idx_appointments_professional_date ON appointments(professional_id, date);
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_appointments_store_id ON appointments(store_id);
CREATE INDEX idx_services_professional ON services(professional_id);
CREATE INDEX idx_availability_professional ON availability(professional_id);
CREATE INDEX idx_blocked_dates_professional ON blocked_dates(professional_id);
CREATE INDEX idx_teams_owner ON teams(owner_id);
CREATE INDEX idx_teams_slug ON teams(slug);
CREATE INDEX idx_team_members_team ON team_members(team_id);
CREATE INDEX idx_team_members_professional ON team_members(professional_id);
CREATE INDEX idx_team_members_invite_token ON team_members(invite_token);
CREATE UNIQUE INDEX idx_team_members_unique_professional ON team_members(team_id, professional_id) WHERE professional_id IS NOT NULL;
CREATE INDEX idx_service_categories_professional ON service_categories(professional_id);
CREATE INDEX idx_reviews_professional ON reviews(professional_id);
CREATE INDEX idx_reviews_client ON reviews(client_id);
CREATE INDEX idx_reviews_appointment ON reviews(appointment_id);
CREATE UNIQUE INDEX appointments_no_double_book
  ON appointments (professional_id, date, start_time)
  WHERE status != 'cancelled';

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- RLS POLICIES
-- ============================================================================

-- ── Professionals ─────────────────────────────────────────────────────────────

CREATE POLICY "professionals_select_own" ON professionals
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "professionals_insert_own" ON professionals
  FOR INSERT WITH CHECK (auth.uid()::text = id::text);

CREATE POLICY "professionals_update_own" ON professionals
  FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "professionals_public_select" ON professionals
  FOR SELECT USING (TRUE);

-- ── Services ──────────────────────────────────────────────────────────────────

CREATE POLICY "services_select_active" ON services
  FOR SELECT USING (active = TRUE OR auth.uid()::text = professional_id::text);

CREATE POLICY "services_manage_own" ON services
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- ── Availability ──────────────────────────────────────────────────────────────

CREATE POLICY "availability_select_active" ON availability
  FOR SELECT USING (active = TRUE OR auth.uid()::text = professional_id::text);

CREATE POLICY "availability_manage_own" ON availability
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- ── Appointments ──────────────────────────────────────────────────────────────

CREATE POLICY "appointments_select_professional" ON appointments
  FOR SELECT USING (auth.uid()::text = professional_id::text);

CREATE POLICY "appointments_manage_professional" ON appointments
  FOR ALL USING (auth.uid()::text = professional_id::text);

CREATE POLICY "appointments_select_client" ON appointments
  FOR SELECT USING (
    client_id IN (
      SELECT id FROM clients WHERE auth_id = auth.uid()
    )
  );

CREATE POLICY "appointments_select_store_owner" ON appointments
  FOR SELECT USING (auth.uid()::text = store_id::text);

CREATE POLICY "appointments_manage_store_owner" ON appointments
  FOR ALL USING (auth.uid()::text = store_id::text);
-- NOTE: appointments_public_select_for_slots and appointments_insert_booking
-- (USING TRUE) have been intentionally removed. Slot checks and booking inserts
-- are performed via adminClient in the API which bypasses RLS.

-- ── Clients ───────────────────────────────────────────────────────────────────

CREATE POLICY "clients_select_own" ON clients
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "clients_select_auth" ON clients
  FOR SELECT USING (auth.uid() = auth_id);

CREATE POLICY "clients_update_auth" ON clients
  FOR UPDATE USING (auth.uid() = auth_id);

CREATE POLICY "clients_delete_auth" ON clients
  FOR DELETE USING (auth.uid() = auth_id);

CREATE POLICY "clients_select_for_professionals" ON clients
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM appointments
      WHERE appointments.client_id = clients.id
        AND (
          appointments.professional_id = auth.uid()
          OR appointments.store_id     = auth.uid()
        )
    )
  );
-- NOTE: clients_insert_anyone, clients_select_for_booking, clients_update_for_booking
-- (USING TRUE) have been intentionally removed. These operations are performed
-- via adminClient in the booking API which bypasses RLS.

-- ── Blocked Dates ─────────────────────────────────────────────────────────────

CREATE POLICY "blocked_dates_select" ON blocked_dates
  FOR SELECT USING (TRUE);

CREATE POLICY "blocked_dates_manage_own" ON blocked_dates
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- ── Teams ─────────────────────────────────────────────────────────────────────

CREATE POLICY "teams_public_select" ON teams
  FOR SELECT USING (TRUE);

CREATE POLICY "teams_insert_own" ON teams
  FOR INSERT WITH CHECK (auth.uid()::text = owner_id::text);

CREATE POLICY "teams_update_own" ON teams
  FOR UPDATE USING (auth.uid()::text = owner_id::text);

CREATE POLICY "teams_delete_own" ON teams
  FOR DELETE USING (auth.uid()::text = owner_id::text);

-- ── Team Members ──────────────────────────────────────────────────────────────

CREATE POLICY "team_members_select" ON team_members
  FOR SELECT USING (
    professional_id::text = auth.uid()::text OR
    EXISTS (
      SELECT 1 FROM teams
      WHERE id = team_members.team_id AND owner_id::text = auth.uid()::text
    )
  );

CREATE POLICY "team_members_insert_owner" ON team_members
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM teams
      WHERE id = team_id AND owner_id::text = auth.uid()::text
    ) OR professional_id::text = auth.uid()::text
  );

CREATE POLICY "team_members_update_own" ON team_members
  FOR UPDATE USING (professional_id::text = auth.uid()::text);

CREATE POLICY "team_members_delete_owner" ON team_members
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM teams
      WHERE id = team_members.team_id AND owner_id::text = auth.uid()::text
    )
  );

-- ── Service Categories ────────────────────────────────────────────────────────

CREATE POLICY "service_categories_select" ON service_categories
  FOR SELECT USING (TRUE);

CREATE POLICY "service_categories_manage_own" ON service_categories
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- ── Reviews ───────────────────────────────────────────────────────────────────

CREATE POLICY "reviews_select_public" ON reviews
  FOR SELECT USING (TRUE);

CREATE POLICY "reviews_insert_client" ON reviews
  FOR INSERT WITH CHECK (
    client_id IN (
      SELECT id FROM clients WHERE auth_id::text = auth.uid()::text
    )
  );

CREATE POLICY "reviews_update_client" ON reviews
  FOR UPDATE USING (
    client_id IN (
      SELECT id FROM clients WHERE auth_id::text = auth.uid()::text
    )
  );

CREATE POLICY "reviews_reply_professional" ON reviews
  FOR UPDATE USING (auth.uid()::text = professional_id::text);

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('services', 'services', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('reviews', 'reviews', true) ON CONFLICT DO NOTHING;

-- ── Storage Policies ──────────────────────────────────────────────────────────
-- Buckets are public (public: true) so anonymous SELECT is fine.
-- Write operations are restricted to authenticated owners by folder prefix.

-- logos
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

-- services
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

-- reviews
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

-- ============================================================================
-- FIM DO SCRIPT DE CRIAÇÃO
-- ============================================================================
-- Banco de dados pronto para uso!
-- ============================================================================
