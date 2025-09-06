import { useQueries } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { siswaMagangDataService } from '@/services/siswaMagangDataService';
import { siswaMagangLightweightService } from '@/services/siswaMagangLightweightService';
import { useSiswaRegulerStatsOptimized } from './useSiswaRegulerStatsOptimized';
import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang } from '@/types/siswaMagang';

interface OptimizedSiswaRegulerOptions {
  search?: string;
  statusFilter?: string;
  programFilter?: string;
  kumiaiFilter?: string;
  mode?: 'lightweight' | 'full';
  initialLimit?: number;
}

interface MasterData {
  program: any[];
  kumiai: any[];
  siswa: any[];
}

interface OptimizedSiswaRegulerResult {
  siswaMagang: SiswaMagang[];
  masterData: MasterData;
  isLoading: boolean;
  isLoadingAny: boolean;
  errors: (Error | null)[];
  refetchAll: () => Promise<void>;
  stats: {
    total: number;
    aktif: number;
    selesai: number;
    cuti: number;
    dipulangkan: number;
    loaded: number;
    hasMore: boolean;
  };
}

// Lightweight query configurations - include all required fields for SiswaMagang type
const LIGHTWEIGHT_SISWA_MAGANG_SELECT = `
  id, siswa_id, kumiai_id, perusahaan_id, program_id, jenis_kerja_id, 
  posisi_kerja_id, lpk_mitra_id, demografi_province_id, demografi_regency_id,
  lokasi, tanggal_mulai_kerja, tanggal_pulang_kerja, status_magang, gaji,
  avatar_url, created_at, updated_at
`;

const LIGHTWEIGHT_MASTER_SELECT = {
  program: 'id, nama, kode, status',
  kumiai: 'id, nama, kode, status', 
  siswa: 'id, nama, nik, status, is_available'
};

export function useSiswaRegulerOptimized(options: OptimizedSiswaRegulerOptions = {}): OptimizedSiswaRegulerResult {
  const { user, session } = useAuth();
  const {
    search = '',
    statusFilter = '',
    programFilter = '',
    kumiaiFilter = '',
    mode = 'lightweight',
    initialLimit = 20 // Reduced from 50
  } = options;

  // Parallel queries with optimized configurations
  const results = useQueries({
    queries: [
      // Primary siswa magang query
      {
        queryKey: ['siswa-magang-optimized', mode, search, statusFilter, programFilter, kumiaiFilter, initialLimit],
        queryFn: async () => {
          console.log('useSiswaRegulerOptimized: Fetching siswa magang data (mode:', mode, ')');
          
          if (mode === 'lightweight') {
            // Lightweight query without heavy JOINs
            let query = supabase
              .from('siswa_magang')
              .select(LIGHTWEIGHT_SISWA_MAGANG_SELECT, { count: 'exact' });

            // Apply filters
            if (statusFilter) query = query.eq('status_magang', statusFilter);
            if (programFilter) query = query.eq('program_id', programFilter);
            if (kumiaiFilter) query = query.eq('kumiai_id', kumiaiFilter);
            if (search) {
              query = query.or(`lokasi.ilike.%${search}%, status_magang.ilike.%${search}%`);
            }

            query = query
              .order('created_at', { ascending: false })
              .range(0, initialLimit - 1);

            const { data, error, count } = await query;
            
            if (error) throw error;
            
            return {
              data: data || [],
              count: count || 0,
              hasMore: count ? initialLimit < count : false
            };
          } else {
            // Full query with JOINs (for detailed view)
            return await siswaMagangLightweightService.fetchEssential({
              offset: 0,
              limit: initialLimit,
              search: search || undefined,
              statusFilter: statusFilter || undefined,
              programFilter: programFilter || undefined,
              kumiaiFilter: kumiaiFilter || undefined,
            });
          }
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 20, // 20 seconds for fast updates
        gcTime: 1000 * 60 * 3, // 3 minutes
        retry: 2,
        retryDelay: 1000,
      },
      
      // Master data - Program (cached longer)
      {
        queryKey: ['master-program-optimized'],
        queryFn: async () => {
          console.log('useSiswaRegulerOptimized: Fetching program master data');
          const { data, error } = await supabase
            .from('program')
            .select(LIGHTWEIGHT_MASTER_SELECT.program)
            .eq('status', 'Aktif')
            .order('nama');
          
          if (error) throw error;
          return data || [];
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 60 * 5, // 5 minutes - master data changes less frequently
        gcTime: 1000 * 60 * 10, // 10 minutes
        retry: 2,
      },
      
      // Master data - Kumiai (cached longer)
      {
        queryKey: ['master-kumiai-optimized'],
        queryFn: async () => {
          console.log('useSiswaRegulerOptimized: Fetching kumiai master data');
          const { data, error } = await supabase
            .from('kumiai')
            .select(LIGHTWEIGHT_MASTER_SELECT.kumiai)
            .eq('status', 'Aktif')
            .order('nama');
          
          if (error) throw error;
          return data || [];
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 10, // 10 minutes
        retry: 2,
      },
      
      // Master data - Available Siswa (cached shorter due to availability changes)
      {
        queryKey: ['master-siswa-available-optimized'],
        queryFn: async () => {
          console.log('useSiswaRegulerOptimized: Fetching available siswa master data');
          const { data, error } = await supabase
            .from('siswa')
            .select(LIGHTWEIGHT_MASTER_SELECT.siswa)
            .eq('is_available', true)
            .order('nama');
          
          if (error) throw error;
          return data || [];
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 30, // 30 seconds - availability changes frequently
        gcTime: 1000 * 60 * 2, // 2 minutes
        retry: 2,
      }
    ],
  });

  const [siswaMagangQuery, programQuery, kumiaiQuery, siswaQuery] = results;

  // Combine results with proper type casting
  const siswaMagang = (siswaMagangQuery.data?.data || []) as SiswaMagang[];
  const masterData: MasterData = {
    program: programQuery.data || [],
    kumiai: kumiaiQuery.data || [],
    siswa: siswaQuery.data || []
  };

  const isLoading = siswaMagangQuery.isLoading;
  const isLoadingAny = results.some(query => query.isLoading);
  const errors = results.map(query => query.error);

  // Combined refetch function
  const refetchAll = async () => {
    console.log('useSiswaRegulerOptimized: Refetching all data');
    await Promise.all(results.map(query => query.refetch()));
  };

  // Enhanced stats with detailed status breakdown
  const stats = useSiswaRegulerStatsOptimized(
    siswaMagang.length,
    siswaMagangQuery.data?.hasMore || false
  );

  console.log('useSiswaRegulerOptimized: Query results -', {
    siswaMagangCount: siswaMagang.length,
    programCount: masterData.program.length,
    kumiaiCount: masterData.kumiai.length,
    siswaCount: masterData.siswa.length,
    isLoading,
    mode
  });

  return {
    siswaMagang,
    masterData,
    isLoading,
    isLoadingAny,
    errors,
    refetchAll,
    stats
  };
}