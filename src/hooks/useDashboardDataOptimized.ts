import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

// Critical data that should load first
export function useCriticalDashboardData() {
  const { user, session } = useAuth();

  // Programs - most important for dashboard overview
  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ['critical-programs'],
    queryFn: async () => {
      console.log('Fetching critical programs...');
      const { data, error } = await supabase
        .from('program')
        .select('id, nama, status, peserta_terdaftar, kuota');
      
      if (error) {
        console.error('Error fetching programs:', error);
        throw error;
      }
      
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 1,
  });

  // Basic siswa count - essential metric
  const { data: siswaStats, isLoading: siswaStatsLoading } = useQuery({
    queryKey: ['critical-siswa-stats'],
    queryFn: async () => {
      console.log('Fetching siswa stats...');
      const { data, error } = await supabase
        .from('siswa')
        .select('id, status', { count: 'exact' });
      
      if (error) {
        console.error('Error fetching siswa stats:', error);
        throw error;
      }
      
      return {
        total: data?.length || 0,
        data: data || []
      };
    },
    enabled: !!user && !!session,
    staleTime: 1 * 60 * 1000, // 1 minute
    retry: 1,
  });

  return {
    programs,
    siswaStats,
    isLoading: programsLoading || siswaStatsLoading,
    hasError: false
  };
}

// Secondary data that can load after critical data
export function useSecondaryDashboardData() {
  const { user, session } = useAuth();

  // Kumiai data
  const { data: kumiai, isLoading: kumiaiLoading } = useQuery({
    queryKey: ['secondary-kumiai'],
    queryFn: async () => {
      console.log('Fetching kumiai...');
      const { data, error } = await supabase
        .from('kumiai')
        .select('id, nama, kode, status, jumlah_perusahaan');
      
      if (error) {
        console.error('Error fetching kumiai:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });

  // LPK Mitra data
  const { data: lpkMitra, isLoading: lpkMitraLoading } = useQuery({
    queryKey: ['secondary-lpk-mitra'],
    queryFn: async () => {
      console.log('Fetching LPK Mitra...');
      const { data, error } = await supabase
        .from('lpk_mitra')
        .select('id, nama_lpk, kode, status, pic_nama, email');
      
      if (error) {
        console.error('Error fetching LPK Mitra:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });

  // Perusahaan data
  const { data: perusahaan, isLoading: perusahaanLoading } = useQuery({
    queryKey: ['secondary-perusahaan'],
    queryFn: async () => {
      console.log('Fetching perusahaan...');
      const { data, error } = await supabase
        .from('perusahaan')
        .select('id, nama, kode, status, kumiai_id, alamat, email');
      
      if (error) {
        console.error('Error fetching perusahaan:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
  });

  return {
    kumiai,
    lpkMitra,
    perusahaan,
    isLoading: kumiaiLoading || lpkMitraLoading || perusahaanLoading
  };
}

// Heavy data that loads last
export function useHeavyDashboardData() {
  const { user, session } = useAuth();

  // Simplified siswa magang query - split the heavy JOINs
  const { data: siswaMagang, isLoading: siswaMagangLoading } = useQuery({
    queryKey: ['heavy-siswa-magang'],
    queryFn: async () => {
      console.log('Fetching siswa magang (optimized)...');
      
      // First get basic siswa_magang data
      const { data: basicData, error: basicError } = await supabase
        .from('siswa_magang')
        .select(`
          id, 
          siswa_id,
          kumiai_id,
          perusahaan_id,
          program_id,
          status_magang,
          created_at
        `);
      
      if (basicError) {
        console.error('Error fetching basic siswa magang:', basicError);
        return [];
      }
      
      return basicData || [];
    },
    enabled: !!user && !!session,
    staleTime: 3 * 60 * 1000, // 3 minutes
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Job orders - can be heavy with relations
  const { data: jobOrders, isLoading: jobOrdersLoading } = useQuery({
    queryKey: ['heavy-job-orders'],
    queryFn: async () => {
      console.log('Fetching job orders...');
      const { data, error } = await supabase
        .from('job_orders')
        .select(`
          *,
          kumiai:kumiai_id(id, nama, kode),
          jenis_kerja:jenis_kerja_id(id, nama, kode, kategori)
        `);
      
      if (error) {
        console.error('Error fetching job orders:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });

  return {
    siswaMagang,
    jobOrders,
    isLoading: siswaMagangLoading || jobOrdersLoading
  };
}

// Combined hook for backward compatibility
export function useOptimizedDashboardData() {
  const critical = useCriticalDashboardData();
  const secondary = useSecondaryDashboardData();
  const heavy = useHeavyDashboardData();

  return {
    // Critical data
    programs: critical.programs,
    siswaStats: critical.siswaStats,
    
    // Secondary data
    kumiai: secondary.kumiai,
    lpkMitra: secondary.lpkMitra,
    perusahaan: secondary.perusahaan,
    
    // Heavy data
    siswaMagang: heavy.siswaMagang,
    jobOrders: heavy.jobOrders,
    
    // Loading states
    isCriticalLoading: critical.isLoading,
    isSecondaryLoading: secondary.isLoading,
    isHeavyLoading: heavy.isLoading,
    
    // Overall loading for backward compatibility
    isLoading: critical.isLoading || secondary.isLoading || heavy.isLoading
  };
}