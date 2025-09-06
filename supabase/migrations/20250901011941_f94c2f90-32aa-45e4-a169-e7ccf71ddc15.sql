-- Fix RLS Policies for siswa table
-- Remove conflicting policies first
DROP POLICY IF EXISTS "Allow authenticated users to delete siswa" ON public.siswa;
DROP POLICY IF EXISTS "Allow authenticated users to insert siswa" ON public.siswa;
DROP POLICY IF EXISTS "Allow authenticated users to update siswa" ON public.siswa;
DROP POLICY IF EXISTS "Allow authenticated users to view siswa" ON public.siswa;

-- Create standardized RLS policies for siswa
CREATE POLICY "Authenticated users can view siswa" 
ON public.siswa FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert siswa" 
ON public.siswa FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update siswa" 
ON public.siswa FOR UPDATE 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can delete siswa" 
ON public.siswa FOR DELETE 
TO authenticated 
USING (true);

-- Fix RLS Policies for siswa_magang table 
-- Keep admin and moderator specific policies but ensure consistency
DROP POLICY IF EXISTS "Allow authenticated users to delete siswa_magang" ON public.siswa_magang;
DROP POLICY IF EXISTS "Allow authenticated users to insert siswa_magang" ON public.siswa_magang;
DROP POLICY IF EXISTS "Allow authenticated users to update siswa_magang" ON public.siswa_magang;
DROP POLICY IF EXISTS "Allow authenticated users to view siswa_magang" ON public.siswa_magang;

-- Recreate with better naming and consistency
CREATE POLICY "Authenticated users can view siswa_magang" 
ON public.siswa_magang FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can insert siswa_magang" 
ON public.siswa_magang FOR INSERT 
TO authenticated 
WITH CHECK (true);

CREATE POLICY "Authenticated users can update siswa_magang" 
ON public.siswa_magang FOR UPDATE 
TO authenticated 
USING (true);

CREATE POLICY "Authenticated users can delete siswa_magang" 
ON public.siswa_magang FOR DELETE 
TO authenticated 
USING (true);

-- Add proper foreign key constraint if missing
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'siswa_magang_siswa_id_fkey' 
        AND table_name = 'siswa_magang'
    ) THEN
        ALTER TABLE public.siswa_magang 
        ADD CONSTRAINT siswa_magang_siswa_id_fkey 
        FOREIGN KEY (siswa_id) REFERENCES public.siswa(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Enable realtime for both tables
ALTER TABLE public.siswa REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_magang REPLICA IDENTITY FULL;

-- Add tables to realtime publication
DO $$
BEGIN
    -- Add siswa table to realtime
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'siswa'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa;
    END IF;
    
    -- Add siswa_magang table to realtime  
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'siswa_magang'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_magang;
    END IF;
END $$;