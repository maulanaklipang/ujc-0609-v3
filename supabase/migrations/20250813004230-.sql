-- Delete existing template page first to avoid duplicate key constraint
DELETE FROM public.document_template_pages 
WHERE template_id = 'f2f4671c-fc25-45d0-89eb-3e1d18172f25' AND page_number = 1;

-- Delete existing template fields to start fresh
DELETE FROM public.document_template_fields 
WHERE template_id = 'f2f4671c-fc25-45d0-89eb-3e1d18172f25';

-- Insert the template page with placeholder image URL (will be updated when image is uploaded)
INSERT INTO public.document_template_pages (
  template_id,
  page_number,
  image_url,
  width_px,
  height_px
) VALUES (
  'f2f4671c-fc25-45d0-89eb-3e1d18172f25',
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
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tahun_pendirian', '④設立年月日', 'form_data.tanggal_pembuatan_tahun', 150, 360, 60, 20, 10, 'text', 'center'),

-- 4. 設立年月日 (Tanggal Pendirian) - Bulan
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'bulan_pendirian', '月', 'form_data.tanggal_pembuatan_bulan', 250, 360, 40, 20, 10, 'text', 'center'),

-- 4. 設立年月日 (Tanggal Pendirian) - Tanggal
('f2f4671c-fc25-45d0-89eb-3e1d18172f25', 1, 'tanggal_pendirian', '日', 'form_data.tanggal_pembuatan_tanggal', 320, 360, 40, 20, 10, 'text', 'center'),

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
  template_content = '<div class="japanese-form-template bg-white p-8 max-w-4xl mx-auto">
    <div class="form-header text-center mb-8">
      <h1 class="text-xl font-bold mb-2">外国人技能実習制度　送り出し機関概要・誓約書</h1>
      <h2 class="text-sm text-muted-foreground">(Foreign Technical Intern Training Program - Sending Organization Summary and Pledge)</h2>
    </div>
    
    <div class="form-section space-y-6">
      <div class="grid grid-cols-2 gap-4">
        <div class="field-group">
          <label class="font-medium">①団名 (Organization Name):</label>
          <div class="border-b border-border p-2">{{lpk_mitra.nama_lpk}}</div>
        </div>
        
        <div class="field-group">
          <label class="font-medium">②代表者の氏名 (Representative Name):</label>
          <div class="border-b border-border p-2">{{lpk_mitra.pic_nama}}</div>
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">③所在地 (Address):</label>
        <div class="space-y-2">
          <div class="border-b border-border p-2">住所: {{lpk_mitra.alamat}}</div>
          <div class="grid grid-cols-2 gap-4">
            <div class="border-b border-border p-2">TEL: {{lpk_mitra.phone}}</div>
            <div class="border-b border-border p-2">E-mail: {{lpk_mitra.email}}</div>
          </div>
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">④設立年月日 (Establishment Date):</label>
        <div class="flex items-center gap-2">
          <span class="border-b border-border p-2 min-w-16 text-center">{{form_data.tanggal_pembuatan_tahun}}</span>年
          <span class="border-b border-border p-2 min-w-12 text-center">{{form_data.tanggal_pembuatan_bulan}}</span>月
          <span class="border-b border-border p-2 min-w-12 text-center">{{form_data.tanggal_pembuatan_tanggal}}</span>日
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">⑤技能実習生との関係 (Relationship with Technical Intern):</label>
        <div class="flex items-center gap-2">
          <input type="checkbox" {{#if form_data.sending_organization}}checked{{/if}} class="mr-2">
          <span>送り出し機関 (Sending Organization)</span>
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">⑥業種 (Business Type):</label>
        <div class="flex items-center gap-2">
          <input type="checkbox" {{#if form_data.jenis_usaha_pendidikan}}checked{{/if}} class="mr-2">
          <span>教育・訓練 (Education/Training)</span>
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">⑦資本金 (Capital):</label>
        <div class="flex items-center gap-4">
          <span>Rp <span class="border-b border-border p-2 min-w-32 inline-block text-right">{{lpk_mitra.modal_rupiah}}</span></span>
          <span>(¥<span class="border-b border-border p-2 min-w-24 inline-block text-right">{{lpk_mitra.modal_yen}}</span>)</span>
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">⑧売上げ (Revenue):</label>
        <div class="flex items-center gap-4">
          <span>Rp <span class="border-b border-border p-2 min-w-32 inline-block text-right">{{lpk_mitra.omzet_rupiah}}</span></span>
          <span>(¥<span class="border-b border-border p-2 min-w-24 inline-block text-right">{{lpk_mitra.omzet_yen}}</span>)</span>
        </div>
      </div>
      
      <div class="field-group">
        <label class="font-medium">⑨労働職員数 (Number of Employees):</label>
        <div class="flex items-center gap-2">
          <span class="border-b border-border p-2 min-w-16 text-center">{{lpk_mitra.jumlah_karyawan}}</span>人
        </div>
      </div>
    </div>
    
    <div class="form-footer mt-8 flex justify-between">
      <div class="creation-date">
        作成日: {{form_data.tanggal_pembuatan_tahun}}年{{form_data.tanggal_pembuatan_bulan}}月{{form_data.tanggal_pembuatan_tanggal}}日
      </div>
      <div class="responsible-person">
        作成責任者: <span class="border-b border-border p-2 min-w-48 inline-block">{{lpk_mitra.pic_nama}}</span>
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