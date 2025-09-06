import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang } from '@/types/siswaMagang';

interface LightweightFetchOptions {
  offset?: number;
  limit?: number;
  search?: string;
  statusFilter?: string;
  programFilter?: string;
  kumiaiFilter?: string;
}

interface LightweightFetchResult {
  data: Partial<SiswaMagang>[];
  count: number;
  hasMore: boolean;
}

// Optimized SELECT for list views - minimal data transfer
const LIGHTWEIGHT_SELECT = `
  id, siswa_id, kumiai_id, perusahaan_id, program_id,
  lokasi, tanggal_mulai_kerja, tanggal_pulang_kerja,
  status_magang, gaji, created_at, updated_at
`;

// Essential relations only for display
const ESSENTIAL_RELATIONS_SELECT = `
  id, siswa_id, kumiai_id, perusahaan_id, program_id,
  lokasi, tanggal_mulai_kerja, tanggal_pulang_kerja,
  status_magang, gaji, created_at, updated_at,
  siswa!siswa_magang_siswa_id_fkey (id, nama, nik),
  kumiai!siswa_magang_kumiai_id_fkey (id, nama),
  perusahaan!siswa_magang_perusahaan_id_fkey (id, nama),
  program!siswa_magang_program_id_fkey (id, nama)
`;

export const siswaMagangLightweightService = {
  // Ultra-fast core data fetch (no JOINs)
  async fetchCore(options: LightweightFetchOptions = {}): Promise<LightweightFetchResult> {
    console.log('SiswaMagangLightweightService: Fetching core data...', options);
    
    const { offset = 0, limit = 20, search, statusFilter, programFilter, kumiaiFilter } = options;
    
    try {
      let query = supabase
        .from('siswa_magang')
        .select(LIGHTWEIGHT_SELECT, { count: 'exact' });

      // Apply filters
      if (statusFilter) query = query.eq('status_magang', statusFilter);
      if (programFilter) query = query.eq('program_id', programFilter);
      if (kumiaiFilter) query = query.eq('kumiai_id', kumiaiFilter);
      if (search) {
        query = query.or(`lokasi.ilike.%${search}%, status_magang.ilike.%${search}%`);
      }

      // Apply pagination and ordering
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('SiswaMagangLightweightService: Core fetch error:', error);
        throw new Error(`Failed to fetch core data: ${error.message}`);
      }
      
      console.log('SiswaMagangLightweightService: Core data fetched -', data?.length || 0, 'of', count, 'total');
      
      return {
        data: data || [],
        count: count || 0,
        hasMore: count ? offset + limit < count : false
      };
      
    } catch (error) {
      console.error('SiswaMagangLightweightService: Core fetch failed:', error);
      throw error;
    }
  },

  // Fast essential data fetch (minimal JOINs)
  async fetchEssential(options: LightweightFetchOptions = {}): Promise<LightweightFetchResult> {
    console.log('SiswaMagangLightweightService: Fetching essential data...', options);
    
    const { offset = 0, limit = 20, search, statusFilter, programFilter, kumiaiFilter } = options;
    
    try {
      let query = supabase
        .from('siswa_magang')
        .select(ESSENTIAL_RELATIONS_SELECT, { count: 'exact' });

      // Apply filters
      if (statusFilter) query = query.eq('status_magang', statusFilter);
      if (programFilter) query = query.eq('program_id', programFilter);
      if (kumiaiFilter) query = query.eq('kumiai_id', kumiaiFilter);
      
      // Enhanced search across essential fields
      if (search) {
        query = query.or(`
          siswa.nama.ilike.%${search}%, 
          lokasi.ilike.%${search}%, 
          status_magang.ilike.%${search}%
        `);
      }

      // Apply pagination and ordering
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('SiswaMagangLightweightService: Essential fetch error:', error);
        throw new Error(`Failed to fetch essential data: ${error.message}`);
      }
      
      console.log('SiswaMagangLightweightService: Essential data fetched -', data?.length || 0, 'of', count, 'total');
      
      // Process data to ensure consistent structure
      const processedData = data?.map(item => ({
        ...item,
        siswa: item.siswa || { id: '', nama: 'Data Tidak Tersedia', nik: '-' },
        kumiai: item.kumiai || { id: '', nama: '-' },
        perusahaan: item.perusahaan || { id: '', nama: '-' },
        program: item.program || { id: '', nama: '-' },
      })) || [];
      
      return {
        data: processedData as Partial<SiswaMagang>[],
        count: count || 0,
        hasMore: count ? offset + limit < count : false
      };
      
    } catch (error) {
      console.error('SiswaMagangLightweightService: Essential fetch failed:', error);
      throw error;
    }
  },

  // Get basic statistics (optimized query)
  async fetchStats(): Promise<{
    total: number;
    aktif: number;
    selesai: number;
    cuti: number;
    dipulangkan: number;
  }> {
    console.log('SiswaMagangLightweightService: Fetching statistics...');
    
    try {
      // Single query to get all stats
      const { data, error } = await supabase
        .from('siswa_magang')
        .select('status_magang');
      
      if (error) {
        console.error('SiswaMagangLightweightService: Stats fetch error:', error);
        throw error;
      }
      
      // Calculate stats on client side (faster than multiple queries)
      const stats = data?.reduce((acc, item) => {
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
      
      console.log('SiswaMagangLightweightService: Statistics fetched:', stats);
      return stats;
      
    } catch (error) {
      console.error('SiswaMagangLightweightService: Stats fetch failed:', error);
      throw error;
    }
  },

  // Batch prefetch for next page (background loading)
  async prefetchNextPage(currentOptions: LightweightFetchOptions, nextOffset: number): Promise<void> {
    console.log('SiswaMagangLightweightService: Prefetching next page at offset:', nextOffset);
    
    try {
      // Prefetch in background without blocking UI
      setTimeout(async () => {
        await this.fetchEssential({
          ...currentOptions,
          offset: nextOffset
        });
      }, 100);
    } catch (error) {
      // Silent fail for prefetch
      console.warn('SiswaMagangLightweightService: Prefetch failed (non-critical):', error);
    }
  }
};