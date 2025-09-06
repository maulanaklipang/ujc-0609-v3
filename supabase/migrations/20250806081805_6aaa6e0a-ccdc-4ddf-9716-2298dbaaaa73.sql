-- Create CV tables if they don't exist
CREATE TABLE IF NOT EXISTS public.cv_pendidikan (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cv_riwayat_hidup_id UUID NOT NULL,
  jangka_waktu_dari DATE,
  jangka_waktu_sampai DATE,
  nama_sekolah TEXT,
  tingkat_sekolah TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cv_keterampilan (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cv_riwayat_hidup_id UUID NOT NULL,
  jenis_pekerjaan TEXT,
  pengalaman_tahun INTEGER DEFAULT 0,
  jenis_kerja TEXT,
  target_tahun INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for new tables
ALTER TABLE public.cv_pendidikan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_keterampilan ENABLE ROW LEVEL SECURITY;

-- Create policies for cv_pendidikan
CREATE POLICY "Allow authenticated users to view cv_pendidikan" ON public.cv_pendidikan FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to insert cv_pendidikan" ON public.cv_pendidikan FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated users to update cv_pendidikan" ON public.cv_pendidikan FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated users to delete cv_pendidikan" ON public.cv_pendidikan FOR DELETE USING (true);

-- Create policies for cv_keterampilan
CREATE POLICY "Allow authenticated users to view cv_keterampilan" ON public.cv_keterampilan FOR SELECT USING (true);
CREATE POLICY "Allow authenticated users to insert cv_keterampilan" ON public.cv_keterampilan FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated users to update cv_keterampilan" ON public.cv_keterampilan FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated users to delete cv_keterampilan" ON public.cv_keterampilan FOR DELETE USING (true);

-- Add updated_at triggers
CREATE TRIGGER update_cv_pendidikan_updated_at
  BEFORE UPDATE ON public.cv_pendidikan
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cv_keterampilan_updated_at
  BEFORE UPDATE ON public.cv_keterampilan
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();