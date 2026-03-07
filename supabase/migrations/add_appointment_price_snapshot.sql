-- Snapshot the service price at booking time so revenue calculations
-- remain accurate even when the service price is later changed.
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS price_cents INTEGER;

-- Backfill existing rows with the current service price
UPDATE appointments
   SET price_cents = s.price_cents
  FROM services s
 WHERE appointments.service_id = s.id
   AND appointments.price_cents IS NULL;
