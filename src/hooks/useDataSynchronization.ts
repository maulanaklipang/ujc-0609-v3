import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface DataSyncOptions {
  enableRealtime?: boolean;
  autoRefreshInterval?: number;
  retryAttempts?: number;
  onSyncError?: (error: Error) => void;
}

// Global registry to dedupe realtime channels across mounts
const openRealtimeSubscriptions: Map<string, any> = (globalThis as any).__openRealtimeSubscriptions || new Map<string, any>();
(globalThis as any).__openRealtimeSubscriptions = openRealtimeSubscriptions;

export function useDataSynchronization(options: DataSyncOptions = {}) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const {
    enableRealtime = true,
    autoRefreshInterval = 30000, // 30 seconds
    retryAttempts = 3,
    onSyncError
  } = options;

  const isRefreshingRef = useRef(false);

  // Centralized query invalidation
  const invalidateAllRelatedQueries = useCallback(() => {
    console.log('Invalidating all related queries for data sync...');
    
    // Core entity queries
    queryClient.invalidateQueries({ queryKey: ['kumiai'] });
    queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
    queryClient.invalidateQueries({ queryKey: ['program'] });
    queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] });
    queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
    queryClient.invalidateQueries({ queryKey: ['lpk_mitra'] });
    queryClient.invalidateQueries({ queryKey: ['siswa'] });
    queryClient.invalidateQueries({ queryKey: ['siswa_magang'] });
    
    // Dashboard queries
    queryClient.invalidateQueries({ queryKey: ['dashboard-kumiai'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-perusahaan'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-programs'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-siswa'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-siswa-magang'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-lpk-mitra'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-job-orders'] });
  }, [queryClient]);

  // Enhanced error handling
  const handleSyncError = useCallback((error: Error, context: string) => {
    console.error(`Data sync error in ${context}:`, error);
    
    if (onSyncError) {
      onSyncError(error);
    } else {
      toast({
        title: "Sync Error",
        description: `Failed to sync ${context}. Data may be outdated.`,
        variant: "destructive",
      });
    }
  }, [onSyncError, toast]);

// Enhanced real-time subscriptions setup with Supabase
  useEffect(() => {
    if (!enableRealtime) return;

    console.log('Setting up enhanced real-time subscriptions...');
    const channels: any[] = [];

    // Subscribe to core tables changes with enhanced synchronization
    const tables = ['kumiai', 'perusahaan', 'program', 'jenis_kerja', 'posisi_kerja', 'lpk_mitra', 'siswa', 'siswa_magang'];
    
    tables.forEach(tableName => {
      if (openRealtimeSubscriptions.has(tableName)) {
        console.log(`Realtime channel already exists for ${tableName}, skipping duplicate subscription.`);
        return;
      }
      const channel = supabase
        .channel(`public:${tableName}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: tableName
          },
          (payload) => {
            console.log(`Real-time change detected in ${tableName}:`, payload.eventType, payload);
            
            // Enhanced invalidation logic based on relationships
            switch (tableName) {
              case 'kumiai':
                queryClient.invalidateQueries({ queryKey: ['kumiai'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard-kumiai'] });
                queryClient.invalidateQueries({ queryKey: ['perusahaan'] }); // Kumiai affects perusahaan
                break;
              case 'perusahaan':
                queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard-perusahaan'] });
                queryClient.invalidateQueries({ queryKey: ['kumiai'] }); // Update kumiai counts
                queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] }); // Update position data
                break;
              case 'program':
                queryClient.invalidateQueries({ queryKey: ['program'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard-programs'] });
                queryClient.invalidateQueries({ queryKey: ['siswa_magang'] }); // Update participant data
                break;
              case 'jenis_kerja':
                queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] });
                queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] }); // Update related positions
                break;
              case 'posisi_kerja':
                queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] });
                queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] }); // Update job type counts
                queryClient.invalidateQueries({ queryKey: ['perusahaan'] }); // Update company position counts
                queryClient.invalidateQueries({ queryKey: ['dashboard-job-orders'] });
                break;
              case 'siswa_magang':
                queryClient.invalidateQueries({ queryKey: ['siswa_magang'] });
                queryClient.invalidateQueries({ queryKey: ['dashboard-siswa-magang'] });
                queryClient.invalidateQueries({ queryKey: ['program'] }); // Update participant counts
                queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] }); // Update position filled counts
                break;
              default:
                queryClient.invalidateQueries({ queryKey: [tableName] });
                queryClient.invalidateQueries({ queryKey: [`dashboard-${tableName}`] });
            }

            // Show sync notification for important changes
            if (['INSERT', 'UPDATE', 'DELETE'].includes(payload.eventType)) {
              console.log(`✓ Real-time sync: ${tableName} ${payload.eventType.toLowerCase()}ed`);
            }
          }
        )
        .subscribe((status) => {
          console.log(`Real-time subscription status for ${tableName}:`, status);
        });

      openRealtimeSubscriptions.set(tableName, channel);
      channels.push(channel);
    });

    return () => {
      console.log('Cleaning up enhanced real-time subscriptions...');
      channels.forEach(channel => {
        openRealtimeSubscriptions.forEach((ch, key) => {
          if (ch === channel) openRealtimeSubscriptions.delete(key);
        });
        supabase.removeChannel(channel);
      });
    };
  }, [enableRealtime, queryClient]);

  // Connection status monitoring
  const checkConnectionStatus = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('kumiai').select('id').limit(1);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Connection check failed:', error);
      return false;
    }
  }, []);

  // Enhanced auto-refresh mechanism with connection monitoring
  useEffect(() => {
    if (!autoRefreshInterval) return;

    console.log(`Setting up enhanced auto-refresh every ${autoRefreshInterval}ms`);
    
    const interval = setInterval(async () => {
      console.log('Auto-refreshing data with connection check...');
      
      if (isRefreshingRef.current) {
        console.log('Auto-refresh skipped to prevent overlap');
        return;
      }
      isRefreshingRef.current = true;
      try {
        // Check connection status before refreshing
        const isConnected = await checkConnectionStatus();
        if (isConnected) {
          invalidateAllRelatedQueries();
        } else {
          console.warn('Connection check failed, skipping auto-refresh');
          handleSyncError(new Error('Connection lost'), 'auto-refresh');
        }
      } finally {
        isRefreshingRef.current = false;
      }
    }, autoRefreshInterval);

    return () => {
      clearInterval(interval);
    };
  }, [autoRefreshInterval, invalidateAllRelatedQueries, checkConnectionStatus, handleSyncError]);

  // Manual sync functions
  const syncAll = useCallback(async () => {
    console.log('Manual sync triggered...');
    try {
      invalidateAllRelatedQueries();
      toast({
        title: "Sync Complete",
        description: "All data has been refreshed successfully.",
      });
    } catch (error) {
      handleSyncError(error as Error, 'manual sync');
    }
  }, [invalidateAllRelatedQueries, toast, handleSyncError]);

  const syncTable = useCallback(async (tableName: string) => {
    console.log(`Manual sync for table ${tableName}...`);
    try {
      queryClient.invalidateQueries({ queryKey: [tableName] });
      queryClient.invalidateQueries({ queryKey: [`dashboard-${tableName}`] });
      
      toast({
        title: "Sync Complete",
        description: `${tableName} data has been refreshed.`,
      });
    } catch (error) {
      handleSyncError(error as Error, `${tableName} sync`);
    }
  }, [queryClient, toast, handleSyncError]);

  return {
    syncAll,
    syncTable,
    invalidateAllRelatedQueries,
    checkConnectionStatus,
    isRealtimeEnabled: enableRealtime,
    // Enhanced sync methods
    syncAllWithStatus: async () => {
      const isConnected = await checkConnectionStatus();
      if (isConnected) {
        return syncAll();
      } else {
        throw new Error('Cannot sync: connection lost');
      }
    },
  };
}