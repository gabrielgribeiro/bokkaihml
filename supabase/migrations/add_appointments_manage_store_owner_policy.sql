-- Allow store owners (via store_id) to manage (select, update, delete)
-- appointments that belong to their team members.
-- Without this policy, only the team member (professional_id) could update
-- an appointment status, so store-owner actions like confirm/cancel/complete
-- were returning 404 due to RLS blocking the UPDATE.

CREATE POLICY "appointments_manage_store_owner" ON appointments
  FOR ALL USING (auth.uid()::text = store_id::text);
