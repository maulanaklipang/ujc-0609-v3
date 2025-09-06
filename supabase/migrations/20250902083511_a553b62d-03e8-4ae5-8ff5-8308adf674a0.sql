-- CRITICAL SECURITY FIX: Enable RLS and create proper policies for sensitive tables

-- 1. Enable RLS on tables that don't have it
ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.siswa_kontak_keluarga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lpk_mitra ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_riwayat_hidup ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing overly permissive policies
DROP POLICY IF EXISTS "All authenticated users can manage siswa_kontak_keluarga" ON public.siswa_kontak_keluarga;
DROP POLICY IF EXISTS "Allow authenticated users to view lpk_mitra" ON public.lpk_mitra;
DROP POLICY IF EXISTS "Allow authenticated users to insert lpk_mitra" ON public.lpk_mitra;
DROP POLICY IF EXISTS "Allow authenticated users to update lpk_mitra" ON public.lpk_mitra;
DROP POLICY IF EXISTS "Allow authenticated users to delete lpk_mitra" ON public.lpk_mitra;

-- 3. Create strict RLS policies for siswa table (only admins and moderators can access)
DROP POLICY IF EXISTS "Admin full access to siswa" ON public.siswa;
DROP POLICY IF EXISTS "Moderator read access to siswa" ON public.siswa;
DROP POLICY IF EXISTS "User can view siswa" ON public.siswa;

CREATE POLICY "Admins can manage siswa" ON public.siswa
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view siswa" ON public.siswa
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 4. Secure siswa_kontak_keluarga (family contact info)
CREATE POLICY "Admins can manage family contacts" ON public.siswa_kontak_keluarga
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view family contacts" ON public.siswa_kontak_keluarga
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 5. Secure lpk_mitra (business partner info)
CREATE POLICY "Admins can manage LPK partners" ON public.lpk_mitra
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view LPK partners" ON public.lpk_mitra
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 6. Secure CV tables
CREATE POLICY "Admins can manage CV data" ON public.cv_riwayat_hidup
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view CV data" ON public.cv_riwayat_hidup
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 7. Tighten siswa_attachments access
DROP POLICY IF EXISTS "Allow authenticated users to view siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Allow authenticated users to insert siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Allow authenticated users to update siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Allow authenticated users to delete siswa_attachments" ON public.siswa_attachments;

CREATE POLICY "Admins can manage student attachments" ON public.siswa_attachments
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view student attachments" ON public.siswa_attachments
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 8. Secure document_instances
DROP POLICY IF EXISTS "Allow authenticated users to view document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Allow authenticated users to insert document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Allow authenticated users to update document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Allow authenticated users to delete document_instances" ON public.document_instances;

CREATE POLICY "Admins can manage document instances" ON public.document_instances
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view document instances" ON public.document_instances
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 9. Secure payment tables
DROP POLICY IF EXISTS "Allow authenticated users to view pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Allow authenticated users to insert pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Allow authenticated users to update pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Allow authenticated users to delete pembayaran" ON public.pembayaran;

CREATE POLICY "Admins can manage payments" ON public.pembayaran
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view payments" ON public.pembayaran
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

DROP POLICY IF EXISTS "Allow authenticated users to view internal_payments" ON public.internal_payments;
DROP POLICY IF EXISTS "Allow authenticated users to insert internal_payments" ON public.internal_payments;  
DROP POLICY IF EXISTS "Allow authenticated users to update internal_payments" ON public.internal_payments;
DROP POLICY IF EXISTS "Allow authenticated users to delete internal_payments" ON public.internal_payments;

CREATE POLICY "Admins can manage internal payments" ON public.internal_payments
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view internal payments" ON public.internal_payments
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 10. PERFORMANCE OPTIMIZATIONS: Add missing indexes for siswa_magang queries
CREATE INDEX IF NOT EXISTS idx_siswa_magang_created_at ON public.siswa_magang(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_status ON public.siswa_magang(status_magang);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_program_id ON public.siswa_magang(program_id);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_kumiai_id ON public.siswa_magang(kumiai_id);
CREATE INDEX IF NOT EXISTS idx_siswa_magang_siswa_id ON public.siswa_magang(siswa_id);

-- 11. Add search optimization indexes
CREATE INDEX IF NOT EXISTS idx_siswa_nama_search ON public.siswa USING gin(nama gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_siswa_email_search ON public.siswa USING gin(email gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_siswa_nik_search ON public.siswa(nik);

-- 12. Add compound indexes for common queries
CREATE INDEX IF NOT EXISTS idx_siswa_magang_compound_search ON public.siswa_magang(status_magang, program_id, kumiai_id, created_at DESC);

-- 13. Optimize stats queries with materialized view approach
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