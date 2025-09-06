-- 1) Realtime improvements: replica identity + publication
ALTER TABLE public.document_instances REPLICA IDENTITY FULL;
ALTER TABLE public.document_workflows REPLICA IDENTITY FULL;

DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.document_instances;
  EXCEPTION WHEN duplicate_object THEN
    RAISE NOTICE 'document_instances already in publication';
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.document_workflows;
  EXCEPTION WHEN duplicate_object THEN
    RAISE NOTICE 'document_workflows already in publication';
  END;
END$$;

-- 2) Auto update updated_at triggers
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_document_instances_updated_at'
  ) THEN
    CREATE TRIGGER trg_document_instances_updated_at
    BEFORE UPDATE ON public.document_instances
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_document_workflows_updated_at'
  ) THEN
    CREATE TRIGGER trg_document_workflows_updated_at
    BEFORE UPDATE ON public.document_workflows
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();
  END IF;
END$$;

-- 3) Auto-initialize workflows when new siswa_magang is inserted
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_init_workflow_after_siswa_insert'
  ) THEN
    CREATE TRIGGER trg_init_workflow_after_siswa_insert
    AFTER INSERT ON public.siswa_magang
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_initialize_workflow_for_siswa();
  END IF;
END$$;

-- 4) Performance indexes
CREATE INDEX IF NOT EXISTS idx_document_workflows_siswa_step
  ON public.document_workflows (siswa_magang_id, step_id);

CREATE INDEX IF NOT EXISTS idx_document_workflows_instance
  ON public.document_workflows (document_instance_id);

CREATE INDEX IF NOT EXISTS idx_document_workflows_status
  ON public.document_workflows (status);

CREATE INDEX IF NOT EXISTS idx_document_instances_siswa
  ON public.document_instances (siswa_magang_id);

CREATE INDEX IF NOT EXISTS idx_document_instances_status
  ON public.document_instances (status);

CREATE INDEX IF NOT EXISTS idx_document_instances_approved_at
  ON public.document_instances (approved_at);