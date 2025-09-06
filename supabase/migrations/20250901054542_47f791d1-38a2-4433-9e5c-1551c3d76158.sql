-- Drop the duplicate foreign key constraint to resolve the ambiguity
-- Keep siswa_magang_siswa_id_fkey (with ON DELETE CASCADE) and remove fk_siswa_magang_siswa_id
ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_siswa_id;