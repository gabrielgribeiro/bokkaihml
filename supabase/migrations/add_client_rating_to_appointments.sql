-- Add client_rating column to appointments for professional-to-client ratings
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS client_rating INTEGER CHECK (client_rating BETWEEN 1 AND 5);
