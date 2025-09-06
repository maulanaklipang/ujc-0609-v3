import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type Perusahaan = Tables<'perusahaan'> & {
  kumiai?: {
    id: string;
    nama: string;
    kode: string;
  } | null;
};
type PerusahaanInsert = TablesInsert<'perusahaan'>;
type PerusahaanUpdate = TablesUpdate<'perusahaan'>;

export function usePerusahaan() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const { data: perusahaan, isLoading, error, refetch } = useQuery({
    queryKey: ['perusahaan', session?.user?.id],
    queryFn: async () => {
      try {
        console.log('Starting perusahaan query with authentication...');
        const { data, error } = await supabase
          .from('perusahaan')
          .select(`
            *,
            kumiai:kumiai_id (
              id, nama, kode
            )
          `)
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error('Supabase perusahaan query error:', error);
          if (error.message?.includes('JWT') || error.message?.includes('not authenticated') || error.message?.includes('row-level security')) {
            throw new Error('Authentication required. Please log in to view data.');
          }
          throw error;
        }
        console.log('Perusahaan query successful:', data?.length || 0, 'records');
        return data as Perusahaan[];
      } catch (err) {
        console.error('Perusahaan query failed:', err);
        throw err;
      }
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
      console.log('Perusahaan query retry attempt:', failureCount, error);
      return failureCount < 2;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  const createMutation = useMutation({
    mutationFn: async (data: PerusahaanInsert) => {
      console.log('Creating perusahaan:', data);
      const { data: result, error } = await supabase
        .from('perusahaan')
        .insert(data)
        .select(`
          *,
          kumiai:kumiai_id (
            id, nama, kode
          )
        `)
        .single();
      
      if (error) {
        console.error('Error creating perusahaan:', error);
        throw error;
      }
      console.log('Perusahaan created:', result);
      return result as Perusahaan;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['perusahaan', session?.user?.id], (oldData: Perusahaan[] | undefined) => {
        return oldData ? [data, ...oldData] : [data];
      });
      queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
      queryClient.invalidateQueries({ queryKey: ['kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-perusahaan'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
      toast({
        title: "Berhasil",
        description: "Perusahaan berhasil ditambahkan",
      });
      console.log('Perusahaan creation successful:', data);
    },
    onError: (error) => {
      console.error('Perusahaan creation failed:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PerusahaanUpdate }) => {
      console.log('Updating perusahaan:', id, data);
      const { data: result, error } = await supabase
        .from('perusahaan')
        .update(data)
        .eq('id', id)
        .select(`
          *,
          kumiai:kumiai_id (
            id, nama, kode
          )
        `)
        .single();
      
      if (error) {
        console.error('Error updating perusahaan:', error);
        throw error;
      }
      console.log('Perusahaan updated:', result);
      return result as Perusahaan;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['perusahaan', session?.user?.id], (oldData: Perusahaan[] | undefined) => {
        return oldData?.map(item => item.id === data.id ? data : item) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
      queryClient.invalidateQueries({ queryKey: ['kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-perusahaan'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
      toast({
        title: "Berhasil",
        description: "Perusahaan berhasil diperbarui",
      });
      console.log('Perusahaan update successful:', data);
    },
    onError: (error) => {
      console.error('Perusahaan update failed:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('Deleting perusahaan:', id);
      const { error } = await supabase
        .from('perusahaan')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting perusahaan:', error);
        throw error;
      }
      console.log('Perusahaan deleted:', id);
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData(['perusahaan', session?.user?.id], (oldData: Perusahaan[] | undefined) => {
        return oldData?.filter(item => item.id !== deletedId) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
      queryClient.invalidateQueries({ queryKey: ['kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-perusahaan'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
      toast({
        title: "Berhasil",
        description: "Perusahaan berhasil dihapus",
      });
      console.log('Perusahaan deletion successful');
    },
    onError: (error) => {
      console.error('Perusahaan deletion failed:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    perusahaan,
    isLoading,
    error,
    refetch,
    createPerusahaan: createMutation.mutate,
    updatePerusahaan: updateMutation.mutate,
    deletePerusahaan: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
