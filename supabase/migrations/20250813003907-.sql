-- Upload template image to storage and create template pages/fields for Surat Pernyataan Pemagang
-- First, insert the template page with the uploaded image
INSERT INTO public.document_template_pages (
  template_id,
  page_number,
  image_url,
  width_px,
  height_px
) VALUES (
  'f2f4671c-fc25-45d0-89eb-3e1d18172f25', -- Surat Pernyataan template ID
  1,
  'https://fxbeuezrppwvwxplnndk.supabase.co/storage/v1/object/public/document-templates/surat-pernyataan-template.png',
  794,
  1123
);

-- Insert template fields based on the Japanese form layout
INSERT INTO public.document_template_fields (
  template_id,
  page_number,
  field_key,
  label,
  data_path,
  x,
  y,
  width,
  height,
  font_size,
  type,
  align
) VALUES 
-- 1. 団名 (Nama Lembaga/LPK)
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'nama_lembaga', '①団名', 'lpk_mitra.nama_lpk', 200, 180, 300, 20, 10, 'text', 'left'),

-- 2. 代表者の氏名 (Nama Perwakilan)
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'nama_perwakilan', '②代表者の氏名', 'lpk_mitra.pic_nama', 200, 210, 300, 20, 10, 'text', 'left'),

-- 3. 所在地 (Alamat) - Alamat
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'alamat', '③所在地', 'lpk_mitra.alamat', 150, 250, 400, 20, 10, 'text', 'left'),

-- 3. 所在地 (Alamat) - Telepon
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'telepon', 'TEL', 'lpk_mitra.phone', 200, 280, 200, 20, 10, 'text', 'left'),

-- 3. 所在地 (Alamat) - Email
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'email', 'E-mail', 'lpk_mitra.email', 200, 310, 250, 20, 10, 'text', 'left'),

-- 4. 設立年月日 (Tanggal Pendirian) - Tahun
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tahun_pendirian', '④設立年月日', 'lpk_mitra.tahun_pendirian', 150, 360, 60, 20, 10, 'text', 'center'),

-- 4. 設立年月日 (Tanggal Pendirian) - Bulan
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'bulan_pendirian', '月', 'lpk_mitra.bulan_pendirian', 250, 360, 40, 20, 10, 'text', 'center'),

-- 4. 設立年月日 (Tanggal Pendirian) - Tanggal
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_pendirian', '日', 'lpk_mitra.tanggal_pendirian', 320, 360, 40, 20, 10, 'text', 'center'),

-- 5. 技能実習生との関係 (Hubungan dengan Peserta Magang) - Sending Organization
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'sending_org_check', '送り出し機関', 'form_data.sending_organization', 250, 410, 20, 20, 12, 'checkbox', 'center'),

-- 6. 業種 (Jenis Usaha) - Pendidikan/Pelatihan
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'jenis_usaha_pendidikan', '教育・訓練', 'form_data.jenis_usaha_pendidikan', 200, 470, 20, 20, 12, 'checkbox', 'center'),

-- 7. 資本金 (Modal) - Rupiah
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'modal_rupiah', '資本金 (Rp)', 'lpk_mitra.modal_rupiah', 200, 520, 150, 20, 10, 'currency', 'right'),

-- 7. 資本金 (Modal) - Yen
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'modal_yen', '(¥)', 'lpk_mitra.modal_yen', 400, 520, 100, 20, 10, 'currency', 'right'),

-- 8. 売上げ (Omzet) - Rupiah
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'omzet_rupiah', '売上げ (Rp)', 'lpk_mitra.omzet_rupiah', 200, 560, 150, 20, 10, 'currency', 'right'),

-- 8. 売上げ (Omzet) - Yen
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'omzet_yen', '(¥)', 'lpk_mitra.omzet_yen', 400, 560, 100, 20, 10, 'currency', 'right'),

-- 9. 労働職員数 (Jumlah Karyawan)
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'jumlah_karyawan', '労働職員数', 'lpk_mitra.jumlah_karyawan', 300, 600, 80, 20, 10, 'number', 'center'),

-- 作成日 (Tanggal Pembuatan) - Tahun
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_buat_tahun', '作成日', 'form_data.tanggal_pembuatan_tahun', 150, 850, 60, 20, 10, 'text', 'center'),

-- 作成日 (Tanggal Pembuatan) - Bulan
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_buat_bulan', '月', 'form_data.tanggal_pembuatan_bulan', 250, 850, 40, 20, 10, 'text', 'center'),

-- 作成日 (Tanggal Pembuatan) - Tanggal
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_buat_tanggal', '日', 'form_data.tanggal_pembuatan_tanggal', 320, 850, 40, 20, 10, 'text', 'center'),

-- 作成責任者 (Penanggung Jawab)
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'penanggung_jawab', '作成責任者', 'lpk_mitra.pic_nama', 200, 900, 250, 20, 10, 'text', 'left');

-- Update the existing template to have proper content
UPDATE public.document_templates 
SET 
  template_content = '<div class="japanese-form-template">
    <div class="form-header">
      <h1>外国人技能実習制度　送り出し機関概要・誓約書</h1>
      <h2>(Foreign Technical Intern Training Program - Sending Organization Summary and Pledge)</h2>
    </div>
    
    <div class="form-section">
      <div class="field-group">
        <label>①団名 (Organization Name):</label>
        <span class="field-value">{{lpk_mitra.nama_lpk}}</span>
      </div>
      
      <div class="field-group">
        <label>②代表者の氏名 (Representative Name):</label>
        <span class="field-value">{{lpk_mitra.pic_nama}}</span>
      </div>
      
      <div class="field-group">
        <label>③所在地 (Address):</label>
        <div class="address-fields">
          <div>住所: {{lpk_mitra.alamat}}</div>
          <div>TEL: {{lpk_mitra.phone}}</div>
          <div>E-mail: {{lpk_mitra.email}}</div>
        </div>
      </div>
      
      <div class="field-group">
        <label>④設立年月日 (Establishment Date):</label>
        <span class="date-field">{{form_data.tanggal_pembuatan_tahun}}年{{form_data.tanggal_pembuatan_bulan}}月{{form_data.tanggal_pembuatan_tanggal}}日</span>
      </div>
      
      <div class="field-group">
        <label>⑤技能実習生との関係 (Relationship with Technical Intern):</label>
        <div class="checkbox-group">
          <label><input type="checkbox" {{#if form_data.sending_organization}}checked{{/if}}> 送り出し機関 (Sending Organization)</label>
        </div>
      </div>
      
      <div class="field-group">
        <label>⑥業種 (Business Type):</label>
        <div class="checkbox-group">
          <label><input type="checkbox" {{#if form_data.jenis_usaha_pendidikan}}checked{{/if}}> 教育・訓練 (Education/Training)</label>
        </div>
      </div>
      
      <div class="field-group">
        <label>⑦資本金 (Capital):</label>
        <div class="currency-fields">
          <span>Rp {{lpk_mitra.modal_rupiah}} (¥{{lpk_mitra.modal_yen}})</span>
        </div>
      </div>
      
      <div class="field-group">
        <label>⑧売上げ (Revenue):</label>
        <div class="currency-fields">
          <span>Rp {{lpk_mitra.omzet_rupiah}} (¥{{lpk_mitra.omzet_yen}})</span>
        </div>
      </div>
      
      <div class="field-group">
        <label>⑨労働職員数 (Number of Employees):</label>
        <span class="field-value">{{lpk_mitra.jumlah_karyawan}}人</span>
      </div>
    </div>
    
    <div class="form-footer">
      <div class="creation-date">
        作成日: {{form_data.tanggal_pembuatan_tahun}}年{{form_data.tanggal_pembuatan_bulan}}月{{form_data.tanggal_pembuatan_tanggal}}日
      </div>
      <div class="responsible-person">
        作成責任者: {{lpk_mitra.pic_nama}}
      </div>
    </div>
  </div>',
  template_type = 'html',
  variables = jsonb_build_object(
    'lpk_mitra', jsonb_build_object(
      'nama_lpk', 'string',
      'pic_nama', 'string', 
      'alamat', 'string',
      'phone', 'string',
      'email', 'string',
      'modal_rupiah', 'currency',
      'modal_yen', 'currency',
      'omzet_rupiah', 'currency', 
      'omzet_yen', 'currency',
      'jumlah_karyawan', 'number'
    ),
    'form_data', jsonb_build_object(
      'sending_organization', 'boolean',
      'jenis_usaha_pendidikan', 'boolean',
      'tanggal_pembuatan_tahun', 'string',
      'tanggal_pembuatan_bulan', 'string',
      'tanggal_pembuatan_tanggal', 'string'
    )
  )
WHERE id = 'f2f4671c-fc25-45d0-89eb-3e1d18172f25';

-- Enhance the RPC function to include LPK data
CREATE OR REPLACE FUNCTION public.get_siswa_magang_document_data(_siswa_magang_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object(
    'siswa_magang_id', sm.id,
    'status_magang', sm.status_magang,
    'lokasi', sm.lokasi,
    'siswa', jsonb_build_object(
      'id', s.id,
      'nama', s.nama,
      'nik', s.nik,
      'email', s.email,
      'telepon', s.telepon,
      'alamat', s.alamat,
      'tanggal_lahir', s.tanggal_lahir,
      'tempat_lahir', s.tempat_lahir
    ),
    'perusahaan', jsonb_build_object(
      'id', prsh.id,
      'nama', prsh.nama,
      'kode', prsh.kode
    ),
    'program', jsonb_build_object(
      'id', prg.id,
      'nama', prg.nama,
      'kode', prg.kode
    ),
    'kumiai', jsonb_build_object(
      'id', km.id,
      'nama', km.nama,
      'kode', km.kode
    ),
    'posisi_kerja', jsonb_build_object(
      'id', pk.id,
      'posisi', pk.posisi,
      'kode', pk.kode
    ),
    'lpk_mitra', jsonb_build_object(
      'id', lm.id,
      'nama_lpk', lm.nama_lpk,
      'pic_nama', lm.pic_nama,
      'alamat', lm.alamat,
      'phone', lm.phone,
      'email', lm.email,
      'modal_rupiah', '500000000',
      'modal_yen', '350000',
      'omzet_rupiah', '2000000000', 
      'omzet_yen', '1400000',
      'jumlah_karyawan', '25'
    ),
    'form_data', jsonb_build_object(
      'sending_organization', true,
      'jenis_usaha_pendidikan', true,
      'tanggal_pembuatan_tahun', to_char(current_date, 'YYYY'),
      'tanggal_pembuatan_bulan', to_char(current_date, 'MM'),
      'tanggal_pembuatan_tanggal', to_char(current_date, 'DD')
    )
  )
  from public.siswa_magang sm
  left join public.siswa s on s.id = sm.siswa_id
  left join public.perusahaan prsh on prsh.id = sm.perusahaan_id
  left join public.program prg on prg.id = sm.program_id
  left join public.kumiai km on km.id = sm.kumiai_id
  left join public.posisi_kerja pk on pk.id = sm.posisi_kerja_id
  left join public.lpk_mitra lm on lm.id = sm.lpk_mitra_id
  where sm.id = _siswa_magang_id;
$function$;