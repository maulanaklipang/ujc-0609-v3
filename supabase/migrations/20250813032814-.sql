-- Create missing document templates for workflow steps 6-15
INSERT INTO document_templates (id, title, template_type, order_index, is_active) VALUES
(gen_random_uuid(), 'Pernyataan Biaya Persiapan Pemagangan', 'image', 6, true),
(gen_random_uuid(), 'Surat Rekomendasi', 'image', 7, true),
(gen_random_uuid(), 'Hakenjou dari Perusahaan Asal', 'image', 8, true),
(gen_random_uuid(), 'Akte Kelahiran', 'image', 9, true),
(gen_random_uuid(), 'Kartu Keluarga', 'image', 10, true),
(gen_random_uuid(), 'Laporan Akhir Pelatihan', 'image', 11, true),
(gen_random_uuid(), 'Jadwal Pembelajaran Sebelum Masuk Jepang', 'image', 12, true),
(gen_random_uuid(), 'Jadwal Rencana Masuk Jepang', 'image', 13, true),
(gen_random_uuid(), 'Surat Perjanjian Mediasi Praktek Keterampilan', 'image', 14, true),
(gen_random_uuid(), 'Surat Janji', 'image', 15, true);

-- Update workflow_steps to link with newly created templates
UPDATE workflow_steps ws
SET template_id = dt.id
FROM document_templates dt
WHERE ws.title = dt.title
AND ws.template_id IS NULL;