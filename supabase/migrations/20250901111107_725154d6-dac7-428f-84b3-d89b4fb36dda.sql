-- Comprehensive cleanup of duplicate foreign key constraints in siswa_magang table
-- This resolves the "more than one relationship found" error by removing manually created constraints
-- and keeping only the standard Supabase-generated ones

-- Drop all manually created foreign key constraints
ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_province_id;

ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_regency_id;

ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_jenis_kerja_id;

ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_lpk_mitra_id;

ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_perusahaan_id;

ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_posisi_kerja_id;

ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_program_id;

-- Keep the standard Supabase-generated constraints:
-- siswa_magang_demografi_province_id_fkey
-- siswa_magang_demografi_regency_id_fkey
-- siswa_magang_jenis_kerja_id_fkey
-- siswa_magang_kumiai_id_fkey (already cleaned)
-- siswa_magang_lpk_mitra_id_fkey
-- siswa_magang_perusahaan_id_fkey
-- siswa_magang_posisi_kerja_id_fkey
-- siswa_magang_program_id_fkey
-- siswa_magang_siswa_id_fkey (already clean)