-- Check and drop duplicate foreign key constraints for kumiai relationship
-- This query will identify and remove duplicate constraints between siswa_magang and kumiai

-- Drop any manually created foreign key constraint for kumiai_id
ALTER TABLE public.siswa_magang 
DROP CONSTRAINT IF EXISTS fk_siswa_magang_kumiai_id;

-- Keep the standard Supabase-generated constraint (siswa_magang_kumiai_id_fkey)