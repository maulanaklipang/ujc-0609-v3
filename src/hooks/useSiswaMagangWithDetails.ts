import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang } from '@/types/siswaMagang';
import type { 
  SiswaPendidikan, 
  SiswaKeluargaIndonesia, 
  SiswaKeluargaJepang, 
  SiswaKontakKeluarga, 
  SiswaPengalamanKerja,
  SiswaAttachment 
} from '@/hooks/siswa/types';

// Service functions for related data
export const siswaMagangDetailsService = {
  // Fetch siswa pendidikan by siswa_id
  async fetchSiswaPendidikan(siswaId: string): Promise<SiswaPendidikan[]> {
    const { data, error } = await supabase
      .from('siswa_pendidikan')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch pendidikan: ${error.message}`);
    return data || [];
  },

  // Fetch siswa keluarga indonesia by siswa_id
  async fetchSiswaKeluargaIndonesia(siswaId: string): Promise<SiswaKeluargaIndonesia[]> {
    const { data, error } = await supabase
      .from('siswa_keluarga_indonesia')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch keluarga indonesia: ${error.message}`);
    return data || [];
  },

  // Fetch siswa keluarga jepang by siswa_id
  async fetchSiswaKeluargaJepang(siswaId: string): Promise<SiswaKeluargaJepang[]> {
    const { data, error } = await supabase
      .from('siswa_keluarga_jepang')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch keluarga jepang: ${error.message}`);
    return data || [];
  },

  // Fetch siswa kontak keluarga by siswa_id
  async fetchSiswaKontakKeluarga(siswaId: string): Promise<SiswaKontakKeluarga[]> {
    const { data, error } = await supabase
      .from('siswa_kontak_keluarga')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch kontak keluarga: ${error.message}`);
    return data || [];
  },

  // Fetch siswa pengalaman kerja by siswa_id
  async fetchSiswaPengalamanKerja(siswaId: string): Promise<SiswaPengalamanKerja[]> {
    const { data, error } = await supabase
      .from('siswa_pengalaman_kerja')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch pengalaman kerja: ${error.message}`);
    return data || [];
  },

  // Fetch siswa attachments by siswa_id
  async fetchSiswaAttachments(siswaId: string): Promise<SiswaAttachment[]> {
    const { data, error } = await supabase
      .from('siswa_attachments')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });
    
    if (error) throw new Error(`Failed to fetch attachments: ${error.message}`);
    return data || [];
  },

  // Fetch single siswa magang by ID with all relations
  async fetchById(siswaMagangId: string): Promise<SiswaMagang | null> {
    console.log('siswaMagangDetailsService: Fetching by ID:', siswaMagangId);
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          *,
          siswa (
            id, nama, nik, email, telepon, tanggal_lahir, tempat_lahir, jenis_kelamin, 
            foto_siswa, alamat, tinggi_badan, berat_badan, ukuran_sepatu, golongan_darah, 
            status_pernikahan, agama, hobi, visi, target_gaji, pengalaman_jepang, 
            skill_bahasa_jepang, status, foto_url, nama_sekolah, tahun_masuk_sekolah, 
            tahun_lulus_sekolah, jurusan, umur, mata_kanan, mata_kiri, ukuran_kepala, 
            ukuran_pinggang, merokok_sekarang, merokok_jepang, minum_sake, penggunaan_tangan, 
            buta_warna, warna_buta, bakat_khusus, kelebihan, kekurangan, pengalaman, 
            minat, tujuan_jepang, target_menabung, tanggal_masuk_lpk, lama_belajar, 
            catatan, is_available, demografi_province_id, demografi_regency_id
          ),
          kumiai (id, nama, kode),
          perusahaan (id, nama, kode),
          program (id, nama, kode),
          jenis_kerja (id, nama, kode),
          posisi_kerja (id, posisi, kode),
          lpk_mitra (id, nama_lpk, kode),
          provinsi:demografi_provinces (id, nama, kode),
          kabupaten:demografi_regencies (id, nama, kode)
        `)
        .eq('id', siswaMagangId)
        .maybeSingle();
      
      if (error) {
        console.error('siswaMagangDetailsService: Fetch error:', error);
        throw new Error(`Failed to fetch siswa magang details: ${error.message}`);
      }
      
      console.log('siswaMagangDetailsService: Data fetched successfully');
      return data as unknown as SiswaMagang | null;
      
    } catch (error) {
      console.error('siswaMagangDetailsService: Fetch failed:', error);
      throw error;
    }
  },

  // Update siswa status
  async updateSiswaStatus(siswaId: string, status: 'Aktif' | 'Diterima' | 'Proses' | 'Ditolak') {
    const { data, error } = await supabase
      .from('siswa')
      .update({ status })
      .eq('id', siswaId)
      .select()
      .single();
    
    if (error) throw new Error(`Failed to update siswa status: ${error.message}`);
    return data;
  }
};

// Hook to fetch comprehensive siswa magang details
export function useSiswaMagangWithDetails(siswaMagangId: string) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Main siswa magang query using existing service
  const siswaMagangQuery = useQuery({
    queryKey: ['siswa-magang-with-details', siswaMagangId],
    queryFn: async () => {
      console.log('useSiswaMagangWithDetails: Fetching data for ID:', siswaMagangId);
      try {
        const data = await siswaMagangDetailsService.fetchById(siswaMagangId);
        console.log('useSiswaMagangWithDetails: Data fetched successfully');
        return data;
      } catch (error) {
        console.error('useSiswaMagangWithDetails: Fetch error:', error);
        throw error;
      }
    },
    enabled: !!siswaMagangId,
    staleTime: 0,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * 2 ** (attempt - 1), 4000),
    refetchOnWindowFocus: false,
  });

  // Related data queries - only fetch if siswa_id exists
  const siswaId = siswaMagangQuery.data?.siswa?.id;

  const pendidikanQuery = useQuery({
    queryKey: ['siswa-pendidikan', siswaId],
    queryFn: () => siswaMagangDetailsService.fetchSiswaPendidikan(siswaId!),
    enabled: !!siswaId,
  });

  const keluargaIndonesiaQuery = useQuery({
    queryKey: ['siswa-keluarga-indonesia', siswaId],
    queryFn: () => siswaMagangDetailsService.fetchSiswaKeluargaIndonesia(siswaId!),
    enabled: !!siswaId,
  });

  const keluargaJepangQuery = useQuery({
    queryKey: ['siswa-keluarga-jepang', siswaId],
    queryFn: () => siswaMagangDetailsService.fetchSiswaKeluargaJepang(siswaId!),
    enabled: !!siswaId,
  });

  const kontakKeluargaQuery = useQuery({
    queryKey: ['siswa-kontak-keluarga', siswaId],
    queryFn: () => siswaMagangDetailsService.fetchSiswaKontakKeluarga(siswaId!),
    enabled: !!siswaId,
  });

  const pengalamanKerjaQuery = useQuery({
    queryKey: ['siswa-pengalaman-kerja', siswaId],
    queryFn: () => siswaMagangDetailsService.fetchSiswaPengalamanKerja(siswaId!),
    enabled: !!siswaId,
  });

  const attachmentsQuery = useQuery({
    queryKey: ['siswa-attachments', siswaId],
    queryFn: () => siswaMagangDetailsService.fetchSiswaAttachments(siswaId!),
    enabled: !!siswaId,
  });

  // Mutation for updating siswa status
  const updateStatusMutation = useMutation({
    mutationFn: ({ siswaId, status }: { siswaId: string; status: 'Aktif' | 'Diterima' | 'Proses' | 'Ditolak' }) =>
      siswaMagangDetailsService.updateSiswaStatus(siswaId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['siswa-magang-with-details'] });
      toast({
        title: "Berhasil",
        description: "Status siswa berhasil diperbarui",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Gagal memperbarui status siswa",
        variant: "destructive",
      });
    },
  });

  return {
    // Main data
    siswaMagang: siswaMagangQuery.data,
    isLoading: siswaMagangQuery.isLoading,
    error: siswaMagangQuery.error,
    
    // Related data
    pendidikan: pendidikanQuery.data || [],
    keluargaIndonesia: keluargaIndonesiaQuery.data || [],
    keluargaJepang: keluargaJepangQuery.data || [],
    kontakKeluarga: kontakKeluargaQuery.data || [],
    pengalamanKerja: pengalamanKerjaQuery.data || [],
    attachments: attachmentsQuery.data || [],
    
    // Loading states
    isPendidikanLoading: pendidikanQuery.isLoading,
    isKeluargaLoading: keluargaIndonesiaQuery.isLoading || keluargaJepangQuery.isLoading,
    isKontakLoading: kontakKeluargaQuery.isLoading,
    isPengalamanLoading: pengalamanKerjaQuery.isLoading,
    isAttachmentsLoading: attachmentsQuery.isLoading,
    
    // Mutations
    updateStatus: updateStatusMutation.mutate,
    isUpdatingStatus: updateStatusMutation.isPending,
    
    // Refetch functions
    refetch: () => {
      siswaMagangQuery.refetch();
      if (siswaId) {
        pendidikanQuery.refetch();
        keluargaIndonesiaQuery.refetch();
        keluargaJepangQuery.refetch();
        kontakKeluargaQuery.refetch();
        pengalamanKerjaQuery.refetch();
        attachmentsQuery.refetch();
      }
    },
  };
}