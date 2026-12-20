-- Photos are freely licensed but most require attribution.
ALTER TABLE cities
    ADD COLUMN image_url TEXT,
    ADD COLUMN image_credit TEXT,
    ADD COLUMN image_source_url TEXT;

ALTER TABLE destination_images
    ADD COLUMN credit TEXT,
    ADD COLUMN source_url TEXT;
