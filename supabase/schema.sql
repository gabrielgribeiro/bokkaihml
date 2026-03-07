-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Professionals table
CREATE TABLE professionals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  business_name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  business_type TEXT NOT NULL CHECK (business_type IN ('barbershop', 'aesthetics', 'petshop', 'dentist', 'personal_trainer', 'tattoo', 'therapist', 'photographer', 'other')),
  description TEXT,
  logo_url TEXT,
  address TEXT,
  phone TEXT,
  service_mode TEXT NOT NULL DEFAULT 'presencial' CHECK (service_mode IN ('presencial', 'domicilio', 'hibrido')),
  cancellation_policy_minutes INTEGER NOT NULL DEFAULT 60,
  slot_interval_minutes INTEGER NOT NULL DEFAULT 30 CHECK (slot_interval_minutes IN (15, 30, 45, 60)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Services table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  price_cents INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Availability table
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

-- Clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Appointments table
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id),
  client_id UUID NOT NULL REFERENCES clients(id),
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  notes TEXT,
  service_mode TEXT DEFAULT 'presencial',
  client_address TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Blocked dates table
CREATE TABLE blocked_dates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  reason TEXT,
  UNIQUE(professional_id, date)
);

-- Teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  owner_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Service categories table
CREATE TABLE service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(professional_id, slug)
);

-- Team members table
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'admin', 'member')),
  invited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ,
  UNIQUE(team_id, professional_id)
);

-- Indexes
CREATE INDEX idx_appointments_professional_date ON appointments(professional_id, date);
CREATE INDEX idx_appointments_client ON appointments(client_id);
CREATE INDEX idx_services_professional ON services(professional_id);
CREATE INDEX idx_availability_professional ON availability(professional_id);
CREATE INDEX idx_blocked_dates_professional ON blocked_dates(professional_id);
CREATE INDEX idx_teams_owner ON teams(owner_id);
CREATE INDEX idx_teams_slug ON teams(slug);
CREATE INDEX idx_team_members_team ON team_members(team_id);
CREATE INDEX idx_team_members_professional ON team_members(professional_id);
CREATE INDEX idx_service_categories_professional ON service_categories(professional_id);

-- Row Level Security
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Professionals: users can only access their own record
CREATE POLICY "professionals_select_own" ON professionals
  FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "professionals_insert_own" ON professionals
  FOR INSERT WITH CHECK (auth.uid()::text = id::text);

CREATE POLICY "professionals_update_own" ON professionals
  FOR UPDATE USING (auth.uid()::text = id::text);

-- Services: professionals manage their own; anyone can read active services
CREATE POLICY "services_select_active" ON services
  FOR SELECT USING (active = TRUE OR auth.uid()::text = professional_id::text);

CREATE POLICY "services_manage_own" ON services
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- Availability: professionals manage their own; anyone can read active availability
CREATE POLICY "availability_select_active" ON availability
  FOR SELECT USING (active = TRUE OR auth.uid()::text = professional_id::text);

CREATE POLICY "availability_manage_own" ON availability
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- Appointments: professionals see their own; clients see their own
CREATE POLICY "appointments_select_professional" ON appointments
  FOR SELECT USING (auth.uid()::text = professional_id::text);

CREATE POLICY "appointments_manage_professional" ON appointments
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- Clients: can be inserted by anyone booking; professionals can read
CREATE POLICY "clients_insert_anyone" ON clients
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "clients_select_own" ON clients
  FOR SELECT USING (auth.uid()::text = id::text);

-- Blocked dates: professionals manage their own; anyone can read
CREATE POLICY "blocked_dates_select" ON blocked_dates
  FOR SELECT USING (TRUE);

CREATE POLICY "blocked_dates_manage_own" ON blocked_dates
  FOR ALL USING (auth.uid()::text = professional_id::text);

-- Teams: owner can manage; publicly readable (for slug-based booking pages)
CREATE POLICY "teams_public_select" ON teams
  FOR SELECT USING (TRUE);

CREATE POLICY "teams_insert_own" ON teams
  FOR INSERT WITH CHECK (auth.uid()::text = owner_id::text);

CREATE POLICY "teams_update_own" ON teams
  FOR UPDATE USING (auth.uid()::text = owner_id::text);

CREATE POLICY "teams_delete_own" ON teams
  FOR DELETE USING (auth.uid()::text = owner_id::text);

-- Team members: owner can manage, members can see their own team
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

-- Service categories: publicly readable, professionals manage their own
CREATE POLICY "service_categories_select" ON service_categories
  FOR SELECT USING (TRUE);

CREATE POLICY "service_categories_manage_own" ON service_categories
  FOR ALL USING (auth.uid()::text = professional_id::text);
