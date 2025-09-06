-- Phase 1: Add missing status columns to tables that need them

-- Add status column to kumiai table
ALTER TABLE public.kumiai 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Tidak Aktif', 'Draft'));

-- Add status column to program table  
ALTER TABLE public.program 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Tidak Aktif', 'Draft', 'Selesai'));

-- Add status column to perusahaan table
ALTER TABLE public.perusahaan 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Tidak Aktif', 'Draft'));

-- Add status column to lpk_mitra table
ALTER TABLE public.lpk_mitra 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Tidak Aktif', 'Draft'));

-- Update existing records to have default status
UPDATE public.kumiai SET status = 'Aktif' WHERE status IS NULL;
UPDATE public.program SET status = 'Aktif' WHERE status IS NULL;
UPDATE public.perusahaan SET status = 'Aktif' WHERE status IS NULL;
UPDATE public.lpk_mitra SET status = 'Aktif' WHERE status IS NULL;

-- Add peserta_terdaftar and kuota columns to program if they don't exist
ALTER TABLE public.program 
ADD COLUMN IF NOT EXISTS peserta_terdaftar integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS kuota integer DEFAULT 0;

-- Create function to update program participant counts
CREATE OR REPLACE FUNCTION public.update_program_participant_count()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  -- Update program participant count when siswa_magang changes
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE public.program 
    SET peserta_terdaftar = (
      SELECT COUNT(*) 
      FROM public.siswa_magang 
      WHERE program_id = NEW.program_id
    )
    WHERE id = NEW.program_id;
    RETURN NEW;
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    UPDATE public.program 
    SET peserta_terdaftar = (
      SELECT COUNT(*) 
      FROM public.siswa_magang 
      WHERE program_id = OLD.program_id
    )
    WHERE id = OLD.program_id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Create trigger to automatically update program participant counts
DROP TRIGGER IF EXISTS trg_update_program_participant_count ON public.siswa_magang;
CREATE TRIGGER trg_update_program_participant_count
  AFTER INSERT OR UPDATE OR DELETE ON public.siswa_magang
  FOR EACH ROW
  EXECUTE FUNCTION public.update_program_participant_count();

-- Update existing program participant counts
UPDATE public.program 
SET peserta_terdaftar = (
  SELECT COUNT(*) 
  FROM public.siswa_magang 
  WHERE program_id = program.id
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_kumiai_status ON public.kumiai(status);
CREATE INDEX IF NOT EXISTS idx_program_status ON public.program(status);
CREATE INDEX IF NOT EXISTS idx_perusahaan_status ON public.perusahaan(status);
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_status ON public.lpk_mitra(status);