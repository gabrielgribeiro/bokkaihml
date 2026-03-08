-- Adiciona a coluna category na tabela services (se não existir)
ALTER TABLE services ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'geral';

-- Adiciona outras colunas que podem estar faltando
ALTER TABLE services ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE services ADD COLUMN IF NOT EXISTS photos JSONB;
ALTER TABLE services ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Cria a tabela de categorias de serviços (se não existir)
CREATE TABLE IF NOT EXISTS service_categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  professional_id UUID NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(professional_id, slug)
);

-- Habilita RLS
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Users can view own categories" ON service_categories
  FOR SELECT USING (professional_id = auth.uid());

CREATE POLICY "Users can insert own categories" ON service_categories
  FOR INSERT WITH CHECK (professional_id = auth.uid());

CREATE POLICY "Users can update own categories" ON service_categories
  FOR UPDATE USING (professional_id = auth.uid());

CREATE POLICY "Users can delete own categories" ON service_categories
  FOR DELETE USING (professional_id = auth.uid());
