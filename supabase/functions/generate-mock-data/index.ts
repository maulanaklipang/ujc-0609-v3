
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Japanese mock data templates
const JAPANESE_PREFECTURES = [
  '東京都', '大阪府', '神奈川県', '愛知県', '埼玉県', '千葉県', '兵庫県', '北海道', 
  '福岡県', '静岡県', '茨城県', '広島県', '京都府', '宮城県', '新潟県'
];

const KUMIAI_NAMES = [
  '農業協同組合', '漁業協同組合', '生活協同組合', '労働者協同組合', '事業協同組合',
  '信用協同組合', '森林組合', '建設業協同組合', '運輸協同組合', '商工協同組合'
];

const COMPANY_TYPES = [
  '製造業', '建設業', '農業', '漁業', '食品加工業', '自動車部品製造',
  'プラスチック製造', '金属加工業', 'テキスタイル', '木材加工業'
];

const PROGRAM_NAMES = [
  '日本語基礎研修', '技能実習プログラム', '製造業技能訓練', '農業実習コース',
  '建設技能研修', '介護技能研修', '機械操作訓練', '品質管理研修'
];

const JOB_TYPES = [
  { nama: '製造オペレーター', kategori: '製造業', tingkat: 'Menengah', gaji_min: 850, gaji_max: 1200 },
  { nama: '農業作業員', kategori: '農業', tingkat: 'Rendah', gaji_min: 800, gaji_max: 1100 },
  { nama: '建設作業員', kategori: '建設業', tingkat: 'Menengah', gaji_min: 900, gaji_max: 1400 },
  { nama: '機械オペレーター', kategori: '製造業', tingkat: 'Menengah', gaji_min: 950, gaji_max: 1500 },
  { nama: '品質検査員', kategori: '製造業', tingkat: 'Tinggi', gaji_min: 1000, gaji_max: 1600 },
  { nama: '溶接工', kategori: '製造業', tingkat: 'Tinggi', gaji_min: 1100, gaji_max: 1700 },
  { nama: '食品加工員', kategori: '食品加工業', tingkat: 'Rendah', gaji_min: 820, gaji_max: 1150 },
  { nama: '漁業作業員', kategori: '漁業', tingkat: 'Menengah', gaji_min: 900, gaji_max: 1300 }
];

const JAPANESE_NAMES = [
  '田中', '佐藤', '鈴木', '高橋', '渡辺', '伊藤', '山本', '中村', '小林', '加藤',
  '吉田', '山田', '佐々木', '山口', '松本', '井上', '木村', '林', '清水', '山崎'
];

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateUniqueKode(prefix: string, existingKodes: Set<string>): string {
  let attempts = 0;
  while (attempts < 1000) {
    const suffix = Math.floor(Math.random() * 99999) + 1;
    const kode = `${prefix}${String(suffix).padStart(5, '0')}`;
    if (!existingKodes.has(kode)) {
      existingKodes.add(kode);
      return kode;
    }
    attempts++;
  }
  // Fallback with timestamp
  const timestamp = Date.now().toString().slice(-5);
  const kode = `${prefix}${timestamp}`;
  existingKodes.add(kode);
  return kode;
}

function generatePhoneNumber(): string {
  const prefixes = ['080', '090', '070'];
  const prefix = getRandomElement(prefixes);
  const number = Math.floor(Math.random() * 90000000) + 10000000;
  return `${prefix}-${String(number).slice(0, 4)}-${String(number).slice(4)}`;
}

function generateEmail(name: string): string {
  const domains = ['example.co.jp', 'test.jp', 'sample.com'];
  return `${name.toLowerCase()}@${getRandomElement(domains)}`;
}

async function getExistingKodes(supabase: any, table: string): Promise<Set<string>> {
  console.log(`Fetching existing codes from ${table}...`);
  const { data, error } = await supabase.from(table).select('kode');
  
  if (error) {
    console.error(`Error fetching codes from ${table}:`, error);
    return new Set();
  }
  
  return new Set(data?.map((item: any) => item.kode) || []);
}

async function safeInsert(supabase: any, table: string, data: any[], batchSize: number = 50) {
  console.log(`Inserting ${data.length} records into ${table} in batches of ${batchSize}...`);
  
  let insertedCount = 0;
  const errors: any[] = [];
  
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    
    try {
      const { data: result, error } = await supabase.from(table).insert(batch);
      
      if (error) {
        console.error(`Batch insert error for ${table}:`, error);
        errors.push({ batch: i / batchSize + 1, error });
        
        // Try individual inserts for failed batch
        for (const item of batch) {
          try {
            const { error: singleError } = await supabase.from(table).insert([item]);
            if (!singleError) {
              insertedCount++;
            } else {
              console.error(`Individual insert failed for ${table}:`, singleError, item);
            }
          } catch (individualError) {
            console.error(`Individual insert exception for ${table}:`, individualError);
          }
        }
      } else {
        insertedCount += batch.length;
      }
    } catch (batchError) {
      console.error(`Batch insert exception for ${table}:`, batchError);
      errors.push({ batch: i / batchSize + 1, error: batchError });
    }
  }
  
  console.log(`Successfully inserted ${insertedCount}/${data.length} records into ${table}`);
  return { insertedCount, errors };
}

async function updateKumiaiCounts(supabase: any) {
  console.log('Updating kumiai company counts...');
  
  try {
    const { data: kumiaiList, error: kumiaiError } = await supabase
      .from('kumiai')
      .select('id');
    
    if (kumiaiError) {
      console.error('Error fetching kumiai list:', kumiaiError);
      return;
    }
    
    if (!kumiaiList || kumiaiList.length === 0) {
      console.log('No kumiai found to update');
      return;
    }
    
    let updated = 0;
    for (const kumiai of kumiaiList) {
      try {
        const { count, error: countError } = await supabase
          .from('perusahaan')
          .select('*', { count: 'exact', head: true })
          .eq('kumiai_id', kumiai.id);
        
        if (countError) {
          console.error(`Error counting companies for kumiai ${kumiai.id}:`, countError);
          continue;
        }
        
        const { error: updateError } = await supabase
          .from('kumiai')
          .update({ jumlah_perusahaan: count || 0 })
          .eq('id', kumiai.id);
        
        if (updateError) {
          console.error(`Error updating company count for kumiai ${kumiai.id}:`, updateError);
        } else {
          updated++;
        }
      } catch (error) {
        console.error(`Exception updating kumiai ${kumiai.id}:`, error);
      }
    }
    
    console.log(`Updated company counts for ${updated}/${kumiaiList.length} kumiai`);
  } catch (error) {
    console.error('Error in updateKumiaiCounts:', error);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { entities, clearExisting } = await req.json();
    console.log('Generating mock data for:', entities);

    const generatedCounts: Record<string, number> = {};
    const generationErrors: Record<string, any[]> = {};

    // Clear existing data if requested
    if (clearExisting) {
      console.log('Clearing existing data...');
      
      try {
        // Delete in reverse dependency order to avoid foreign key issues
        await supabase.from('posisi_kerja').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('jenis_kerja').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('program').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('perusahaan').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('kumiai').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        console.log('Existing data cleared successfully');
      } catch (clearError) {
        console.error('Error clearing data:', clearError);
        // Continue with generation even if clearing fails
      }
    }

    // Get existing codes for collision avoidance
    const existingKumiaiKodes = await getExistingKodes(supabase, 'kumiai');
    const existingPerusahaanKodes = await getExistingKodes(supabase, 'perusahaan');
    const existingProgramKodes = await getExistingKodes(supabase, 'program');
    const existingJenisKerjaKodes = await getExistingKodes(supabase, 'jenis_kerja');
    const existingPosisiKerjaKodes = await getExistingKodes(supabase, 'posisi_kerja');

    // Generate Kumiai
    if (entities.kumiai && entities.kumiai > 0) {
      console.log(`Generating ${entities.kumiai} Kumiai...`);
      const kumiaiData = [];
      
      for (let i = 0; i < entities.kumiai; i++) {
        const baseName = getRandomElement(KUMIAI_NAMES);
        const prefecture = getRandomElement(JAPANESE_PREFECTURES);
        const picName = getRandomElement(JAPANESE_NAMES);
        
        kumiaiData.push({
          kode: generateUniqueKode('KUM', existingKumiaiKodes),
          nama: `${prefecture}${baseName}`,
          alamat: `${prefecture}${Math.floor(Math.random() * 99) + 1}-${Math.floor(Math.random() * 999) + 1}`,
          telepon: generatePhoneNumber(),
          email: generateEmail(`kumiai${i + 1}`),
          pic_nama: `${picName} ${getRandomElement(['太郎', '次郎', '三郎', '四郎'])}`,
          pic_telepon: generatePhoneNumber(),
          jumlah_perusahaan: 0,
          tanggal_kerjasama: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          status: Math.random() > 0.1 ? 'Aktif' : 'Tidak Aktif'
        });
      }
      
      const { insertedCount, errors } = await safeInsert(supabase, 'kumiai', kumiaiData);
      generatedCounts.kumiai = insertedCount;
      if (errors.length > 0) generationErrors.kumiai = errors;
    }

    // Generate Perusahaan (linked to Kumiai)
    if (entities.perusahaan && entities.perusahaan > 0) {
      console.log(`Generating ${entities.perusahaan} Perusahaan...`);
      
      // Get existing Kumiai
      const { data: kumiaiList } = await supabase.from('kumiai').select('id');
      
      const perusahaanData = [];
      for (let i = 0; i < entities.perusahaan; i++) {
        const companyType = getRandomElement(COMPANY_TYPES);
        const prefecture = getRandomElement(JAPANESE_PREFECTURES);
        
        perusahaanData.push({
          kode: generateUniqueKode('PRS', existingPerusahaanKodes),
          nama: `${prefecture}${companyType}株式会社`,
          alamat: `${prefecture}${Math.floor(Math.random() * 99) + 1}-${Math.floor(Math.random() * 999) + 1}`,
          telepon: generatePhoneNumber(),
          email: generateEmail(`company${i + 1}`),
          bidang_usaha: companyType,
          kapasitas: Math.floor(Math.random() * 100) + 20,
          kumiai_id: kumiaiList && kumiaiList.length > 0 ? getRandomElement(kumiaiList).id : null,
          tanggal_kerjasama: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          status: Math.random() > 0.1 ? 'Aktif' : 'Tidak Aktif'
        });
      }
      
      const { insertedCount, errors } = await safeInsert(supabase, 'perusahaan', perusahaanData);
      generatedCounts.perusahaan = insertedCount;
      if (errors.length > 0) generationErrors.perusahaan = errors;
    }

    // Generate Program
    if (entities.program && entities.program > 0) {
      console.log(`Generating ${entities.program} Program...`);
      
      const programData = [];
      for (let i = 0; i < entities.program; i++) {
        const programName = getRandomElement(PROGRAM_NAMES);
        const durasi = [3, 6, 12, 24][Math.floor(Math.random() * 4)];
        
        programData.push({
          kode: generateUniqueKode('PRG', existingProgramKodes),
          nama: programName,
          deskripsi: `${programName}の詳細説明`,
          durasi: durasi,
          satuan_durasi: 'bulan',
          biaya: Math.floor(Math.random() * 5000000) + 2000000,
          kuota: Math.floor(Math.random() * 50) + 10,
          peserta_terdaftar: Math.floor(Math.random() * 20),
          tanggal_mulai: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          tanggal_selesai: new Date(2024 + Math.floor(durasi / 12), (Math.floor(Math.random() * 12) + durasi) % 12, Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          status: Math.random() > 0.2 ? 'Aktif' : 'Selesai'
        });
      }
      
      const { insertedCount, errors } = await safeInsert(supabase, 'program', programData);
      generatedCounts.program = insertedCount;
      if (errors.length > 0) generationErrors.program = errors;
    }

    // Generate Jenis Kerja
    if (entities.jenis_kerja && entities.jenis_kerja > 0) {
      console.log(`Generating ${entities.jenis_kerja} Jenis Kerja...`);
      
      const jenisKerjaData = [];
      for (let i = 0; i < Math.min(entities.jenis_kerja, JOB_TYPES.length); i++) {
        const jobType = JOB_TYPES[i % JOB_TYPES.length];
        
        jenisKerjaData.push({
          kode: generateUniqueKode('JK', existingJenisKerjaKodes),
          nama: jobType.nama,
          deskripsi: `${jobType.nama}の業務内容`,
          kategori: jobType.kategori,
          tingkat_kesulitan: jobType.tingkat,
          gaji_minimal: jobType.gaji_min,
          gaji_maksimal: jobType.gaji_max,
          syarat_pendidikan: ['SMA/SMK', '専門学校', '大学'][Math.floor(Math.random() * 3)],
          total_posisi: Math.floor(Math.random() * 10) + 1
        });
      }
      
      const { insertedCount, errors } = await safeInsert(supabase, 'jenis_kerja', jenisKerjaData);
      generatedCounts.jenis_kerja = insertedCount;
      if (errors.length > 0) generationErrors.jenis_kerja = errors;
    }

    // Generate Posisi Kerja (linked to Perusahaan and Jenis Kerja)
    if (entities.posisi_kerja && entities.posisi_kerja > 0) {
      console.log(`Generating ${entities.posisi_kerja} Posisi Kerja...`);
      
      // Get existing Perusahaan and Jenis Kerja
      const { data: perusahaanList } = await supabase.from('perusahaan').select('id, nama');
      const { data: jenisKerjaList } = await supabase.from('jenis_kerja').select('id, nama, gaji_minimal, gaji_maksimal');
      
      const posisiKerjaData = [];
      for (let i = 0; i < entities.posisi_kerja; i++) {
        const perusahaan = perusahaanList && perusahaanList.length > 0 ? getRandomElement(perusahaanList) : null;
        const jenisKerja = jenisKerjaList && jenisKerjaList.length > 0 ? getRandomElement(jenisKerjaList) : null;
        
        const kuota = Math.floor(Math.random() * 20) + 5;
        const terisi = Math.floor(Math.random() * kuota);
        const gajiMin = jenisKerja?.gaji_minimal || 800;
        const gajiMax = jenisKerja?.gaji_maksimal || 1200;
        const gajiHarian = Math.floor(Math.random() * (gajiMax - gajiMin)) + gajiMin;
        
        posisiKerjaData.push({
          kode: generateUniqueKode('PK', existingPosisiKerjaKodes),
          posisi: jenisKerja?.nama || 'General Worker',
          lokasi: perusahaan?.nama || 'Unknown Location',
          kuota,
          terisi,
          gaji_harian: gajiHarian,
          jam_kerja: '8:00-17:00',
          persyaratan: 'Sehat jasmani dan rohani, dapat bekerja dalam tim',
          perusahaan_id: perusahaan?.id,
          jenis_kerja_id: jenisKerja?.id,
          status: Math.random() > 0.2 ? 'Buka' : 'Tutup',
          tanggal_buka: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0],
          tanggal_tutup: Math.random() > 0.7 ? new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0] : null
        });
      }
      
      const { insertedCount, errors } = await safeInsert(supabase, 'posisi_kerja', posisiKerjaData);
      generatedCounts.posisi_kerja = insertedCount;
      if (errors.length > 0) generationErrors.posisi_kerja = errors;
    }

    // Update kumiai company counts
    if (entities.kumiai && entities.perusahaan) {
      await updateKumiaiCounts(supabase);
    }

    console.log('Mock data generation completed:', generatedCounts);
    if (Object.keys(generationErrors).length > 0) {
      console.log('Generation errors:', generationErrors);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Mock data generated successfully',
        generatedCounts,
        errors: Object.keys(generationErrors).length > 0 ? generationErrors : undefined
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error generating mock data:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
        stack: error.stack
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
