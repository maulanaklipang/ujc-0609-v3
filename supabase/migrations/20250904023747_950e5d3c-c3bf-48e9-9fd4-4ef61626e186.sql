DO $$
BEGIN
  -- SELECT
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'lpk_mitra' 
      AND policyname = 'Authenticated can view lpk_mitra'
  ) THEN
    CREATE POLICY "Authenticated can view lpk_mitra"
      ON public.lpk_mitra
      FOR SELECT
      USING (auth.role() = 'authenticated');
  END IF;

  -- INSERT
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'lpk_mitra' 
      AND policyname = 'Authenticated can insert lpk_mitra'
  ) THEN
    CREATE POLICY "Authenticated can insert lpk_mitra"
      ON public.lpk_mitra
      FOR INSERT
      WITH CHECK (auth.role() = 'authenticated');
  END IF;

  -- UPDATE
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'lpk_mitra' 
      AND policyname = 'Authenticated can update lpk_mitra'
  ) THEN
    CREATE POLICY "Authenticated can update lpk_mitra"
      ON public.lpk_mitra
      FOR UPDATE
      USING (auth.role() = 'authenticated');
  END IF;

  -- DELETE
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'lpk_mitra' 
      AND policyname = 'Authenticated can delete lpk_mitra'
  ) THEN
    CREATE POLICY "Authenticated can delete lpk_mitra"
      ON public.lpk_mitra
      FOR DELETE
      USING (auth.role() = 'authenticated');
  END IF;
END $$;