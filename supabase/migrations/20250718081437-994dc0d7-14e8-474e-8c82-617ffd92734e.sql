
-- Create siswa_attachments table to store file attachments for siswa
CREATE TABLE public.siswa_attachments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  siswa_id uuid NOT NULL,
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_type text,
  file_size bigint,
  kategori text NOT NULL DEFAULT 'Dokumen',
  keterangan text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add RLS policies for siswa_attachments
ALTER TABLE public.siswa_attachments ENABLE ROW LEVEL SECURITY;

-- Policy to allow authenticated users to view siswa attachments
CREATE POLICY "Allow authenticated users to view siswa_attachments" 
  ON public.siswa_attachments 
  FOR SELECT 
  USING (true);

-- Policy to allow authenticated users to insert siswa attachments
CREATE POLICY "Allow authenticated users to insert siswa_attachments" 
  ON public.siswa_attachments 
  FOR INSERT 
  WITH CHECK (true);

-- Policy to allow authenticated users to update siswa attachments
CREATE POLICY "Allow authenticated users to update siswa_attachments" 
  ON public.siswa_attachments 
  FOR UPDATE 
  USING (true);

-- Policy to allow authenticated users to delete siswa attachments
CREATE POLICY "Allow authenticated users to delete siswa_attachments" 
  ON public.siswa_attachments 
  FOR DELETE 
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_siswa_attachments_updated_at
  BEFORE UPDATE ON public.siswa_attachments
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Create storage bucket for siswa attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('siswa-attachments', 'siswa-attachments', true);

-- Create storage policies for the bucket
CREATE POLICY "Allow authenticated users to upload attachments" 
  ON storage.objects 
  FOR INSERT 
  WITH CHECK (bucket_id = 'siswa-attachments');

CREATE POLICY "Allow authenticated users to view attachments" 
  ON storage.objects 
  FOR SELECT 
  USING (bucket_id = 'siswa-attachments');

CREATE POLICY "Allow authenticated users to update attachments" 
  ON storage.objects 
  FOR UPDATE 
  USING (bucket_id = 'siswa-attachments');

CREATE POLICY "Allow authenticated users to delete attachments" 
  ON storage.objects 
  FOR DELETE 
  USING (bucket_id = 'siswa-attachments');
