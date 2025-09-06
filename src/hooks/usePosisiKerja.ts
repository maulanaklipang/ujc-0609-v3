import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type PosisiKerja = Tables<'posisi_kerja'> & {
  perusahaan?: {
    id: string;
    nama: string;
    kode: string;
  } | null;
  jenis_kerja?: {
    id: string;
    nama: string;
    kode: string;
  } | null;
};

type PosisiKerjaInsert = TablesInsert<'posisi_kerja'>;
type PosisiKerjaUpdate = TablesUpdate<'posisi_kerja'>;

export function usePosisiKerja() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const { data: posisiKerja, isLoading, error, refetch } = useQuery({
    queryKey: ['posisi_kerja', session?.user?.id],
    queryFn: async () => {
      console.log('Fetching posisi kerja data with authentication...');
      const { data, error } = await supabase
        .from('posisi_kerja')
        .select(`
          *,
          perusahaan:perusahaan_id (
            id, nama, kode
          ),
          jenis_kerja:jenis_kerja_id (
            id, nama, kode
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching posisi kerja:', error);
        if (error.message?.includes('JWT') || error.message?.includes('not authenticated') || error.message?.includes('row-level security')) {
          throw new Error('Authentication required. Please log in to view data.');
        }
        throw error;
      }
      
      console.log('Posisi kerja data fetched successfully:', data?.length || 0, 'records');
      return data as PosisiKerja[];
    },
    enabled: !!session,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('Authentication required') || 
          error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated')) {
        return false;
      }
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  const createMutation = useMutation({
    mutationFn: async (data: PosisiKerjaInsert) => {
      console.log('Creating posisi kerja:', data);
      const { data: result, error } = await supabase
        .from('posisi_kerja')
        .insert(data)
        .select(`
          *,
          perusahaan:perusahaan_id (
            id, nama, kode
          ),
          jenis_kerja:jenis_kerja_id (
            id, nama, kode
          )
        `)
        .single();
      
      if (error) {
        console.error('Error creating posisi kerja:', error);
        throw error;
      }
      console.log('Posisi kerja created:', result);
      return result as PosisiKerja;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['posisi_kerja', session?.user?.id], (oldData: PosisiKerja[] | undefined) => {
        return oldData ? [data, ...oldData] : [data];
      });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
      toast({
        title: "Berhasil",
        description: "Posisi kerja berhasil ditambahkan",
      });
      console.log('Posisi kerja creation successful:', data);
    },
    onError: (error) => {
      console.error('Posisi kerja creation failed:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PosisiKerjaUpdate }) => {
      console.log('Updating posisi kerja:', id, data);
      const { data: result, error } = await supabase
        .from('posisi_kerja')
        .update(data)
        .eq('id', id)
        .select(`
          *,
          perusahaan:perusahaan_id (
            id, nama, kode
          ),
          jenis_kerja:jenis_kerja_id (
            id, nama, kode
          )
        `)
        .single();
      
      if (error) {
        console.error('Error updating posisi kerja:', error);
        throw error;
      }
      console.log('Posisi kerja updated:', result);
      return result as PosisiKerja;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['posisi_kerja', session?.user?.id], (oldData: PosisiKerja[] | undefined) => {
        return oldData?.map(item => item.id === data.id ? data : item) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
      toast({
        title: "Berhasil",
        description: "Posisi kerja berhasil diperbarui",
      });
      console.log('Posisi kerja update successful:', data);
    },
    onError: (error) => {
      console.error('Posisi kerja update failed:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('Deleting posisi kerja:', id);
      const { error } = await supabase
        .from('posisi_kerja')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting posisi kerja:', error);
        throw error;
      }
      console.log('Posisi kerja deleted:', id);
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData(['posisi_kerja', session?.user?.id], (oldData: PosisiKerja[] | undefined) => {
        return oldData?.filter(item => item.id !== deletedId) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
      toast({
        title: "Berhasil",
        description: "Posisi kerja berhasil dihapus",
      });
      console.log('Posisi kerja deletion successful');
    },
    onError: (error) => {
      console.error('Posisi kerja deletion failed:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    posisiKerja,
    isLoading,
    error,
    refetch,
    createPosisiKerja: createMutation.mutate,
    updatePosisiKerja: updateMutation.mutate,
    deletePosisiKerja: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
