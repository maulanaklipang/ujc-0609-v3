-- Enable RLS and add SELECT policies for siswa and program if missing
DO $$
BEGIN
  -- Ensure siswa table policies
  IF to_regclass('public.siswa') IS NOT NULL THEN
    -- Enable RLS (idempotent)
    EXECUTE 'ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY';

    -- SELECT policy for authenticated users
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' AND tablename = 'siswa' 
        AND policyname = 'Authenticated can view siswa'
    ) THEN
      CREATE POLICY "Authenticated can view siswa"
        ON public.siswa
        FOR SELECT
        USING (auth.role() = 'authenticated');
    END IF;
  END IF;

  -- Ensure program table policies
  IF to_regclass('public.program') IS NOT NULL THEN
    -- Enable RLS (idempotent)
    EXECUTE 'ALTER TABLE public.program ENABLE ROW LEVEL SECURITY';

    -- SELECT policy for authenticated users
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE schemaname = 'public' AND tablename = 'program' 
        AND policyname = 'Authenticated can view program'
    ) THEN
      CREATE POLICY "Authenticated can view program"
        ON public.program
        FOR SELECT
        USING (auth.role() = 'authenticated');
    END IF;
  END IF;
END $$;