-- Add gender and birth_date columns to clients table for analytics
ALTER TABLE clients ADD COLUMN IF NOT EXISTS gender TEXT CHECK (gender IN ('male', 'female', 'other'));
ALTER TABLE clients ADD COLUMN IF NOT EXISTS birth_date DATE;
