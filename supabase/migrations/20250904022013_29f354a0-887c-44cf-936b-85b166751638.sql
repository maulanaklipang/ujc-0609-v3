-- Ensure lpk_mitra table is properly configured for realtime
ALTER TABLE public.lpk_mitra REPLICA IDENTITY FULL;

-- Add the lpk_mitra table to the realtime publication (safe to run multiple times)
DO $$
BEGIN
    -- Add table to realtime publication if not already added
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'lpk_mitra'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.lpk_mitra;
    END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_status ON public.lpk_mitra(status);
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_created_at ON public.lpk_mitra(created_at);
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_kode ON public.lpk_mitra(kode);