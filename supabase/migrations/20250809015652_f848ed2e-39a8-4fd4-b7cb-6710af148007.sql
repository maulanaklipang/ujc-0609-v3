-- Create RPC to delete a document instance and unlink from workflow atomically
create or replace function public.delete_document_instance_and_unlink_workflow(
  _document_instance_id uuid
)
returns table (
  siswa_magang_id uuid,
  step_id uuid,
  file_url text
)
language plpgsql
security definer
as $$
declare
  v_siswa uuid;
  v_step uuid;
  v_file text;
begin
  -- Fetch related data
  select di.siswa_magang_id, dw.step_id, di.file_url
    into v_siswa, v_step, v_file
  from public.document_instances di
  left join public.document_workflows dw on dw.document_instance_id = di.id
  where di.id = _document_instance_id;

  if v_siswa is null then
    raise exception 'Document instance not found';
  end if;

  -- Unlink workflow row(s)
  update public.document_workflows
  set document_instance_id = null,
      status = 'pending'::document_workflow_status,
      completed_at = null,
      updated_at = now()
  where document_instance_id = _document_instance_id;

  -- Delete the instance
  delete from public.document_instances
  where id = _document_instance_id;

  -- Return payload for client-side storage cleanup
  return query select v_siswa, v_step, v_file;
exception when others then
  raise notice 'delete_document_instance_and_unlink_workflow error: %', sqlerrm;
  raise;
end;
$$;