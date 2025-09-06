-- Create or link template and workflow step for "Surat Pernyataan Pemagang Kepada Perusahaan Penerima"
-- Ensures idempotency by checking existence first

-- 1) Ensure document_template exists and capture its id
WITH existing_tpl AS (
  SELECT id FROM public.document_templates 
  WHERE title = 'Surat Pernyataan Pemagang Kepada Perusahaan Penerima'
  LIMIT 1
), inserted_tpl AS (
  INSERT INTO public.document_templates 
    (title, description, template_content, template_type, variables, is_active, order_index)
  SELECT 
    'Surat Pernyataan Pemagang Kepada Perusahaan Penerima',
    'Form pernyataan pemagang kepada perusahaan penerima',
    '<html><!-- Template placeholder for Surat Pernyataan --></html>',
    'html',
    '{
      "applicant_name": "",
      "alamat_pemagang": "",
      "telepon_pemagang": "",
      "trainee_name": "",
      "trainee_nik": "",
      "program": "",
      "perusahaan_penerima": "",
      "tanggal_pernyataan": "",
      "penanggung_jawab_nama": "",
      "penanggung_jawab_jabatan": ""
    }'::jsonb,
    true,
    2
  WHERE NOT EXISTS (SELECT 1 FROM existing_tpl)
  RETURNING id
), chosen_tpl AS (
  SELECT id FROM inserted_tpl
  UNION
  SELECT id FROM existing_tpl
), existing_step AS (
  SELECT id FROM public.workflow_steps 
  WHERE title = 'Surat Pernyataan Pemagang Kepada Perusahaan Penerima'
  LIMIT 1
), inserted_step AS (
  INSERT INTO public.workflow_steps 
    (title, description, order_index, is_required, template_id, is_active)
  SELECT 
    'Surat Pernyataan Pemagang Kepada Perusahaan Penerima',
    'Step 2 dokumen pernyataan',
    2,
    true,
    (SELECT id FROM chosen_tpl),
    true
  WHERE NOT EXISTS (SELECT 1 FROM existing_step)
  RETURNING id
)
UPDATE public.workflow_steps ws
SET 
  template_id = (SELECT id FROM chosen_tpl),
  order_index = 2,
  is_required = true,
  is_active = true,
  updated_at = now()
WHERE ws.title = 'Surat Pernyataan Pemagang Kepada Perusahaan Penerima'
  AND (ws.template_id IS DISTINCT FROM (SELECT id FROM chosen_tpl)
       OR ws.order_index IS DISTINCT FROM 2
       OR ws.is_required IS DISTINCT FROM true
       OR ws.is_active IS DISTINCT FROM true);
