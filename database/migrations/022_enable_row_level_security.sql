-- Supabase can expose public tables through its Data API to anyone with the anon key.
-- With row level security on and no policies, that route returns nothing.
-- The backend connects as the table owner, so it is not affected.
DO $$
DECLARE
    t RECORD;
BEGIN
    FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tableowner = current_user LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
    END LOOP;
END $$;
