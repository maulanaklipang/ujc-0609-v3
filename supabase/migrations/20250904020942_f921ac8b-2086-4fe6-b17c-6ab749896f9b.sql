-- Ensure lpk_mitra table is properly configured for realtime
ALTER TABLE public.lpk_mitra REPLICA IDENTITY FULL;

-- Add the lpk_mitra table to the realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.lpk_mitra;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_status ON public.lpk_mitra(status);
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_created_at ON public.lpk_mitra(created_at);
CREATE INDEX IF NOT EXISTS idx_lpk_mitra_kode ON public.lpk_mitra(kode);

-- Add trigger for automatic updated_at timestamp
CREATE TRIGGER update_lpk_mitra_updated_at
    BEFORE UPDATE ON public.lpk_mitra
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();