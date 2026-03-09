-- Fix infinite recursion in clients RLS policies.
-- The old policy referenced appointments, whose own RLS policy referenced
-- clients back, creating an infinite loop:
--   clients → clients_select_for_professionals → appointments
--     → appointments_select_client → clients → ♾️
--
-- Solution: wrap the appointments lookup in a SECURITY DEFINER function so
-- it runs without RLS, breaking the cycle.

DROP POLICY IF EXISTS "clients_select_for_professionals" ON clients;

CREATE OR REPLACE FUNCTION public.client_has_appointment_with(p_client_id UUID, p_professional_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM appointments
    WHERE appointments.client_id = p_client_id
      AND (
        appointments.professional_id = p_professional_id
        OR appointments.store_id     = p_professional_id
      )
  );
$$;

-- Restrict execution: only authenticated users may call the function
-- (it is invoked by the RLS policy below, which runs as the authenticated role).
-- Prevent anonymous / public direct calls.
REVOKE ALL ON FUNCTION public.client_has_appointment_with(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.client_has_appointment_with(UUID, UUID) TO authenticated;

CREATE POLICY "clients_select_for_professionals" ON clients
  FOR SELECT
  USING (
    public.client_has_appointment_with(clients.id, auth.uid())
  );
