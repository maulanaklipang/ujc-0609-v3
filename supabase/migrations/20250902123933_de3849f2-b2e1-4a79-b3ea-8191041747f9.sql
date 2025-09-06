
-- 1) Ensure full row data for realtime updates
ALTER TABLE public.siswa_magang REPLICA IDENTITY FULL;
ALTER TABLE public.siswa REPLICA IDENTITY FULL;
ALTER TABLE public.job_order_peserta REPLICA IDENTITY FULL;
ALTER TABLE public.program REPLICA IDENTITY FULL;
ALTER TABLE public.jenis_kerja REPLICA IDENTITY FULL;
ALTER TABLE public.posisi_kerja REPLICA IDENTITY FULL;
ALTER TABLE public.kumiai REPLICA IDENTITY FULL;
ALTER TABLE public.perusahaan REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_pendidikan REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_keluarga_indonesia REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_keluarga_jepang REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_kontak_keluarga REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_pengalaman_kerja REPLICA IDENTITY FULL;
ALTER TABLE public.siswa_attachments REPLICA IDENTITY FULL;

-- 2) Add tables to the realtime publication if not already present
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_magang'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_magang';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='job_order_peserta'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.job_order_peserta';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='program'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.program';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='jenis_kerja'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.jenis_kerja';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='posisi_kerja'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.posisi_kerja';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='kumiai'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.kumiai';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='perusahaan'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.perusahaan';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_pendidikan'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_pendidikan';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_keluarga_indonesia'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_keluarga_indonesia';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_keluarga_jepang'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_keluarga_jepang';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_kontak_keluarga'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_kontak_keluarga';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_pengalaman_kerja'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_pengalaman_kerja';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND schemaname='public' AND tablename='siswa_attachments'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.siswa_attachments';
  END IF;
END
$$;

-- 3) Create helpful indexes (no-op if they already exist)
CREATE INDEX IF NOT EXISTS idx_job_order_peserta_job_order_id ON public.job_order_peserta (job_order_id);
CREATE INDEX IF NOT EXISTS idx_job_order_peserta_siswa_id ON public.job_order_peserta (siswa_id);

CREATE INDEX IF NOT EXISTS idx_siswa_pendidikan_siswa_id ON public.siswa_pendidikan (siswa_id);
CREATE INDEX IF NOT EXISTS idx_siswa_keluarga_indonesia_siswa_id ON public.siswa_keluarga_indonesia (siswa_id);
CREATE INDEX IF NOT EXISTS idx_siswa_keluarga_jepang_siswa_id ON public.siswa_keluarga_jepang (siswa_id);
CREATE INDEX IF NOT EXISTS idx_siswa_kontak_keluarga_siswa_id ON public.siswa_kontak_keluarga (siswa_id);
CREATE INDEX IF NOT EXISTS idx_siswa_pengalaman_kerja_siswa_id ON public.siswa_pengalaman_kerja (siswa_id);
CREATE INDEX IF NOT EXISTS idx_siswa_attachments_siswa_id ON public.siswa_attachments (siswa_id);
