import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang } from '@/types/siswaMagang';

interface FetchOptions {
  offset?: number;
  limit?: number;
  search?: string;
  statusFilter?: string;
  programFilter?: string;
  kumiaiFilter?: string;
}

interface FetchResult {
  data: SiswaMagang[];
  count: number;
  hasMore: boolean;
}

// Core data queries without related table joins for performance
const CORE_SELECT = `
  id, siswa_id, kumiai_id, perusahaan_id, program_id, jenis_kerja_id, 
  posisi_kerja_id, lpk_mitra_id, demografi_province_id, demografi_regency_id,
  lokasi, tanggal_mulai_kerja, tanggal_pulang_kerja, gaji, status_magang,
  avatar_url, created_at, updated_at
`;

// Full select with all joins for detailed views
const FULL_SELECT = `
  *,
  siswa!siswa_magang_siswa_id_fkey (
    id, nama, nik, email, telepon, status, foto_url
  ),
  kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
  perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
  program!siswa_magang_program_id_fkey (id, nama, kode),
  jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
  posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
  lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode)
`;

export const siswaMagangDataService = {
  // Fast core data fetch for list views
  async fetchCore(options: FetchOptions = {}): Promise<FetchResult> {
    console.log('SiswaMagangDataService: Fetching core data...', options);
    
    const { offset = 0, limit = 50, search, statusFilter, programFilter, kumiaiFilter } = options;
    
    try {
      let query = supabase
        .from('siswa_magang')
        .select(CORE_SELECT, { count: 'exact' });

      // Apply filters
      if (statusFilter) {
        query = query.eq('status_magang', statusFilter);
      }

      if (programFilter) {
        query = query.eq('program_id', programFilter);
      }

      if (kumiaiFilter) {
        query = query.eq('kumiai_id', kumiaiFilter);
      }

      // Search filter - only on core fields for performance
      if (search) {
        query = query.or(`lokasi.ilike.%${search}%, status_magang.ilike.%${search}%`);
      }

      // Apply pagination and ordering
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('SiswaMagangDataService: Core fetch error:', error);
        throw new Error(`Failed to fetch core data: ${error.message}`);
      }
      
      console.log('SiswaMagangDataService: Core data fetched -', data?.length || 0, 'of', count, 'total');
      
      return {
        data: data || [],
        count: count || 0,
        hasMore: count ? offset + limit < count : false
      };
      
    } catch (error) {
      console.error('SiswaMagangDataService: Core fetch failed:', error);
      throw error;
    }
  },

  // Full data fetch with all relations for detailed views
  async fetchFull(options: FetchOptions = {}): Promise<FetchResult> {
    console.log('SiswaMagangDataService: Fetching full data...', options);
    
    const { offset = 0, limit = 50, search, statusFilter, programFilter, kumiaiFilter } = options;
    
    try {
      let query = supabase
        .from('siswa_magang')
        .select(FULL_SELECT, { count: 'exact' });

      // Apply filters
      if (statusFilter) {
        query = query.eq('status_magang', statusFilter);
      }

      if (programFilter) {
        query = query.eq('program_id', programFilter);
      }

      if (kumiaiFilter) {
        query = query.eq('kumiai_id', kumiaiFilter);
      }

      // Enhanced search across related tables
      if (search) {
        query = query.or(`
          siswa.nama.ilike.%${search}%, 
          lokasi.ilike.%${search}%, 
          siswa.nik.ilike.%${search}%,
          status_magang.ilike.%${search}%
        `);
      }

      // Apply pagination and ordering
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('SiswaMagangDataService: Full fetch error:', error);
        throw new Error(`Failed to fetch full data: ${error.message}`);
      }
      
      console.log('SiswaMagangDataService: Full data fetched -', data?.length || 0, 'of', count, 'total');
      
      // Process data to ensure consistent structure
      const processedData = data?.map(item => ({
        ...item,
        siswa: item.siswa || { 
          id: item.siswa_id || '', 
          nama: 'Data Siswa Tidak Tersedia', 
          nik: '-', 
          email: '', 
          telepon: '', 
          status: 'Unknown' 
        },
        kumiai: item.kumiai || { id: '', nama: '-', kode: '-' },
        perusahaan: item.perusahaan || { id: '', nama: '-', kode: '-' },
        program: item.program || { id: '', nama: '-', kode: '-' },
        jenis_kerja: item.jenis_kerja || { id: '', nama: '-', kode: '-' },
        posisi_kerja: item.posisi_kerja || { id: '', posisi: '-', kode: '-' },
        lpk_mitra: item.lpk_mitra || { id: '', nama_lpk: '-', kode: '-' },
      })) || [];
      
      return {
        data: processedData as SiswaMagang[],
        count: count || 0,
        hasMore: count ? offset + limit < count : false
      };
      
    } catch (error) {
      console.error('SiswaMagangDataService: Full fetch failed:', error);
      throw error;
    }
  },

  // Single record fetch with full relations
  async fetchById(id: string): Promise<SiswaMagang | null> {
    console.log('SiswaMagangDataService: Fetching by ID:', id);
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          *,
          siswa!siswa_magang_siswa_id_fkey (
            id, nama, nik, email, telepon, status,
            tanggal_lahir, tempat_lahir, jenis_kelamin, foto_siswa, alamat,
            tinggi_badan, berat_badan, ukuran_sepatu, golongan_darah,
            status_pernikahan, agama, hobi, visi, target_gaji,
            pengalaman_jepang, skill_bahasa_jepang, foto_url,
            nama_sekolah, tahun_masuk_sekolah, tahun_lulus_sekolah, jurusan, umur,
            mata_kanan, mata_kiri, ukuran_kepala, ukuran_pinggang,
            merokok_sekarang, merokok_jepang, minum_sake, penggunaan_tangan,
            buta_warna, warna_buta, bakat_khusus, kelebihan, kekurangan,
            pengalaman, minat, tujuan_jepang, target_menabung,
            tanggal_masuk_lpk, lama_belajar, catatan, is_available,
            demografi_province_id, demografi_regency_id
          ),
          kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
          perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
          program!siswa_magang_program_id_fkey (id, nama, kode),
          jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
          posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
          lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode),
          provinsi:demografi_provinces!siswa_magang_demografi_province_id_fkey (id, nama, kode),
          kabupaten:demografi_regencies!siswa_magang_demografi_regency_id_fkey (id, nama, kode)
        `)
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log('SiswaMagangDataService: No record found with ID:', id);
          return null;
        }
        console.error('SiswaMagangDataService: Fetch by ID error:', error);
        throw new Error(`Failed to fetch by ID: ${error.message}`);
      }
      
      console.log('SiswaMagangDataService: Record fetched by ID successfully');
      return {
        ...data,
        siswa: data.siswa || { id: null, nama: 'Data Siswa Tidak Ditemukan', nik: '-', email: '', telepon: '' }
      } as unknown as SiswaMagang;
      
    } catch (error) {
      console.error('SiswaMagangDataService: Fetch by ID failed:', error);
      throw error;
    }
  },

  // Batch fetch related data separately for performance
  async fetchRelatedData(siswaMagangIds: string[]): Promise<{
    siswa: any[];
    kumiai: any[];
    perusahaan: any[];
    program: any[];
    jenis_kerja: any[];
    posisi_kerja: any[];
    lpk_mitra: any[];
  }> {
    console.log('SiswaMagangDataService: Fetching related data for', siswaMagangIds.length, 'records');
    
    try {
      // This could be implemented to fetch related data in batches
      // For now, return empty structure
      return {
        siswa: [],
        kumiai: [],
        perusahaan: [],
        program: [],
        jenis_kerja: [],
        posisi_kerja: [],
        lpk_mitra: [],
      };
    } catch (error) {
      console.error('SiswaMagangDataService: Fetch related data failed:', error);
      throw error;
    }
  }
};