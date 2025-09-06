import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

type Program = Tables<'program'>;
type ProgramInsert = TablesInsert<'program'>;
type ProgramUpdate = TablesUpdate<'program'>;

export function useProgram() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const { data: program, isLoading, error, refetch } = useQuery({
    queryKey: ['program', session?.user?.id],
    queryFn: async () => {
      console.log('Fetching program data with authentication...');
      const { data, error } = await supabase
        .from('program')
        .select(`
          id,
          kode,
          nama,
          deskripsi,
          durasi,
          satuan_durasi,
          biaya,
          kuota,
          peserta_terdaftar,
          tanggal_mulai,
          tanggal_selesai,
          status,
          created_at,
          updated_at
        `)
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Error fetching program:', error);
        if (error.message?.includes('JWT') || error.message?.includes('not authenticated') || error.message?.includes('row-level security')) {
          throw new Error('Authentication required. Please log in to view data.');
        }
        throw error;
      }
      
      console.log('Program data fetched successfully:', data?.length || 0, 'records');
      return data;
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
    mutationFn: async (data: ProgramInsert) => {
      console.log('Creating program:', data);
      const { data: result, error } = await supabase
        .from('program')
        .insert(data)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating program:', error);
        throw error;
      }
      console.log('Program created:', result);
      return result;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['program', session?.user?.id], (oldData: Program[] | undefined) => {
        return oldData ? [data, ...oldData] : [data];
      });
      queryClient.invalidateQueries({ queryKey: ['program'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-programs'] });
      queryClient.invalidateQueries({ queryKey: ['siswa_magang'] });
      toast({
        title: "Berhasil",
        description: "Program berhasil ditambahkan",
      });
      console.log('Program creation successful:', data);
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
    mutationFn: async ({ id, data }: { id: string; data: ProgramUpdate }) => {
      console.log('Updating program:', id, data);
      const { data: result, error } = await supabase
        .from('program')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error('Error updating program:', error);
        throw error;
      }
      console.log('Program updated:', result);
      return result;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['program', session?.user?.id], (oldData: Program[] | undefined) => {
        return oldData?.map(item => item.id === data.id ? data : item) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['program'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-programs'] });
      queryClient.invalidateQueries({ queryKey: ['siswa_magang'] });
      toast({
        title: "Berhasil",
        description: "Program berhasil diperbarui",
      });
      console.log('Program update successful:', data);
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
      console.log('Deleting program:', id);
      const { error } = await supabase
        .from('program')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting program:', error);
        throw error;
      }
      console.log('Program deleted:', id);
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData(['program', session?.user?.id], (oldData: Program[] | undefined) => {
        return oldData?.filter(item => item.id !== deletedId) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['program'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-programs'] });
      queryClient.invalidateQueries({ queryKey: ['siswa_magang'] });
      toast({
        title: "Berhasil",
        description: "Program berhasil dihapus",
      });
      console.log('Program deletion successful');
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
    program,
    isLoading,
    error,
    refetch,
    createProgram: createMutation.mutate,
    updateProgram: updateMutation.mutate,
    deleteProgram: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
