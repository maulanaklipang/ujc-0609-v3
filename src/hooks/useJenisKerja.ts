
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type JenisKerja = Tables<'jenis_kerja'>;
type JenisKerjaInsert = TablesInsert<'jenis_kerja'>;
type JenisKerjaUpdate = TablesUpdate<'jenis_kerja'>;

export function useJenisKerja() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: jenisKerja, isLoading, error, refetch } = useQuery({
    queryKey: ['jenis_kerja'],
    queryFn: async () => {
      console.log('Fetching jenis kerja data...');
      const { data, error } = await supabase
        .from('jenis_kerja')
        .select(`
          id,
          kode,
          nama,
          deskripsi,
          kategori,
          tingkat_kesulitan,
          gaji_minimal,
          gaji_maksimal,
          syarat_pendidikan,
          total_posisi,
          created_at,
          updated_at
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching jenis kerja:', error);
        throw error;
      }
      
      console.log('Jenis kerja data fetched successfully:', data?.length || 0, 'records');
      return data;
    },
    staleTime: 1000 * 30, // 30 seconds for better sync
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error) => {
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  const createMutation = useMutation({
    mutationFn: async (data: JenisKerjaInsert) => {
      const { data: result, error } = await supabase
        .from('jenis_kerja')
        .insert(data)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['jenis_kerja'], (oldData: any[] | undefined) => {
        return oldData ? [data, ...oldData] : [data];
      });
      queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] }); // Update related positions
      toast({
        title: "Berhasil",
        description: "Jenis kerja berhasil ditambahkan",
      });
      console.log('Jenis kerja creation successful:', data);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: JenisKerjaUpdate }) => {
      const { data: result, error } = await supabase
        .from('jenis_kerja')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['jenis_kerja'], (oldData: any[] | undefined) => {
        return oldData?.map(item => item.id === data.id ? data : item) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] }); // Update related positions
      toast({
        title: "Berhasil",
        description: "Jenis kerja berhasil diperbarui",
      });
      console.log('Jenis kerja update successful:', data);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('jenis_kerja')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData(['jenis_kerja'], (oldData: any[] | undefined) => {
        return oldData?.filter(item => item.id !== deletedId) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] }); // Update related positions
      toast({
        title: "Berhasil",
        description: "Jenis kerja berhasil dihapus",
      });
      console.log('Jenis kerja deletion successful');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    jenisKerja,
    isLoading,
    error,
    refetch,
    createJenisKerja: createMutation.mutate,
    updateJenisKerja: updateMutation.mutate,
    deleteJenisKerja: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
