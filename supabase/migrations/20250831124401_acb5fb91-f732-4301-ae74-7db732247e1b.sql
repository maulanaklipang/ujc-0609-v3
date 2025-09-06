-- Phase 1: Add Foreign Key Constraints for siswa_magang table
-- This will enable proper PostgREST joins and fix data display issues

-- Add foreign key constraint for siswa_id
ALTER TABLE public.siswa_magang 
ADD CONSTRAINT fk_siswa_magang_siswa_id 
FOREIGN KEY (siswa_id) REFERENCES public.siswa(id) ON DELETE SET NULL;

-- Add foreign key constraint for kumiai_id  
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_kumiai_id
FOREIGN KEY (kumiai_id) REFERENCES public.kumiai(id) ON DELETE SET NULL;

-- Add foreign key constraint for perusahaan_id
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_perusahaan_id  
FOREIGN KEY (perusahaan_id) REFERENCES public.perusahaan(id) ON DELETE SET NULL;

-- Add foreign key constraint for program_id
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_program_id
FOREIGN KEY (program_id) REFERENCES public.program(id) ON DELETE SET NULL;

-- Add foreign key constraint for jenis_kerja_id
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_jenis_kerja_id
FOREIGN KEY (jenis_kerja_id) REFERENCES public.jenis_kerja(id) ON DELETE SET NULL;

-- Add foreign key constraint for posisi_kerja_id
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_posisi_kerja_id
FOREIGN KEY (posisi_kerja_id) REFERENCES public.posisi_kerja(id) ON DELETE SET NULL;

-- Add foreign key constraint for lpk_mitra_id
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_lpk_mitra_id
FOREIGN KEY (lpk_mitra_id) REFERENCES public.lpk_mitra(id) ON DELETE SET NULL;

-- Add foreign key constraint for demografi_province_id
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_province_id
FOREIGN KEY (demografi_province_id) REFERENCES public.demografi_provinces(id) ON DELETE SET NULL;

-- Add foreign key constraint for demografi_regency_id  
ALTER TABLE public.siswa_magang
ADD CONSTRAINT fk_siswa_magang_regency_id
FOREIGN KEY (demografi_regency_id) REFERENCES public.demografi_regencies(id) ON DELETE SET NULL;

-- Enable realtime for siswa_magang table for better sync
ALTER TABLE public.siswa_magang REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_magang;