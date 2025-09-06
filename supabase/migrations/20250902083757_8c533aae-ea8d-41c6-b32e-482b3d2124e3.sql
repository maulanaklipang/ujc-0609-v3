-- PERFORMANCE OPTIMIZATIONS: Add missing indexes for siswa_magang queries
CREATE INDEX IF NOT EXISTS idx_siswa_magang_created_at ON public.siswa_magang(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_status ON public.siswa_magang(status_magang);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_program_id ON public.siswa_magang(program_id);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_kumiai_id ON public.siswa_magang(kumiai_id);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_siswa_id ON public.siswa_magang(siswa_id);

-- Add search optimization indexes (requires pg_trgm extension)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_siswa_nama_search ON public.siswa USING gin(nama gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_siswa_email_search ON public.siswa USING gin(email gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_siswa_nik_search ON public.siswa(nik);

-- Add compound indexes for common queries
CREATE INDEX IF NOT EXISTS idx_siswa_magang_compound_search ON public.siswa_magang(status_magang, program_id, kumiai_id, created_at DESC);

-- Optimize stats queries with efficient function
CREATE OR REPLACE FUNCTION public.get_siswa_magang_stats()
RETURNS TABLE(
  total bigint,
  aktif bigint, 
  selesai bigint,
  cuti bigint,
  dipulangkan bigint
) 
LANGUAGE sql 
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE status_magang = 'Aktif') as aktif,
    COUNT(*) FILTER (WHERE status_magang = 'Selesai') as selesai, 
    COUNT(*) FILTER (WHERE status_magang = 'Cuti') as cuti,
    COUNT(*) FILTER (WHERE status_magang = 'Dipulangkan') as dipulangkan
  FROM public.siswa_magang
  WHERE status_magang IS NOT NULL;
$$;