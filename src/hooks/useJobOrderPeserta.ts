
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { JobOrderPeserta } from '@/types/jobOrder';
import { useToast } from '@/hooks/use-toast';

export function useJobOrderPeserta(jobOrderId: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const query = useQuery({
    queryKey: ['job_order_peserta', jobOrderId],
    queryFn: async (): Promise<JobOrderPeserta[]> => {
      try {
        console.log('Fetching participants for job order:', jobOrderId);
        
        const { data, error } = await supabase
          .from('job_order_peserta')
          .select(`
            *,
            siswa:siswa_id (
              id,
              nama,
              nik,
              jenis_kelamin,
              tanggal_lahir,
              tempat_lahir,
              alamat,
              telepon,
              email,
              tinggi_badan,
              berat_badan,
              ukuran_sepatu,
              golongan_darah,
              status_pernikahan,
              agama,
              hobi,
              visi,
              target_gaji,
              pengalaman_jepang,
              skill_bahasa_jepang,
              foto_url,
              nama_sekolah,
              tahun_masuk_sekolah,
              tahun_lulus_sekolah,
              jurusan
            )
          `)
          .eq('job_order_id', jobOrderId)
          .order('created_at', { ascending: true });

        if (error) {
          console.error('Error fetching job order participants:', error);
          throw error;
        }

        console.log('Successfully fetched participants:', data?.length || 0);
        
        // Type assertion to ensure status matches our union type
        return (data || []).map(item => ({
          ...item,
          status: item.status as 'Pending' | 'Lulus' | 'Tidak Lulus' | 'Cadangan' | 'Batal'
        }));
      } catch (error) {
        console.error('Error in useJobOrderPeserta:', error);
        throw error;
      }
    },
    enabled: !!jobOrderId,
  });

  const addPesertaMutation = useMutation({
    mutationFn: async ({ siswa_ids, job_order_id }: { siswa_ids: string[], job_order_id: string }) => {
      const insertData = siswa_ids.map(siswa_id => ({
        siswa_id,
        job_order_id,
        status: 'Pending' as const,
        keterangan: null
      }));

      const { data, error } = await supabase
        .from('job_order_peserta')
        .insert(insertData)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job_order_peserta', jobOrderId] });
      toast({
        title: "Berhasil",
        description: "Peserta berhasil ditambahkan",
      });
    },
    onError: (error) => {
      console.error('Error adding participants:', error);
      toast({
        title: "Error",
        description: "Gagal menambahkan peserta",
        variant: "destructive",
      });
    }
  });

  const updatePesertaMutation = useMutation({
    mutationFn: async ({ id, status, keterangan }: { id: string, status: string, keterangan: string }) => {
      const { data, error } = await supabase
        .from('job_order_peserta')
        .update({ status, keterangan })
        .eq('id', id)
        .select();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['job_order_peserta', jobOrderId] });
      toast({
        title: "Berhasil",
        description: "Status peserta berhasil diperbarui",
      });
    },
    onError: (error) => {
      console.error('Error updating participant:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui status peserta",
        variant: "destructive",
      });
    }
  });

  return {
    // Query data
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    
    // For backward compatibility with existing component
    peserta: query.data || [],
    
    // Mutation methods
    addPeserta: addPesertaMutation.mutate,
    updatePeserta: updatePesertaMutation.mutate,
    isAddingPeserta: addPesertaMutation.isPending,
    isUpdatingPeserta: updatePesertaMutation.isPending,
  };
}
