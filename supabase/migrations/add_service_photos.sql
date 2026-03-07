-- Add photos array to services table
ALTER TABLE services ADD COLUMN IF NOT EXISTS photos TEXT[];

-- Update existing services to use photos array (migrate single image_url to photos[0])
UPDATE services SET photos = ARRAY[image_url] WHERE image_url IS NOT NULL AND (photos IS NULL OR array_length(photos, 1) IS NULL);
