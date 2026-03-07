-- Allow anyone to read professional profiles (needed for public booking pages)
CREATE POLICY "professionals_public_select" ON professionals
  FOR SELECT USING (TRUE);

-- Allow anonymous/public insertion and reading of clients (for booking flow)
-- clients_insert_anyone already exists, but we need select for upsert
CREATE POLICY "clients_select_for_booking" ON clients
  FOR SELECT USING (TRUE);

-- Allow updating client records during upsert (booking flow)
CREATE POLICY "clients_update_for_booking" ON clients
  FOR UPDATE USING (TRUE);

-- Allow public read of appointments for slot calculation (only non-cancelled for conflict check)
CREATE POLICY "appointments_public_select_for_slots" ON appointments
  FOR SELECT USING (TRUE);

-- Allow public insert of appointments (booking flow creates appointments)
CREATE POLICY "appointments_insert_booking" ON appointments
  FOR INSERT WITH CHECK (TRUE);
