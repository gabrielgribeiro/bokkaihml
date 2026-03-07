-- Add auth_id and avatar_url columns to clients table
ALTER TABLE clients ADD COLUMN IF NOT EXISTS auth_id UUID UNIQUE;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- RLS Policies for clients
CREATE POLICY "clients_select_auth" ON clients
  FOR SELECT USING (auth.uid()::text = auth_id::text);

CREATE POLICY "clients_update_auth" ON clients
  FOR UPDATE USING (auth.uid()::text = auth_id::text);

CREATE POLICY "clients_delete_auth" ON clients
  FOR DELETE USING (auth.uid()::text = auth_id::text);

-- Appointments: clients can view their own appointments
CREATE POLICY "appointments_select_client" ON appointments
  FOR SELECT USING (
    client_id IN (
      SELECT id FROM clients WHERE auth_id::text = auth.uid()::text
    )
  );
