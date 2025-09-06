-- Fix security warning: Move pg_trgm extension from public to extensions schema
DROP EXTENSION IF EXISTS pg_trgm CASCADE;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Recreate the search indexes that were dropped when extension was removed
CREATE INDEX IF NOT EXISTS idx_siswa_nama_search ON public.siswa USING gin(nama extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_siswa_email_search ON public.siswa USING gin(email extensions.gin_trgm_ops);