import { useQueries } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { siswaMagangEnhancedService } from '@/services/siswaMagangEnhancedService';
import { useSiswaRegulerStatsOptimized } from './useSiswaRegulerStatsOptimized';
import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang } from '@/types/siswaMagang';

interface EnhancedSiswaRegulerOptions {
  search?: string;
  statusFilter?: string;
  programFilter?: string;
  kumiaiFilter?: string;
  mode?: 'lightweight' | 'hybrid' | 'complete';
  initialLimit?: number;
  enableDataQuality?: boolean;
}

interface MasterData {
  program: any[];
  kumiai: any[];
  siswa: any[];
}

interface DataQualityInfo {
  complete: number;
  incomplete: number;
  missing: string[];
  completionRate: number;
}

interface EnhancedSiswaRegulerResult {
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
    dataQuality?: DataQualityInfo;
  };
  dataQuality: DataQualityInfo;
}

// Enhanced master data selects with status filtering
const ENHANCED_MASTER_SELECT = {
  program: 'id, nama, kode, status, peserta_terdaftar',
  kumiai: 'id, nama, kode, status, jumlah_perusahaan', 
  siswa: 'id, nama, nik, status, is_available, foto_url'
};

export function useSiswaRegulerEnhanced(options: EnhancedSiswaRegulerOptions = {}): EnhancedSiswaRegulerResult {
  const { user, session } = useAuth();
  const {
    search = '',
    statusFilter = '',
    programFilter = '',
    kumiaiFilter = '',
    mode = 'hybrid', // Default to hybrid for best balance
    initialLimit = 20,
    enableDataQuality = true
  } = options;

  // Enhanced parallel queries with better error handling and data quality
  const results = useQueries({
    queries: [
      // Primary enhanced siswa magang query
      {
        queryKey: ['siswa-magang-enhanced', mode, search, statusFilter, programFilter, kumiaiFilter, initialLimit],
        queryFn: async () => {
          console.log('useSiswaRegulerEnhanced: Fetching enhanced siswa magang data (mode:', mode, ')');
          
          return await siswaMagangEnhancedService.fetchEnhanced({
            offset: 0,
            limit: initialLimit,
            search: search || undefined,
            statusFilter: statusFilter || undefined,
            programFilter: programFilter || undefined,
            kumiaiFilter: kumiaiFilter || undefined,
            mode
          });
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 30, // 30 seconds for responsive UI
        gcTime: 1000 * 60 * 5, // 5 minutes cache
        retry: 3, // More retries for reliability
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      },
      
      // Enhanced master data - Program
      {
        queryKey: ['master-program-enhanced'],
        queryFn: async () => {
          console.log('useSiswaRegulerEnhanced: Fetching enhanced program master data');
          const { data, error } = await supabase
            .from('program')
            .select(ENHANCED_MASTER_SELECT.program)
            .eq('status', 'Aktif')
            .order('nama');
          
          if (error) throw error;
          return data || [];
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 60 * 10, // 10 minutes - master data changes less frequently
        gcTime: 1000 * 60 * 30, // 30 minutes
        retry: 2,
      },
      
      // Enhanced master data - Kumiai
      {
        queryKey: ['master-kumiai-enhanced'],
        queryFn: async () => {
          console.log('useSiswaRegulerEnhanced: Fetching enhanced kumiai master data');
          const { data, error } = await supabase
            .from('kumiai')
            .select(ENHANCED_MASTER_SELECT.kumiai)
            .eq('status', 'Aktif')
            .order('nama');
          
          if (error) throw error;
          return data || [];
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 60 * 10, // 10 minutes
        gcTime: 1000 * 60 * 30, // 30 minutes
        retry: 2,
      },
      
      // Enhanced master data - Available Siswa
      {
        queryKey: ['master-siswa-available-enhanced'],
        queryFn: async () => {
          console.log('useSiswaRegulerEnhanced: Fetching enhanced available siswa master data');
          const { data, error } = await supabase
            .from('siswa')
            .select(ENHANCED_MASTER_SELECT.siswa)
            .eq('is_available', true)
            .in('status', ['Aktif', 'Diterima']) // Only include relevant statuses
            .order('nama');
          
          if (error) throw error;
          return data || [];
        },
        enabled: !!user && !!session,
        staleTime: 1000 * 60, // 1 minute - availability changes more frequently
        gcTime: 1000 * 60 * 5, // 5 minutes
        retry: 2,
      },

      // Enhanced statistics with data quality
      {
        queryKey: ['siswa-magang-enhanced-stats'],
        queryFn: async () => {
          console.log('useSiswaRegulerEnhanced: Fetching enhanced statistics');
          return await siswaMagangEnhancedService.fetchEnhancedStats();
        },
        enabled: !!user && !!session && enableDataQuality,
        staleTime: 1000 * 60 * 2, // 2 minutes for stats
        gcTime: 1000 * 60 * 10, // 10 minutes
        retry: 2,
      }
    ],
  });

  const [siswaMagangQuery, programQuery, kumiaiQuery, siswaQuery, statsQuery] = results;

  // Process enhanced results with data quality information
  const enhancedResult = siswaMagangQuery.data;
  const siswaMagang = enhancedResult?.data || [];
  const dataQuality = enhancedResult?.dataQuality || {
    complete: 0,
    incomplete: 0,
    missing: [],
    completionRate: 0
  };

  // Add completion rate calculation
  const completionRate = siswaMagang.length > 0 
    ? Math.round((dataQuality.complete / siswaMagang.length) * 100) 
    : 0;

  const enhancedDataQuality = {
    ...dataQuality,
    completionRate
  };

  const masterData: MasterData = {
    program: programQuery.data || [],
    kumiai: kumiaiQuery.data || [],
    siswa: siswaQuery.data || []
  };

  const isLoading = siswaMagangQuery.isLoading;
  const isLoadingAny = results.some(query => query.isLoading);
  const errors = results.map(query => query.error);

  // Enhanced stats combining basic stats with data quality
  const enhancedStats = statsQuery.data;
  const basicStats = useSiswaRegulerStatsOptimized(
    siswaMagang.length,
    enhancedResult?.hasMore || false
  );

  const combinedStats = {
    ...basicStats,
    total: enhancedStats?.total || basicStats.total,
    aktif: enhancedStats?.aktif || basicStats.aktif,
    selesai: enhancedStats?.selesai || basicStats.selesai,
    cuti: enhancedStats?.cuti || basicStats.cuti,
    dipulangkan: enhancedStats?.dipulangkan || basicStats.dipulangkan,
    dataQuality: enhancedStats?.dataQuality ? {
      ...enhancedStats.dataQuality,
      missing: [],
      completionRate: enhancedStats.dataQuality.completionRate
    } : enhancedDataQuality
  };

  // Enhanced refetch function with data quality refresh
  const refetchAll = async () => {
    console.log('useSiswaRegulerEnhanced: Refetching all enhanced data');
    try {
      await Promise.all(results.map(query => query.refetch()));
      console.log('useSiswaRegulerEnhanced: All data refreshed successfully');
    } catch (error) {
      console.error('useSiswaRegulerEnhanced: Refetch failed:', error);
      throw error;
    }
  };

  console.log('useSiswaRegulerEnhanced: Enhanced query results -', {
    siswaMagangCount: siswaMagang.length,
    programCount: masterData.program.length,
    kumiaiCount: masterData.kumiai.length,
    siswaCount: masterData.siswa.length,
    dataQuality: enhancedDataQuality,
    isLoading,
    mode,
    hasErrors: errors.some(err => err !== null)
  });

  return {
    siswaMagang,
    masterData,
    isLoading,
    isLoadingAny,
    errors,
    refetchAll,
    stats: combinedStats,
    dataQuality: enhancedDataQuality
  };
}