-- Seed HTML template for "Persetujuan Penanganan Informasi Pribadi" and link to workflow step 4
-- Ensures consistent synchronization via existing services

do $$
declare
  v_template_id uuid;
  v_html text := $$
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <title>Persetujuan Penanganan Informasi Pribadi</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    body { font-family: Arial, Helvetica, sans-serif; font-size: 12pt; color: #000; margin: 0; padding: 0; }
    .container { width: 100%; max-width: 800px; margin: 0 auto; padding: 24px; }
    h1 { text-align: center; font-size: 16pt; margin: 0 0 12px; text-transform: uppercase; }
    .subtitle { text-align: center; font-size: 11pt; margin: 0 0 16px; }
    .info-table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    .info-table td { padding: 6px 8px; vertical-align: top; }
    .info-table .label { width: 28%; }
    .info-table .sep { width: 2%; }
    .consent { margin: 12px 0; }
    .consent ol { padding-left: 18px; margin: 0; }
    .consent li { margin: 6px 0; text-align: justify; }
    .small { font-size: 10pt; color: #444; }
    .signature { margin-top: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .signature .box { text-align: center; }
    .signature .line { margin-top: 48px; border-top: 1px solid #000; padding-top: 4px; }
    .align-right { text-align: right; }
  </style>
</head>
<body>
  <main class="container">
    <h1>Persetujuan Penanganan Informasi Pribadi</h1>
    <p class="subtitle">Saya yang bertanda tangan di bawah ini memberikan persetujuan terhadap pengumpulan, penggunaan, dan pengelolaan informasi pribadi sebagaimana dijelaskan berikut.</p>

    <table class="info-table">
      <tr><td class="label">Nama</td><td class="sep">:</td><td>{{siswa.nama}}</td></tr>
      <tr><td class="label">NIK</td><td class="sep">:</td><td>{{siswa.nik}}</td></tr>
      <tr><td class="label">Alamat</td><td class="sep">:</td><td>{{siswa.alamat}}</td></tr>
      <tr><td class="label">Telepon</td><td class="sep">:</td><td>{{siswa.telepon}}</td></tr>
      <tr><td class="label">Perusahaan</td><td class="sep">:</td><td>{{perusahaan.nama}}</td></tr>
      <tr><td class="label">Program</td><td class="sep">:</td><td>{{program.nama}}</td></tr>
      <tr><td class="label">Tanggal</td><td class="sep">:</td><td>{{tanggal}}</td></tr>
    </table>

    <section class="consent">
      <ol>
        <li>Informasi pribadi saya akan digunakan untuk keperluan administrasi program pemagangan dan komunikasi terkait.</li>
        <li>Informasi dapat dibagikan kepada pihak terkait yang berkepentingan dalam proses pemagangan sesuai ketentuan yang berlaku.</li>
        <li>Saya berhak untuk mengakses, memperbarui, dan/atau meminta penghapusan informasi pribadi sesuai peraturan yang berlaku.</li>
        <li>Data akan disimpan dengan aman dan hanya selama diperlukan untuk tujuan tersebut.</li>
      </ol>
    </section>

    <section class="small">
      <p>Dengan ini saya menyatakan bahwa informasi yang saya berikan adalah benar dan saya memahami serta menyetujui ketentuan penanganan informasi pribadi di atas.</p>
    </section>

    <section class="signature">
      <div class="box">
        <div class="align-right small">Tempat, Tanggal</div>
        <div>{{lokasi}}, {{tanggal}}</div>
        <div class="line">{{siswa.nama}}</div>
        <div class="small">Peserta</div>
      </div>
      <div class="box">
        <div class="align-right small">Menyetujui</div>
        <div class="line">{{perusahaan.nama}}</div>
        <div class="small">Perusahaan Penerima</div>
      </div>
    </section>
  </main>
</body>
</html>
$$;
begin
  -- Create or update the template
  select id into v_template_id
  from public.document_templates
  where lower(title) = lower('Persetujuan Penanganan Informasi Pribadi')
  order by created_at asc
  limit 1;

  if v_template_id is null then
    insert into public.document_templates (
      title, description, template_content, template_type, variables, is_active, order_index
    ) values (
      'Persetujuan Penanganan Informasi Pribadi',
      'Form persetujuan penanganan informasi pribadi untuk peserta magang',
      v_html,
      'html',
      jsonb_build_object(
        'siswa.nama','',
        'siswa.nik','',
        'siswa.alamat','',
        'siswa.telepon','',
        'perusahaan.nama','',
        'program.nama','',
        'lokasi','',
        'tanggal',''
      ),
      true,
      4
    ) returning id into v_template_id;
  else
    update public.document_templates
      set description = 'Form persetujuan penanganan informasi pribadi untuk peserta magang',
          template_content = v_html,
          template_type = 'html',
          variables = jsonb_build_object(
            'siswa.nama','',
            'siswa.nik','',
            'siswa.alamat','',
            'siswa.telepon','',
            'perusahaan.nama','',
            'program.nama','',
            'lokasi','',
            'tanggal',''
          ),
          is_active = true,
          order_index = 4,
          updated_at = now()
    where id = v_template_id;
  end if;

  -- Link the template to workflow step 4
  update public.workflow_steps
     set template_id = v_template_id,
         updated_at = now()
   where (order_index = 4 or lower(title) like lower('Persetujuan Penanganan Informasi Pribadi%'))
     and (template_id is distinct from v_template_id);
end $$;