-- CRITICAL SECURITY FIX: Enable RLS and create proper policies for sensitive tables

-- 1. Enable RLS on tables that don't have it (ignore errors if already enabled)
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

-- 3. Drop and recreate siswa policies
DROP POLICY IF EXISTS "Admin full access to siswa" ON public.siswa;
DROP POLICY IF EXISTS "Moderator read access to siswa" ON public.siswa;
DROP POLICY IF EXISTS "User can view siswa" ON public.siswa;
DROP POLICY IF EXISTS "Admins can manage siswa" ON public.siswa;
DROP POLICY IF EXISTS "Moderators can view siswa" ON public.siswa;

CREATE POLICY "Admins can manage siswa" ON public.siswa
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view siswa" ON public.siswa
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 4. Secure siswa_kontak_keluarga (family contact info)
DROP POLICY IF EXISTS "Admins can manage family contacts" ON public.siswa_kontak_keluarga;
DROP POLICY IF EXISTS "Moderators can view family contacts" ON public.siswa_kontak_keluarga;

CREATE POLICY "Admins can manage family contacts" ON public.siswa_kontak_keluarga
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view family contacts" ON public.siswa_kontak_keluarga
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 5. Secure lpk_mitra (business partner info)
DROP POLICY IF EXISTS "Admins can manage LPK partners" ON public.lpk_mitra;
DROP POLICY IF EXISTS "Moderators can view LPK partners" ON public.lpk_mitra;

CREATE POLICY "Admins can manage LPK partners" ON public.lpk_mitra
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view LPK partners" ON public.lpk_mitra
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 6. Secure CV tables
DROP POLICY IF EXISTS "Admins can manage CV data" ON public.cv_riwayat_hidup;
DROP POLICY IF EXISTS "Moderators can view CV data" ON public.cv_riwayat_hidup;

CREATE POLICY "Admins can manage CV data" ON public.cv_riwayat_hidup
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view CV data" ON public.cv_riwayat_hidup
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 7. Tighten siswa_attachments access
DROP POLICY IF EXISTS "Allow authenticated users to view siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Allow authenticated users to insert siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Allow authenticated users to update siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Allow authenticated users to delete siswa_attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Admins can manage student attachments" ON public.siswa_attachments;
DROP POLICY IF EXISTS "Moderators can view student attachments" ON public.siswa_attachments;

CREATE POLICY "Admins can manage student attachments" ON public.siswa_attachments
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view student attachments" ON public.siswa_attachments
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 8. Secure document_instances
DROP POLICY IF EXISTS "Allow authenticated users to view document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Allow authenticated users to insert document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Allow authenticated users to update document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Allow authenticated users to delete document_instances" ON public.document_instances;
DROP POLICY IF EXISTS "Admins can manage document instances" ON public.document_instances;
DROP POLICY IF EXISTS "Moderators can view document instances" ON public.document_instances;

CREATE POLICY "Admins can manage document instances" ON public.document_instances
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view document instances" ON public.document_instances
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

-- 9. Secure payment tables
DROP POLICY IF EXISTS "Allow authenticated users to view pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Allow authenticated users to insert pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Allow authenticated users to update pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Allow authenticated users to delete pembayaran" ON public.pembayaran;
DROP POLICY IF EXISTS "Admins can manage payments" ON public.pembayaran;
DROP POLICY IF EXISTS "Moderators can view payments" ON public.pembayaran;

CREATE POLICY "Admins can manage payments" ON public.pembayaran
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view payments" ON public.pembayaran
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));

DROP POLICY IF EXISTS "Allow authenticated users to view internal_payments" ON public.internal_payments;
DROP POLICY IF EXISTS "Allow authenticated users to insert internal_payments" ON public.internal_payments;  
DROP POLICY IF EXISTS "Allow authenticated users to update internal_payments" ON public.internal_payments;
DROP POLICY IF EXISTS "Allow authenticated users to delete internal_payments" ON public.internal_payments;
DROP POLICY IF EXISTS "Admins can manage internal payments" ON public.internal_payments;
DROP POLICY IF EXISTS "Moderators can view internal payments" ON public.internal_payments;

CREATE POLICY "Admins can manage internal payments" ON public.internal_payments
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Moderators can view internal payments" ON public.internal_payments
  FOR SELECT USING (has_role(auth.uid(), 'moderator'::app_role));