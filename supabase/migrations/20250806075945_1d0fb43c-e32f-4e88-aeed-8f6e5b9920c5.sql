-- Create table for CV/Resume data based on the Japanese template
CREATE TABLE public.cv_riwayat_hidup (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  siswa_magang_id UUID NOT NULL,
  
  -- Personal Information (Section 1-6)
  nama_romawi TEXT,
  nama_kanji TEXT,
  jenis_kelamin TEXT CHECK (jenis_kelamin IN ('男', '女', 'Laki-laki', 'Perempuan')),
  tanggal_lahir DATE,
  kewarganegaraan TEXT DEFAULT 'インドネシア',
  bahasa_ibu TEXT DEFAULT 'Bahasa Indonesia',
  alamat_sekarang TEXT,
  
  -- Created timestamps
  tanggal_dibuat DATE DEFAULT CURRENT_DATE,
  tahun INTEGER,
  bulan INTEGER,
  hari INTEGER,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for education history (Section 7)
CREATE TABLE public.cv_pendidikan (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cv_riwayat_hidup_id UUID NOT NULL REFERENCES public.cv_riwayat_hidup(id) ON DELETE CASCADE,
  
  jangka_waktu_dari DATE,
  jangka_waktu_sampai DATE,
  nama_sekolah TEXT NOT NULL,
  tingkat_sekolah TEXT, -- 小学校, 中学校, 高校, 大学
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for work experience (Section 8)
CREATE TABLE public.cv_pengalaman_kerja (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cv_riwayat_hidup_id UUID NOT NULL REFERENCES public.cv_riwayat_hidup(id) ON DELETE CASCADE,
  
  jangka_waktu_dari DATE,
  jangka_waktu_sampai DATE,
  nama_perusahaan TEXT,
  jenis_pekerjaan TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for skills and future plans (Section 9)
CREATE TABLE public.cv_keterampilan (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cv_riwayat_hidup_id UUID NOT NULL REFERENCES public.cv_riwayat_hidup(id) ON DELETE CASCADE,
  
  jenis_pekerjaan TEXT,
  pengalaman_tahun INTEGER,
  jenis_kerja TEXT,
  target_tahun INTEGER,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for Japan experience (Section 10)
CREATE TABLE public.cv_pengalaman_jepang (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cv_riwayat_hidup_id UUID NOT NULL REFERENCES public.cv_riwayat_hidup(id) ON DELETE CASCADE,
  
  pernah_ke_jepang BOOLEAN DEFAULT false,
  status_tinggal TEXT,
  jika_pernah_bekerja BOOLEAN DEFAULT false,
  masa_pulang_dari DATE,
  masa_pulang_sampai DATE,
  masa_bekerja_dari DATE,
  masa_bekerja_sampai DATE,
  
  -- Technical skills classification
  tipe_perusahaan_a BOOLEAN DEFAULT false, -- 第1号企業単独型技能実習
  tipe_perusahaan_b BOOLEAN DEFAULT false, -- 第2号企業単独型技能実習
  tipe_perusahaan_c BOOLEAN DEFAULT false, -- 第3号企業単独型技能実習
  tipe_lembaga_d BOOLEAN DEFAULT false,    -- 第1号団体管理型技能実習
  tipe_lembaga_e BOOLEAN DEFAULT false,    -- 第2号団体管理型技能実習
  tipe_lembaga_f BOOLEAN DEFAULT false,    -- 第3号団体管理型技能実習
  
  sertifikat_eligibilitas BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.cv_riwayat_hidup ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_pendidikan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_pengalaman_kerja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_keterampilan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_pengalaman_jepang ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Allow authenticated users to view cv_riwayat_hidup" 
ON public.cv_riwayat_hidup FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to insert cv_riwayat_hidup" 
ON public.cv_riwayat_hidup FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update cv_riwayat_hidup" 
ON public.cv_riwayat_hidup FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated users to delete cv_riwayat_hidup" 
ON public.cv_riwayat_hidup FOR DELETE USING (true);

-- Policies for cv_pendidikan
CREATE POLICY "Allow authenticated users to view cv_pendidikan" 
ON public.cv_pendidikan FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to insert cv_pendidikan" 
ON public.cv_pendidikan FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update cv_pendidikan" 
ON public.cv_pendidikan FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated users to delete cv_pendidikan" 
ON public.cv_pendidikan FOR DELETE USING (true);

-- Policies for cv_pengalaman_kerja
CREATE POLICY "Allow authenticated users to view cv_pengalaman_kerja" 
ON public.cv_pengalaman_kerja FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to insert cv_pengalaman_kerja" 
ON public.cv_pengalaman_kerja FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update cv_pengalaman_kerja" 
ON public.cv_pengalaman_kerja FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated users to delete cv_pengalaman_kerja" 
ON public.cv_pengalaman_kerja FOR DELETE USING (true);

-- Policies for cv_keterampilan
CREATE POLICY "Allow authenticated users to view cv_keterampilan" 
ON public.cv_keterampilan FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to insert cv_keterampilan" 
ON public.cv_keterampilan FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update cv_keterampilan" 
ON public.cv_keterampilan FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated users to delete cv_keterampilan" 
ON public.cv_keterampilan FOR DELETE USING (true);

-- Policies for cv_pengalaman_jepang
CREATE POLICY "Allow authenticated users to view cv_pengalaman_jepang" 
ON public.cv_pengalaman_jepang FOR SELECT USING (true);

CREATE POLICY "Allow authenticated users to insert cv_pengalaman_jepang" 
ON public.cv_pengalaman_jepang FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update cv_pengalaman_jepang" 
ON public.cv_pengalaman_jepang FOR UPDATE USING (true);

CREATE POLICY "Allow authenticated users to delete cv_pengalaman_jepang" 
ON public.cv_pengalaman_jepang FOR DELETE USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_cv_riwayat_hidup_updated_at
BEFORE UPDATE ON public.cv_riwayat_hidup
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_cv_pendidikan_updated_at
BEFORE UPDATE ON public.cv_pendidikan
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_cv_pengalaman_kerja_updated_at
BEFORE UPDATE ON public.cv_pengalaman_kerja
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_cv_keterampilan_updated_at
BEFORE UPDATE ON public.cv_keterampilan
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_cv_pengalaman_jepang_updated_at
BEFORE UPDATE ON public.cv_pengalaman_jepang
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();