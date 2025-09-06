-- Create RPC to update document instance status and sync workflow
CREATE OR REPLACE FUNCTION public.update_document_instance_status_and_workflow(
  _document_instance_id uuid,
  _status text,
  _notes text DEFAULT NULL,
  _approved_by text DEFAULT NULL
)
RETURNS TABLE (
  document_instance_id uuid,
  siswa_magang_id uuid,
  workflow_step_id uuid,
  instance_status text,
  workflow_status text,
  approved_at timestamptz,
  completed_at timestamptz
) AS $$
DECLARE
  v_siswa uuid;
  v_step uuid;
  v_now timestamptz := now();
  v_instance_status document_instance_status;
  v_workflow_status document_workflow_status;
  v_approved_at timestamptz;
  v_completed_at timestamptz;
BEGIN
  -- Normalize and validate status
  v_instance_status := _status::document_instance_status;

  -- Fetch linking info
  SELECT di.siswa_magang_id, dw.step_id
    INTO v_siswa, v_step
  FROM public.document_instances di
  LEFT JOIN public.document_workflows dw ON dw.document_instance_id = di.id
  WHERE di.id = _document_instance_id;

  IF v_siswa IS NULL THEN
    RAISE EXCEPTION 'Document instance not found';
  END IF;

  -- Determine workflow status transitions
  IF v_instance_status IN ('approved', 'completed') THEN
    v_workflow_status := 'completed';
    v_approved_at := v_now;
    v_completed_at := v_now;
  ELSIF v_instance_status IN ('in_review', 'draft', 'rejected') THEN
    v_workflow_status := 'in_progress';
    v_approved_at := NULL;
    v_completed_at := NULL;
  ELSE
    -- Fallback to in_progress for unknown transitions
    v_workflow_status := 'in_progress';
  END IF;

  -- Update document instance
  UPDATE public.document_instances
  SET status = v_instance_status,
      notes = COALESCE(_notes, notes),
      approved_by = CASE WHEN v_instance_status IN ('approved','completed') THEN _approved_by ELSE NULL END,
      approved_at = v_approved_at,
      updated_at = v_now
  WHERE id = _document_instance_id;

  -- Update linked workflow row if present; otherwise leave as is
  UPDATE public.document_workflows
  SET status = v_workflow_status,
      completed_at = v_completed_at,
      updated_at = v_now
  WHERE document_instance_id = _document_instance_id
     OR (siswa_magang_id = v_siswa AND step_id = v_step);

  RETURN QUERY
  SELECT 
    _document_instance_id,
    v_siswa,
    v_step,
    v_instance_status::text,
    v_workflow_status::text,
    v_approved_at,
    v_completed_at;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'update_document_instance_status_and_workflow error: %', SQLERRM;
  RAISE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
