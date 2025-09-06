-- First, fix the template mapping. The current templates have wrong IDs
-- Update Surat Pernyataan Pemagang template type to image
UPDATE document_templates 
SET template_type = 'image'
WHERE id = 'f2f4671c-fc25-45d0-89eb-3e1d18172f25';

-- Update the template_id in workflow_steps to use the correct template
UPDATE workflow_steps 
SET template_id = 'f2f4671c-fc25-45d0-89eb-3e1d18172f25'
WHERE title = 'Surat Pernyataan Pemagang Kepada Perusahaan Penerima';

UPDATE workflow_steps 
SET template_id = 'e7d92b86-70b5-43b1-91c8-295d9f7f23a6'
WHERE title = 'Persetujuan Penanganan Informasi Pribadi';