
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export function useDashboardData() {
  const { user, session } = useAuth();

  const { data: jobOrders, isLoading: jobOrdersLoading } = useQuery({
    queryKey: ['dashboard-job-orders'],
    queryFn: async () => {
      console.log('Fetching job orders for dashboard...');
      const { data, error } = await supabase
        .from('job_orders')
        .select(`
          *,
          kumiai:kumiai_id(id, nama, kode, pic_nama, pic_telepon, email, jumlah_perusahaan, tanggal_kerjasama, alamat),
          jenis_kerja:jenis_kerja_id(id, nama, kode, kategori, tingkat_kesulitan, gaji_minimal, gaji_maksimal, syarat_pendidikan, deskripsi)
        `);
      
      if (error) {
        console.error('Error fetching job orders for dashboard:', error);
        return [];
      }
      
      console.log('Job orders fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session, // Only run query if user is authenticated
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error: any) => {
      // Don't retry authentication errors
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const { data: siswa, isLoading: siswaLoading } = useQuery({
    queryKey: ['dashboard-siswa'],
    queryFn: async () => {
      console.log('Fetching siswa for dashboard...');
      const { data, error } = await supabase
        .from('siswa')
        .select('id, nama, status, created_at, program_id, nik, email');
      
      if (error) {
        console.error('Error fetching siswa for dashboard:', error);
        return [];
      }
      
      console.log('Siswa fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5, 
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { data: programs, isLoading: programsLoading } = useQuery({
    queryKey: ['dashboard-programs'],
    queryFn: async () => {
      console.log('Fetching programs for dashboard...');
      const { data, error } = await supabase
        .from('program')
        .select('id, nama, status, peserta_terdaftar, kuota, created_at, updated_at');
      
      if (error) {
        console.error('Error fetching programs for dashboard:', error);
        return [];
      }
      
      console.log('Programs fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 30, // 30 seconds for better sync
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { data: siswaMagang, isLoading: siswaMagangLoading } = useQuery({
    queryKey: ['dashboard-siswa-magang'],
    queryFn: async () => {
      console.log('Fetching siswa magang for dashboard...');
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          id, 
          siswa_id,
          kumiai_id,
          perusahaan_id,
          program_id,
          jenis_kerja_id,
          posisi_kerja_id,
          lokasi,
          tanggal_mulai_kerja,
          tanggal_pulang_kerja,
          gaji,
          status_magang, 
          avatar_url,
          created_at,
          updated_at,
          siswa!inner(id, nama, nik, email, telepon),
          perusahaan(id, nama, kode),
          kumiai(id, nama, kode),
          program(id, nama, kode),
          jenis_kerja(id, nama, kode),
          posisi_kerja(id, posisi, kode)
        `);
      
      if (error) {
        console.error('Error fetching siswa magang for dashboard:', error);
        return [];
      }
      
      console.log('Siswa magang fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session, // Only run query if user is authenticated
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error: any) => {
      // Don't retry authentication errors
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
  });

  const { data: kumiai, isLoading: kumiaiLoading } = useQuery({
    queryKey: ['dashboard-kumiai'],
    queryFn: async () => {
      console.log('Fetching kumiai for dashboard...');
      const { data, error } = await supabase
        .from('kumiai')
        .select('id, nama, kode, status, jumlah_perusahaan, created_at, updated_at');
      
      if (error) {
        console.error('Error fetching kumiai for dashboard:', error);
        return [];
      }
      
      console.log('Kumiai fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { data: lpkMitra, isLoading: lpkMitraLoading } = useQuery({
    queryKey: ['dashboard-lpk-mitra'],
    queryFn: async () => {
      console.log('Fetching LPK Mitra for dashboard...');
      const { data, error } = await supabase
        .from('lpk_mitra')
        .select('id, nama_lpk, kode, status, pic_nama, email, created_at, updated_at');
      
      if (error) {
        console.error('Error fetching LPK Mitra for dashboard:', error);
        return [];
      }
      
      console.log('LPK Mitra fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const { data: perusahaan, isLoading: perusahaanLoading } = useQuery({
    queryKey: ['dashboard-perusahaan'],
    queryFn: async () => {
      console.log('Fetching perusahaan for dashboard...');
      const { data, error } = await supabase
        .from('perusahaan')
        .select('id, nama, kode, status, kumiai_id, alamat, email, created_at, updated_at');
      
      if (error) {
        console.error('Error fetching perusahaan for dashboard:', error);
        return [];
      }
      
      console.log('Perusahaan fetched successfully:', data?.length || 0, 'records');
      return data || [];
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated') ||
          error?.message?.includes('row-level security')) {
        return false;
      }
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  return {
    jobOrders,
    siswa,
    programs,
    siswaMagang,
    kumiai,
    lpkMitra,
    perusahaan,
    isLoading: jobOrdersLoading || siswaLoading || programsLoading || siswaMagangLoading || kumiaiLoading || lpkMitraLoading || perusahaanLoading
  };
}
