-- Create cv_keterampilan table if it doesn't exist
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

-- Enable RLS if not already enabled
ALTER TABLE public.cv_keterampilan ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cv_keterampilan' AND policyname = 'Allow authenticated users to view cv_keterampilan') THEN
    CREATE POLICY "Allow authenticated users to view cv_keterampilan" ON public.cv_keterampilan FOR SELECT USING (true);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cv_keterampilan' AND policyname = 'Allow authenticated users to insert cv_keterampilan') THEN
    CREATE POLICY "Allow authenticated users to insert cv_keterampilan" ON public.cv_keterampilan FOR INSERT WITH CHECK (true);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cv_keterampilan' AND policyname = 'Allow authenticated users to update cv_keterampilan') THEN
    CREATE POLICY "Allow authenticated users to update cv_keterampilan" ON public.cv_keterampilan FOR UPDATE USING (true);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'cv_keterampilan' AND policyname = 'Allow authenticated users to delete cv_keterampilan') THEN
    CREATE POLICY "Allow authenticated users to delete cv_keterampilan" ON public.cv_keterampilan FOR DELETE USING (true);
  END IF;
END $$;

-- Add updated_at trigger if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_cv_keterampilan_updated_at') THEN
    CREATE TRIGGER update_cv_keterampilan_updated_at
      BEFORE UPDATE ON public.cv_keterampilan
      FOR EACH ROW
      EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;