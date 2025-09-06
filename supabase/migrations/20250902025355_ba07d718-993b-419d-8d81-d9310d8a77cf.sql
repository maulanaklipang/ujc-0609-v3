
DO $$
BEGIN
  -- KUMIAI
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'kumiai'
  ) THEN
    EXECUTE 'ALTER TABLE public.kumiai ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' AND tablename = 'kumiai' AND policyname = 'Authenticated users can view kumiai'
    ) THEN
      EXECUTE $POLICY$
        CREATE POLICY "Authenticated users can view kumiai"
        ON public.kumiai
        FOR SELECT
        USING (auth.role() = 'authenticated');
      $POLICY$;
    END IF;
  END IF;

  -- PERUSAHAAN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'perusahaan'
  ) THEN
    EXECUTE 'ALTER TABLE public.perusahaan ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' AND tablename = 'perusahaan' AND policyname = 'Authenticated users can view perusahaan'
    ) THEN
      EXECUTE $POLICY$
        CREATE POLICY "Authenticated users can view perusahaan"
        ON public.perusahaan
        FOR SELECT
        USING (auth.role() = 'authenticated');
      $POLICY$;
    END IF;
  END IF;

  -- PROGRAM
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'program'
  ) THEN
    EXECUTE 'ALTER TABLE public.program ENABLE ROW LEVEL SECURITY';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' AND tablename = 'program' AND policyname = 'Authenticated users can view program'
    ) THEN
      EXECUTE $POLICY$
        CREATE POLICY "Authenticated users can view program"
        ON public.program
        FOR SELECT
        USING (auth.role() = 'authenticated');
      $POLICY$;
    END IF;
  END IF;
END;
$$;
