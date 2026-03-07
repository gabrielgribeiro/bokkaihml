CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL UNIQUE REFERENCES appointments(id) ON DELETE CASCADE,
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  photos TEXT[] DEFAULT '{}',
  reply TEXT,
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_professional ON reviews(professional_id);
CREATE INDEX idx_reviews_client ON reviews(client_id);
CREATE INDEX idx_reviews_appointment ON reviews(appointment_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "reviews_select_public" ON reviews
  FOR SELECT USING (TRUE);

CREATE POLICY "reviews_insert_client" ON reviews
  FOR INSERT WITH CHECK (
    client_id IN (
      SELECT id FROM clients WHERE auth_id::text = auth.uid()::text
    )
  );

CREATE POLICY "reviews_update_client" ON reviews
  FOR UPDATE USING (
    client_id IN (
      SELECT id FROM clients WHERE auth_id::text = auth.uid()::text
    )
  );

CREATE POLICY "reviews_reply_professional" ON reviews
  FOR UPDATE USING (auth.uid()::text = professional_id::text);

INSERT INTO storage.buckets (id, name, public)
VALUES ('reviews', 'reviews', true)
ON CONFLICT DO NOTHING;

DROP POLICY IF EXISTS "allow_all_reviews_storage" ON storage.objects;
CREATE POLICY "allow_all_reviews_storage" ON storage.objects
  FOR ALL USING (bucket_id = 'reviews')
  WITH CHECK (bucket_id = 'reviews');
