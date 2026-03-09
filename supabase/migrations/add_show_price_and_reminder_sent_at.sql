-- Add show_price column to services table.
-- This allows professionals to hide the price for a service,
-- displaying "A consultar" to clients instead of the value.
ALTER TABLE services
  ADD COLUMN IF NOT EXISTS show_price BOOLEAN NOT NULL DEFAULT TRUE;

-- Add reminder_sent_at column to appointments table.
-- Used by the cron job to track whether a reminder email was sent.
ALTER TABLE appointments
  ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMPTZ;
