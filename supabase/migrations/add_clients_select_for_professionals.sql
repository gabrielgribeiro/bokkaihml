-- Allow professionals to read clients that have appointments with them.
-- Without this, the clients JOIN in the appointments query returns null
-- because the only existing SELECT policies on "clients" allow a client
-- to see only their own row (auth.uid() = auth_id).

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
