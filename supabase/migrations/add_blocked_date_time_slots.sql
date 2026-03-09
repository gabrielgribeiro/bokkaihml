-- Migration: add time-range columns to blocked_dates for partial-day blocking
-- Drops the unique(professional_id, date) constraint so multiple
-- time-range blocks can exist for the same day.

-- 1. Remove the unique constraint that prevents multiple blocks per day
ALTER TABLE blocked_dates
  DROP CONSTRAINT IF EXISTS blocked_dates_professional_id_date_key;

-- 2. Add optional time columns (NULL = full-day block)
ALTER TABLE blocked_dates
  ADD COLUMN IF NOT EXISTS start_time TIME;

ALTER TABLE blocked_dates
  ADD COLUMN IF NOT EXISTS end_time TIME;
