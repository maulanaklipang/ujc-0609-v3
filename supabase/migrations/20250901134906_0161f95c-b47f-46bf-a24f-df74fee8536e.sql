
DO $$
BEGIN
  -- Allow authenticated users to view jenis_kerja
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'jenis_kerja' 
      AND policyname = 'Authenticated users can view jenis_kerja'
  ) THEN
    CREATE POLICY "Authenticated users can view jenis_kerja"
      ON public.jenis_kerja
      FOR SELECT
      USING (auth.role() = 'authenticated');
  END IF;

  -- Allow authenticated users to view posisi_kerja
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'posisi_kerja' 
      AND policyname = 'Authenticated users can view posisi_kerja'
  ) THEN
    CREATE POLICY "Authenticated users can view posisi_kerja"
      ON public.posisi_kerja
      FOR SELECT
      USING (auth.role() = 'authenticated');
  END IF;
END $$;
