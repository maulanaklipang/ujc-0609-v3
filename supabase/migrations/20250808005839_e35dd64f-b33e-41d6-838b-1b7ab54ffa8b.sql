
-- 1) Enum types (idempotent)
DO $$ BEGIN
  CREATE TYPE public.document_instance_status AS ENUM ('draft','in_review','approved','rejected','completed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.document_workflow_status AS ENUM ('pending','in_progress','completed','skipped');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2) Tables
CREATE TABLE IF NOT EXISTS public.document_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  template_content text,
  template_type text NOT NULL DEFAULT 'html',
  variables jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  order_index integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.workflow_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  order_index integer NOT NULL,
  is_required boolean NOT NULL DEFAULT true,
  template_id uuid NULL REFERENCES public.document_templates(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.document_instances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_magang_id uuid NOT NULL REFERENCES public.siswa_magang(id) ON DELETE CASCADE,
  template_id uuid NULL REFERENCES public.document_templates(id) ON DELETE SET NULL,
  status public.document_instance_status NOT NULL DEFAULT 'draft',
  generated_content text,
  file_url text,
  notes text,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.document_workflows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siswa_magang_id uuid NOT NULL REFERENCES public.siswa_magang(id) ON DELETE CASCADE,
  step_id uuid NOT NULL REFERENCES public.workflow_steps(id) ON DELETE CASCADE,
  status public.document_workflow_status NOT NULL DEFAULT 'pending',
  document_instance_id uuid NULL REFERENCES public.document_instances(id) ON DELETE SET NULL,
  started_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_document_workflow UNIQUE (siswa_magang_id, step_id)
);

-- 3) Triggers for updated_at
CREATE TRIGGER set_timestamp_document_templates
BEFORE UPDATE ON public.document_templates
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_timestamp_workflow_steps
BEFORE UPDATE ON public.workflow_steps
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_timestamp_document_instances
BEFORE UPDATE ON public.document_instances
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_timestamp_document_workflows
BEFORE UPDATE ON public.document_workflows
FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 4) RLS
ALTER TABLE public.document_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_workflows ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to view document_templates" 
  ON public.document_templates FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to insert document_templates" 
  ON public.document_templates FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to update document_templates" 
  ON public.document_templates FOR UPDATE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to delete document_templates" 
  ON public.document_templates FOR DELETE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to view workflow_steps" 
  ON public.workflow_steps FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to insert workflow_steps" 
  ON public.workflow_steps FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to update workflow_steps" 
  ON public.workflow_steps FOR UPDATE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to delete workflow_steps" 
  ON public.workflow_steps FOR DELETE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to view document_instances" 
  ON public.document_instances FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to insert document_instances" 
  ON public.document_instances FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to update document_instances" 
  ON public.document_instances FOR UPDATE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to delete document_instances" 
  ON public.document_instances FOR DELETE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to view document_workflows" 
  ON public.document_workflows FOR SELECT USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to insert document_workflows" 
  ON public.document_workflows FOR INSERT WITH CHECK (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to update document_workflows" 
  ON public.document_workflows FOR UPDATE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Allow authenticated users to delete document_workflows" 
  ON public.document_workflows FOR DELETE USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 5) Realtime
ALTER TABLE public.document_instances REPLICA IDENTITY FULL;
ALTER TABLE public.document_workflows REPLICA IDENTITY FULL;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.document_instances;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.document_workflows;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 6) Indexes
CREATE INDEX IF NOT EXISTS idx_document_workflows_siswa_step ON public.document_workflows(siswa_magang_id, step_id);
CREATE INDEX IF NOT EXISTS idx_document_workflows_status ON public.document_workflows(status);
CREATE INDEX IF NOT EXISTS idx_document_instances_siswa ON public.document_instances(siswa_magang_id);

-- 7) Views
CREATE OR REPLACE VIEW public.workflow_document_progress AS
SELECT 
  s.id AS siswa_magang_id,
  COALESCE((SELECT count(*) FROM public.workflow_steps ws WHERE ws.is_active = true), 0) AS total_steps,
  COALESCE(count(dw.id) FILTER (WHERE dw.status = 'completed'), 0) AS completed_steps,
  CASE 
    WHEN COALESCE((SELECT count(*) FROM public.workflow_steps ws WHERE ws.is_active = true), 0) = 0 THEN 0
    ELSE ROUND(
      (COALESCE(count(dw.id) FILTER (WHERE dw.status = 'completed'), 0)::numeric
      / NULLIF((SELECT count(*) FROM public.workflow_steps ws WHERE ws.is_active = true), 0)) * 100.0
    , 2)
  END AS progress_percentage,
  MAX(dw.updated_at) AS last_updated
FROM public.siswa_magang s
LEFT JOIN public.workflow_steps ws ON ws.is_active = true
LEFT JOIN public.document_workflows dw 
  ON dw.siswa_magang_id = s.id
  AND dw.step_id = ws.id
GROUP BY s.id;

CREATE OR REPLACE VIEW public.workflow_document_status_details AS
SELECT 
  s.id AS siswa_magang_id,
  ws.id AS step_id,
  ws.order_index,
  ws.title,
  ws.is_required,
  COALESCE(dw.status, 'pending'::public.document_workflow_status) AS status,
  dw.document_instance_id,
  di.file_url,
  di.status AS document_instance_status,
  di.approved_at,
  dw.completed_at,
  GREATEST(COALESCE(dw.updated_at, 'epoch'), COALESCE(di.updated_at, 'epoch')) AS updated_at
FROM public.siswa_magang s
CROSS JOIN LATERAL (
  SELECT * FROM public.workflow_steps WHERE is_active = true
) ws
LEFT JOIN public.document_workflows dw
  ON dw.siswa_magang_id = s.id AND dw.step_id = ws.id
LEFT JOIN public.document_instances di
  ON di.id = dw.document_instance_id
ORDER BY s.id, ws.order_index;

-- 8) Seed default workflow steps (only if empty)
INSERT INTO public.workflow_steps (title, description, order_index, is_required, is_active)
SELECT t.title, t.description, t.order_index, t.is_required, true
FROM (VALUES
('Riwayat Hidup Peserta Magang', NULL, 1, true),
('Surat Pernyataan Pemagang Kepada Perusahaan Penerima', NULL, 2, true),
('Brosur Sending Organization dan Company Profile', NULL, 3, true),
('Persetujuan Penanganan Informasi Pribadi', NULL, 4, true),
('Surat Pernyataan Peserta Magang', NULL, 5, true),
('Pernyataan Biaya Persiapan Pemagangan', NULL, 6, true),
('Surat Rekomendasi', NULL, 7, true),
('Hakenjou dari Perusahaan Asal', NULL, 8, true),
('Akte Kelahiran', NULL, 9, true),
('Kartu Keluarga', NULL, 10, true),
('Laporan Akhir Pelatihan', NULL, 11, true),
('Jadwal Pembelajaran Sebelum Masuk Jepang', NULL, 12, true),
('Jadwal Rencana Masuk Jepang', NULL, 13, true),
('Surat Perjanjian Mediasi Praktek Keterampilan', NULL, 14, true),
('Surat Janji', NULL, 15, true)
) AS t(title, description, order_index, is_required)
WHERE NOT EXISTS (SELECT 1 FROM public.workflow_steps);

-- 9) RPC: Initialize workflow rows for a siswa
CREATE OR REPLACE FUNCTION public.initialize_workflow_for_siswa(_siswa_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.document_workflows (siswa_magang_id, step_id, status, started_at)
  SELECT _siswa_id, ws.id, 'pending', now()
  FROM public.workflow_steps ws
  WHERE ws.is_active = true
    AND NOT EXISTS (
      SELECT 1 FROM public.document_workflows dw 
      WHERE dw.siswa_magang_id = _siswa_id AND dw.step_id = ws.id
    );
END;
$$;
