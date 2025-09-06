
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { CreateSiswaData, UpdateSiswaData } from './types';

const SISWA_QUERY_KEY = 'siswa';

export function useSiswaMutations() {
  const queryClient = useQueryClient();

  // Helper function to invalidate all siswa-related queries
  const invalidateAllSiswaQueries = () => {
    console.log('Invalidating all siswa queries...');
    
    // Core siswa queries
    queryClient.invalidateQueries({ queryKey: [SISWA_QUERY_KEY] });
    queryClient.invalidateQueries({ queryKey: [SISWA_QUERY_KEY, 'available-for-magang'] });
    
    // SiswaReguler page queries (the ones actually being used)
    queryClient.invalidateQueries({ queryKey: ['siswa-magang-enhanced'] });
    queryClient.invalidateQueries({ queryKey: ['siswa-magang-enhanced-stats'] });
    queryClient.invalidateQueries({ queryKey: ['master-siswa-available-enhanced'] });
    queryClient.invalidateQueries({ queryKey: ['siswa-magang-with-details'] });
    
    // Unified queries
    queryClient.invalidateQueries({ queryKey: ['siswa-magang-unified'] });
    queryClient.invalidateQueries({ queryKey: ['siswa-magang-stats-unified'] });
    
    // Also remove cached queries to force fresh fetches
    queryClient.removeQueries({ queryKey: [SISWA_QUERY_KEY] });
    queryClient.removeQueries({ queryKey: [SISWA_QUERY_KEY, 'available-for-magang'] });
    queryClient.removeQueries({ queryKey: ['siswa-magang-enhanced'] });
    queryClient.removeQueries({ queryKey: ['master-siswa-available-enhanced'] });
  };

  const createSiswa = useMutation({
    mutationFn: async (data: CreateSiswaData) => {
      console.log('Creating siswa with data:', data);
      
      const { data: result, error } = await supabase
        .from('siswa')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error creating siswa:', error);
        throw error;
      }

      console.log('Siswa created successfully:', result);
      return result;
    },
    onSuccess: (newSiswa) => {
      console.log('Create siswa success, invalidating all queries and updating cache');
      
      // Optimistic update to list
      queryClient.setQueryData([SISWA_QUERY_KEY], (oldData: any) => {
        if (oldData) {
          return [newSiswa, ...oldData];
        }
        return [newSiswa];
      });
      
      // Invalidate all related queries
      invalidateAllSiswaQueries();
      
      toast.success('Siswa berhasil ditambahkan');
    },
    onError: (error) => {
      console.error('Error creating siswa:', error);
      toast.error('Gagal menambahkan siswa');
    },
  });

  const updateSiswa = useMutation({
    mutationFn: async ({ id, ...data }: UpdateSiswaData) => {
      console.log('Updating siswa:', id, 'with data:', data);
      
      // Filter out undefined values and ensure proper data types
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => value !== undefined)
      );
      
      console.log('Clean data for update:', cleanData);
      
      const { data: result, error } = await supabase
        .from('siswa')
        .update(cleanData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating siswa:', error);
        throw new Error(`Failed to update siswa: ${error.message}`);
      }

      console.log('Siswa updated successfully:', result);
      return result;
    },
    onSuccess: (updatedSiswa) => {
      console.log('Update siswa success, performing optimistic updates and cache invalidation');
      
      // Optimistic update to individual record cache
      queryClient.setQueryData([SISWA_QUERY_KEY, updatedSiswa.id], updatedSiswa);
      
      // Optimistic update to list cache
      queryClient.setQueryData([SISWA_QUERY_KEY], (oldData: any) => {
        if (oldData && Array.isArray(oldData)) {
          return oldData.map((siswa: any) => 
            siswa.id === updatedSiswa.id ? updatedSiswa : siswa
          );
        }
        return oldData;
      });

      // Update available siswa cache if needed
      queryClient.setQueryData([SISWA_QUERY_KEY, 'available-for-magang'], (oldData: any) => {
        if (oldData && Array.isArray(oldData)) {
          return oldData.map((siswa: any) => 
            siswa.id === updatedSiswa.id ? updatedSiswa : siswa
          );
        }
        return oldData;
      });
      
      // Invalidate all queries to ensure fresh data
      invalidateAllSiswaQueries();
      
      toast.success('Siswa berhasil diperbarui');
    },
    onError: (error) => {
      console.error('Error updating siswa:', error);
      toast.error(`Gagal memperbarui siswa: ${error.message}`);
    },
  });

  const deleteSiswa = useMutation({
    mutationFn: async (id: string) => {
      console.log('Deleting siswa:', id);
      
      const { error } = await supabase
        .from('siswa')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting siswa:', error);
        throw error;
      }

      console.log('Siswa deleted successfully');
      return id;
    },
    onSuccess: (deletedId) => {
      console.log('Delete siswa success, removing from cache and invalidating queries');
      
      // Remove from individual cache
      queryClient.removeQueries({ queryKey: [SISWA_QUERY_KEY, deletedId] });
      
      // Optimistic update to list cache
      queryClient.setQueryData([SISWA_QUERY_KEY], (oldData: any) => {
        if (oldData && Array.isArray(oldData)) {
          return oldData.filter((siswa: any) => siswa.id !== deletedId);
        }
        return oldData;
      });
      
      // Invalidate all queries
      invalidateAllSiswaQueries();
      
      toast.success('Siswa berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting siswa:', error);
      toast.error('Gagal menghapus siswa');
    },
  });

  return {
    createSiswa: createSiswa.mutateAsync,
    updateSiswa: updateSiswa.mutateAsync,
    deleteSiswa: deleteSiswa.mutateAsync,
    isCreating: createSiswa.isPending,
    isUpdating: updateSiswa.isPending,
    isDeleting: deleteSiswa.isPending,
  };
}
