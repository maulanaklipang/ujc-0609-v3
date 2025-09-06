import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang } from '@/types/siswaMagang';

interface EnhancedFetchOptions {
  offset?: number;
  limit?: number;
  search?: string;
  statusFilter?: string;
  programFilter?: string;
  kumiaiFilter?: string;
  mode?: 'lightweight' | 'complete' | 'hybrid';
}

interface EnhancedFetchResult {
  data: SiswaMagang[];
  count: number;
  hasMore: boolean;
  dataQuality: {
    complete: number;
    incomplete: number;
    missing: string[];
  };
}

// Comprehensive SELECT with all relations and fallback handling
const COMPLETE_SELECT = `
  *,
  siswa:siswa!siswa_magang_siswa_id_fkey (
    id, nama, nik, email, telepon, status, foto_url,
    tanggal_lahir, tempat_lahir, jenis_kelamin, alamat
  ),
  kumiai:kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode, status),
  perusahaan:perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode, alamat),
  program:program!siswa_magang_program_id_fkey (id, nama, kode, status),
  jenis_kerja:jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode, kategori),
  posisi_kerja:posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode, gaji_harian),
  lpk_mitra:lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode),
  provinsi:demografi_provinces!siswa_magang_demografi_province_id_fkey (id, nama, kode),
  kabupaten:demografi_regencies!siswa_magang_demografi_regency_id_fkey (id, nama, kode)
`;

// Hybrid SELECT - essential relations with fallbacks
const HYBRID_SELECT = `
  id, siswa_id, kumiai_id, perusahaan_id, program_id, jenis_kerja_id, 
  posisi_kerja_id, lpk_mitra_id, demografi_province_id, demografi_regency_id,
  lokasi, tanggal_mulai_kerja, tanggal_pulang_kerja, status_magang, gaji,
  avatar_url, created_at, updated_at,
  siswa:siswa!siswa_magang_siswa_id_fkey (id, nama, nik, status),
  kumiai:kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
  perusahaan:perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
  program:program!siswa_magang_program_id_fkey (id, nama, kode),
  jenis_kerja:jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
  posisi_kerja:posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode)
`;

// Lightweight SELECT - core data only
const LIGHTWEIGHT_SELECT = `
  id, siswa_id, kumiai_id, perusahaan_id, program_id, jenis_kerja_id, 
  posisi_kerja_id, lpk_mitra_id, demografi_province_id, demografi_regency_id,
  lokasi, tanggal_mulai_kerja, tanggal_pulang_kerja, status_magang, gaji,
  avatar_url, created_at, updated_at
`;

export const siswaMagangEnhancedService = {
  // Enhanced data fetching with proper fallbacks and data quality analysis
  async fetchEnhanced(options: EnhancedFetchOptions = {}): Promise<EnhancedFetchResult> {
    console.log('SiswaMagangEnhancedService: Fetching enhanced data...', options);
    
    const { 
      offset = 0, 
      limit = 20, 
      search, 
      statusFilter, 
      programFilter, 
      kumiaiFilter,
      mode = 'hybrid'
    } = options;
    
    try {
      // Select appropriate query based on mode
      let selectClause = HYBRID_SELECT;
      switch (mode) {
        case 'complete':
          selectClause = COMPLETE_SELECT;
          break;
        case 'lightweight':
          selectClause = LIGHTWEIGHT_SELECT;
          break;
        default:
          selectClause = HYBRID_SELECT;
      }

      let query = supabase
        .from('siswa_magang')
        .select(selectClause, { count: 'exact' });

      // Apply filters with proper NULL handling
      if (statusFilter) {
        query = query.eq('status_magang', statusFilter);
      }
      if (programFilter) {
        query = query.eq('program_id', programFilter);
      }
      if (kumiaiFilter) {
        query = query.eq('kumiai_id', kumiaiFilter);
      }

      // Enhanced search with NULL-safe operations
      if (search) {
        if (mode === 'lightweight') {
          query = query.or(`lokasi.ilike.%${search}%, status_magang.ilike.%${search}%`);
        } else {
          query = query.or(`
            siswa.nama.ilike.%${search}%, 
            siswa.nik.ilike.%${search}%,
            lokasi.ilike.%${search}%, 
            status_magang.ilike.%${search}%,
            kumiai.nama.ilike.%${search}%,
            perusahaan.nama.ilike.%${search}%,
            program.nama.ilike.%${search}%
          `);
        }
      }

      // Apply pagination and ordering
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('SiswaMagangEnhancedService: Enhanced fetch error:', error);
        throw new Error(`Failed to fetch enhanced data: ${error.message}`);
      }
      
      console.log('SiswaMagangEnhancedService: Enhanced data fetched -', data?.length || 0, 'of', count, 'total');
      
      // Process data with comprehensive fallbacks and data quality analysis
      const processedData = data?.map(item => this.processItemWithFallbacks(item, mode)) || [];
      const dataQuality = this.analyzeDataQuality(processedData);
      
      return {
        data: processedData as SiswaMagang[],
        count: count || 0,
        hasMore: count ? offset + limit < count : false,
        dataQuality
      };
      
    } catch (error) {
      console.error('SiswaMagangEnhancedService: Enhanced fetch failed:', error);
      throw error;
    }
  },

  // Process individual items with comprehensive fallbacks
  processItemWithFallbacks(item: any, mode: string): SiswaMagang {
    const processedItem = {
      ...item,
      // Siswa fallbacks
      siswa: item.siswa ? {
        ...item.siswa,
        nama: item.siswa.nama || 'Nama Tidak Tersedia',
        nik: item.siswa.nik || '-',
        email: item.siswa.email || '',
        telepon: item.siswa.telepon || '',
        status: item.siswa.status || 'Unknown'
      } : {
        id: item.siswa_id || '',
        nama: 'Data Siswa Tidak Ditemukan',
        nik: '-',
        email: '',
        telepon: '',
        status: 'Unknown'
      },
      
      // Kumiai fallbacks
      kumiai: item.kumiai ? {
        ...item.kumiai,
        nama: item.kumiai.nama || 'Kumiai Tidak Tersedia',
        kode: item.kumiai.kode || '-'
      } : {
        id: item.kumiai_id || '',
        nama: item.kumiai_id ? 'Data Kumiai Tidak Ditemukan' : 'Kumiai Belum Dipilih',
        kode: '-'
      },
      
      // Perusahaan fallbacks
      perusahaan: item.perusahaan ? {
        ...item.perusahaan,
        nama: item.perusahaan.nama || 'Perusahaan Tidak Tersedia',
        kode: item.perusahaan.kode || '-'
      } : {
        id: item.perusahaan_id || '',
        nama: item.perusahaan_id ? 'Data Perusahaan Tidak Ditemukan' : 'Perusahaan Belum Dipilih',
        kode: '-'
      },
      
      // Program fallbacks
      program: item.program ? {
        ...item.program,
        nama: item.program.nama || 'Program Tidak Tersedia',
        kode: item.program.kode || '-'
      } : {
        id: item.program_id || '',
        nama: item.program_id ? 'Data Program Tidak Ditemukan' : 'Program Belum Dipilih',
        kode: '-'
      },
      
      // Jenis Kerja fallbacks
      jenis_kerja: item.jenis_kerja ? {
        ...item.jenis_kerja,
        nama: item.jenis_kerja.nama || 'Jenis Kerja Tidak Tersedia',
        kode: item.jenis_kerja.kode || '-'
      } : {
        id: item.jenis_kerja_id || '',
        nama: item.jenis_kerja_id ? 'Data Jenis Kerja Tidak Ditemukan' : 'Jenis Kerja Belum Dipilih',
        kode: '-'
      },
      
      // Posisi Kerja fallbacks
      posisi_kerja: item.posisi_kerja ? {
        ...item.posisi_kerja,
        posisi: item.posisi_kerja.posisi || 'Posisi Tidak Tersedia',
        kode: item.posisi_kerja.kode || '-'
      } : {
        id: item.posisi_kerja_id || '',
        posisi: item.posisi_kerja_id ? 'Data Posisi Tidak Ditemukan' : 'Posisi Belum Dipilih',
        kode: '-'
      },
      
      // LPK Mitra fallbacks (optional)
      lpk_mitra: item.lpk_mitra ? {
        ...item.lpk_mitra,
        nama_lpk: item.lpk_mitra.nama_lpk || 'LPK Tidak Tersedia',
        kode: item.lpk_mitra.kode || '-'
      } : item.lpk_mitra_id ? {
        id: item.lpk_mitra_id,
        nama_lpk: 'Data LPK Tidak Ditemukan',
        kode: '-'
      } : null,
      
      // Location fallbacks (optional)
      provinsi: item.provinsi || (item.demografi_province_id ? {
        id: item.demografi_province_id,
        nama: 'Provinsi Tidak Ditemukan',
        kode: '-'
      } : null),
      
      kabupaten: item.kabupaten || (item.demografi_regency_id ? {
        id: item.demografi_regency_id,
        nama: 'Kabupaten Tidak Ditemukan',
        kode: '-'
      } : null)
    };

    return processedItem as SiswaMagang;
  },

  // Analyze data quality to provide insights
  analyzeDataQuality(data: SiswaMagang[]): {
    complete: number;
    incomplete: number;
    missing: string[];
  } {
    const analysis = {
      complete: 0,
      incomplete: 0,
      missing: [] as string[]
    };

    const missingFields = new Set<string>();

    data.forEach(item => {
      let isComplete = true;
      
      // Check critical fields
      if (!item.siswa?.nama || item.siswa.nama.includes('Tidak')) {
        isComplete = false;
        missingFields.add('siswa_data');
      }
      
      if (!item.program?.nama || item.program.nama.includes('Tidak') || item.program.nama.includes('Belum')) {
        isComplete = false;
        missingFields.add('program_data');
      }
      
      if (!item.kumiai?.nama || item.kumiai.nama.includes('Tidak') || item.kumiai.nama.includes('Belum')) {
        isComplete = false;
        missingFields.add('kumiai_data');
      }
      
      if (!item.perusahaan?.nama || item.perusahaan.nama.includes('Tidak') || item.perusahaan.nama.includes('Belum')) {
        isComplete = false;
        missingFields.add('perusahaan_data');
      }
      
      if (!item.jenis_kerja?.nama || item.jenis_kerja.nama.includes('Tidak') || item.jenis_kerja.nama.includes('Belum')) {
        isComplete = false;
        missingFields.add('jenis_kerja_data');
      }
      
      if (!item.posisi_kerja?.posisi || item.posisi_kerja.posisi.includes('Tidak') || item.posisi_kerja.posisi.includes('Belum')) {
        isComplete = false;
        missingFields.add('posisi_kerja_data');
      }

      if (isComplete) {
        analysis.complete++;
      } else {
        analysis.incomplete++;
      }
    });

    analysis.missing = Array.from(missingFields);
    
    console.log('Data Quality Analysis:', analysis);
    return analysis;
  },

  // Get enhanced statistics with data quality metrics
  async fetchEnhancedStats(): Promise<{
    total: number;
    aktif: number;
    selesai: number;
    cuti: number;
    dipulangkan: number;
    dataQuality: {
      complete: number;
      incomplete: number;
      completionRate: number;
    };
  }> {
    console.log('SiswaMagangEnhancedService: Fetching enhanced statistics...');
    
    try {
      // Fetch all records with basic relations for quality analysis
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          status_magang, siswa_id, program_id, kumiai_id, perusahaan_id,
          siswa:siswa!siswa_magang_siswa_id_fkey (id, nama),
          program:program!siswa_magang_program_id_fkey (id, nama),
          kumiai:kumiai!siswa_magang_kumiai_id_fkey (id, nama),
          perusahaan:perusahaan!siswa_magang_perusahaan_id_fkey (id, nama)
        `);
      
      if (error) {
        console.error('SiswaMagangEnhancedService: Enhanced stats fetch error:', error);
        throw error;
      }
      
      // Calculate status statistics
      const statusStats = data?.reduce((acc, item) => {
        acc.total++;
        switch (item.status_magang?.toLowerCase()) {
          case 'aktif':
            acc.aktif++;
            break;
          case 'selesai':
            acc.selesai++;
            break;
          case 'cuti':
            acc.cuti++;
            break;
          case 'dipulangkan':
            acc.dipulangkan++;
            break;
        }
        return acc;
      }, {
        total: 0,
        aktif: 0,
        selesai: 0,
        cuti: 0,
        dipulangkan: 0
      }) || {
        total: 0,
        aktif: 0,
        selesai: 0,
        cuti: 0,
        dipulangkan: 0
      };

      // Calculate data quality
      const qualityStats = data?.reduce((acc, item) => {
        const hasRequiredData = !!(
          item.siswa?.nama &&
          item.program?.nama &&
          item.kumiai?.nama &&
          item.perusahaan?.nama
        );

        if (hasRequiredData) {
          acc.complete++;
        } else {
          acc.incomplete++;
        }
        return acc;
      }, {
        complete: 0,
        incomplete: 0
      }) || {
        complete: 0,
        incomplete: 0
      };

      const completionRate = statusStats.total > 0 
        ? Math.round((qualityStats.complete / statusStats.total) * 100) 
        : 0;
      
      const enhancedStats = {
        ...statusStats,
        dataQuality: {
          ...qualityStats,
          completionRate
        }
      };
      
      console.log('SiswaMagangEnhancedService: Enhanced statistics fetched:', enhancedStats);
      return enhancedStats;
      
    } catch (error) {
      console.error('SiswaMagangEnhancedService: Enhanced stats fetch failed:', error);
      throw error;
    }
  },

  // Batch fix missing data relationships
  async fixMissingDataBatch(ids: string[]): Promise<{
    fixed: number;
    failed: number;
    errors: any[];
  }> {
    console.log('SiswaMagangEnhancedService: Fixing missing data for', ids.length, 'records');
    
    const results = {
      fixed: 0,
      failed: 0,
      errors: [] as any[]
    };

    // This would implement batch data fixing logic
    // For now, we'll return the structure for future implementation
    
    return results;
  }
};