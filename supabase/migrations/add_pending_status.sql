-- Add 'pending' to appointments status and change default to 'pending'
-- so new bookings require professional approval before being confirmed.

ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;
ALTER TABLE appointments ADD CONSTRAINT appointments_status_check
  CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed'));

ALTER TABLE appointments ALTER COLUMN status SET DEFAULT 'pending';
