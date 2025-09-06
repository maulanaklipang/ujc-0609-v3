-- Add sample template pages for Surat Pernyataan Pemagang
INSERT INTO document_template_pages (template_id, page_number, image_url, width_px, height_px)
VALUES 
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'https://via.placeholder.com/794x1123/f0f0f0/333?text=Surat+Pernyataan+Pemagang+Template', 794, 1123);

-- Add sample template fields for Surat Pernyataan Pemagang
INSERT INTO document_template_fields (template_id, page_number, field_key, label, data_path, x, y, width, height, font_size, type)
VALUES 
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'nama_peserta', 'Nama Peserta Magang', 'siswa.nama', 200, 250, 300, 25, 12, 'text'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'nik_peserta', 'NIK Peserta', 'siswa.nik', 200, 300, 300, 25, 12, 'text'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tempat_lahir', 'Tempat Lahir', 'siswa.tempat_lahir', 200, 350, 300, 25, 12, 'text'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_lahir', 'Tanggal Lahir', 'siswa.tanggal_lahir', 200, 400, 300, 25, 12, 'date'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'alamat_peserta', 'Alamat Peserta', 'siswa.alamat', 200, 450, 300, 60, 12, 'textarea'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'nama_perusahaan', 'Nama Perusahaan Penerima', 'perusahaan.nama', 200, 550, 300, 25, 12, 'text'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'program_magang', 'Program Magang', 'program.nama', 200, 600, 300, 25, 12, 'text'),
  ('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_pernyataan', 'Tanggal Pernyataan', '', 200, 800, 300, 25, 12, 'date');

-- Add sample template pages for Persetujuan Penanganan Informasi Pribadi  
INSERT INTO document_template_pages (template_id, page_number, image_url, width_px, height_px)
VALUES 
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'https://via.placeholder.com/794x1123/f0f0f0/333?text=Persetujuan+Penanganan+Informasi+Pribadi+Template', 794, 1123);

-- Add sample template fields for Persetujuan Penanganan Informasi Pribadi
INSERT INTO document_template_fields (template_id, page_number, field_key, label, data_path, x, y, width, height, font_size, type)
VALUES 
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'nama_peserta', 'Nama Peserta', 'siswa.nama', 200, 200, 300, 25, 12, 'text'),
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'nik_peserta', 'NIK Peserta', 'siswa.nik', 200, 250, 300, 25, 12, 'text'),
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'email_peserta', 'Email Peserta', 'siswa.email', 200, 300, 300, 25, 12, 'text'),
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'telepon_peserta', 'No. Telepon', 'siswa.telepon', 200, 350, 300, 25, 12, 'text'),
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'alamat_peserta', 'Alamat Lengkap', 'siswa.alamat', 200, 400, 300, 60, 12, 'textarea'),
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'persetujuan_data', 'Persetujuan Penggunaan Data', '', 200, 500, 400, 25, 12, 'text'),
  ('e7d92b86-70b5-43b1-91c8-295d9f7f23a6', 1, 'tanggal_persetujuan', 'Tanggal Persetujuan', '', 200, 700, 300, 25, 12, 'date');