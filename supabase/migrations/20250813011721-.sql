-- Create surat_pernyataan_pemagang table
CREATE TABLE public.surat_pernyataan_pemagang (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_magang_id UUID NOT NULL,
  nama_romawi TEXT,
  nama_kanji TEXT,
  jenis_kelamin TEXT,
  tanggal_lahir DATE,
  kewarganegaraan TEXT DEFAULT 'インドネシア',
  bahasa_ibu TEXT DEFAULT 'Bahasa Indonesia',
  alamat_sekarang TEXT,
  tahun INTEGER DEFAULT EXTRACT(YEAR FROM NOW()),
  bulan INTEGER DEFAULT EXTRACT(MONTH FROM NOW()),
  hari INTEGER DEFAULT EXTRACT(DAY FROM NOW()),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create persetujuan_informasi_pribadi table  
CREATE TABLE public.persetujuan_informasi_pribadi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_magang_id UUID NOT NULL,
  nama_romawi TEXT,
  nama_kanji TEXT,
  jenis_kelamin TEXT,
  tanggal_lahir DATE,
  kewarganegaraan TEXT DEFAULT 'インドネシア',
  bahasa_ibu TEXT DEFAULT 'Bahasa Indonesia',
  alamat_sekarang TEXT,
  tahun INTEGER DEFAULT EXTRACT(YEAR FROM NOW()),
  bulan INTEGER DEFAULT EXTRACT(MONTH FROM NOW()),
  hari INTEGER DEFAULT EXTRACT(DAY FROM NOW()),
  persetujuan_penggunaan_data BOOLEAN DEFAULT FALSE,
  persetujuan_penyimpanan_data BOOLEAN DEFAULT FALSE,
  persetujuan_transfer_data BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on both tables
ALTER TABLE public.surat_pernyataan_pemagang ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.persetujuan_informasi_pribadi ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for surat_pernyataan_pemagang
CREATE POLICY "Allow authenticated users to view surat_pernyataan_pemagang" 
ON public.surat_pernyataan_pemagang 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to insert surat_pernyataan_pemagang" 
ON public.surat_pernyataan_pemagang 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update surat_pernyataan_pemagang" 
ON public.surat_pernyataan_pemagang 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow authenticated users to delete surat_pernyataan_pemagang" 
ON public.surat_pernyataan_pemagang 
FOR DELETE 
USING (true);

-- Create RLS policies for persetujuan_informasi_pribadi
CREATE POLICY "Allow authenticated users to view persetujuan_informasi_pribadi" 
ON public.persetujuan_informasi_pribadi 
FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to insert persetujuan_informasi_pribadi" 
ON public.persetujuan_informasi_pribadi 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update persetujuan_informasi_pribadi" 
ON public.persetujuan_informasi_pribadi 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow authenticated users to delete persetujuan_informasi_pribadi" 
ON public.persetujuan_informasi_pribadi 
FOR DELETE 
USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_surat_pernyataan_pemagang_updated_at
BEFORE UPDATE ON public.surat_pernyataan_pemagang
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_persetujuan_informasi_pribadi_updated_at
BEFORE UPDATE ON public.persetujuan_informasi_pribadi
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();