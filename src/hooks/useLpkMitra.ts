
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';
import { LpkMitraService } from '@/services/lpkMitraService';
import { CreateLpkMitraData, UpdateLpkMitraData, LpkMitra } from '@/types/lpkMitra';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useDataSynchronization } from '@/hooks/useDataSynchronization';

export function useLpkMitra() {
  const queryClient = useQueryClient();
  const { syncTable } = useDataSynchronization();

  const { data: lpkMitras = [], isLoading, error, refetch } = useQuery({
    queryKey: ['lpk_mitra'],
    queryFn: LpkMitraService.fetchAll,
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchOnWindowFocus: true,
    retry: 3,
  });

  // Setup realtime subscription
  useEffect(() => {
    console.log('Setting up realtime subscription for LPK Mitra...');
    
    const channel = supabase
      .channel('lpk_mitra_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'lpk_mitra'
        },
        (payload) => {
          console.log('Real-time change detected in lpk_mitra:', payload.eventType, payload);
          
          // Invalidate and refetch data
          queryClient.invalidateQueries({ queryKey: ['lpk_mitra'] });
          
          // Show sync notification
          const eventMessages = {
            INSERT: 'LPK Mitra baru ditambahkan',
            UPDATE: 'LPK Mitra diperbarui',
            DELETE: 'LPK Mitra dihapus'
          };
          
          const message = eventMessages[payload.eventType as keyof typeof eventMessages];
          if (message) {
            toast.info(`🔄 ${message}`, { duration: 3000 });
          }
        }
      )
      .subscribe((status) => {
        console.log('LPK Mitra realtime subscription status:', status);
      });

    return () => {
      console.log('Cleaning up LPK Mitra realtime subscription...');
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Manual sync function
  const syncData = useCallback(async () => {
    try {
      await syncTable('lpk_mitra');
      await refetch();
    } catch (error) {
      console.error('Error syncing LPK Mitra data:', error);
      toast.error('Gagal sinkronisasi data');
    }
  }, [syncTable, refetch]);

  const createMutation = useMutation({
    mutationFn: (data: CreateLpkMitraData) => LpkMitraService.create(data),
    onMutate: async (newLpkMitra) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['lpk_mitra'] });
      
      // Snapshot previous value
      const previousLpkMitras = queryClient.getQueryData(['lpk_mitra']);
      
      // Optimistically update with temporary ID
      const optimisticLpkMitra = {
        ...newLpkMitra,
        id: `temp-${Date.now()}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      queryClient.setQueryData(['lpk_mitra'], (old: LpkMitra[] = []) => [
        ...old,
        optimisticLpkMitra
      ]);
      
      return { previousLpkMitras };
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lpk_mitra'] });
      toast.success('LPK Mitra berhasil ditambahkan');
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousLpkMitras) {
        queryClient.setQueryData(['lpk_mitra'], context.previousLpkMitras);
      }
      console.error('Error creating LPK Mitra:', error);
      toast.error(`Gagal menambahkan LPK Mitra: ${error.message}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateLpkMitraData }) => 
      LpkMitraService.update(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['lpk_mitra'] });
      
      // Snapshot previous value
      const previousLpkMitras = queryClient.getQueryData(['lpk_mitra']);
      
      // Optimistically update
      queryClient.setQueryData(['lpk_mitra'], (old: LpkMitra[] = []) =>
        old.map(lpk => 
          lpk.id === id 
            ? { ...lpk, ...data, updated_at: new Date().toISOString() }
            : lpk
        )
      );
      
      return { previousLpkMitras };
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lpk_mitra'] });
      toast.success('LPK Mitra berhasil diupdate');
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousLpkMitras) {
        queryClient.setQueryData(['lpk_mitra'], context.previousLpkMitras);
      }
      console.error('Error updating LPK Mitra:', error);
      toast.error(`Gagal mengupdate LPK Mitra: ${error.message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => LpkMitraService.delete(id),
    onMutate: async (id) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['lpk_mitra'] });
      
      // Snapshot previous value
      const previousLpkMitras = queryClient.getQueryData(['lpk_mitra']);
      
      // Optimistically update
      queryClient.setQueryData(['lpk_mitra'], (old: LpkMitra[] = []) =>
        old.filter(lpk => lpk.id !== id)
      );
      
      return { previousLpkMitras };
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lpk_mitra'] });
      toast.success('LPK Mitra berhasil dihapus');
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousLpkMitras) {
        queryClient.setQueryData(['lpk_mitra'], context.previousLpkMitras);
      }
      console.error('Error deleting LPK Mitra:', error);
      toast.error(`Gagal menghapus LPK Mitra: ${error.message}`);
    },
  });

  return {
    lpkMitras,
    isLoading,
    error,
    refetch,
    syncData,
    create: createMutation.mutate,
    update: updateMutation.mutate,
    delete: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    // Additional sync status
    isSyncing: createMutation.isPending || updateMutation.isPending || deleteMutation.isPending,
  };
}
