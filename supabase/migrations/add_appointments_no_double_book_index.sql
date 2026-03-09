-- Prevent double-booking: no two non-cancelled appointments can share
-- the same professional, date, and start_time.
CREATE UNIQUE INDEX IF NOT EXISTS appointments_no_double_book
  ON appointments (professional_id, date, start_time)
  WHERE status != 'cancelled';
