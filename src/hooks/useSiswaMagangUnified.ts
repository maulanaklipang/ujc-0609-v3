import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { siswaMagangDataService } from '@/services/siswaMagangDataService';
import { siswaMagangStatsService } from '@/services/siswaMagangStatsService';
import { siswaMagangRealtimeService } from '@/services/siswaMagangRealtimeService';
import { siswaMagangService } from '@/services/siswaMagangService';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import type { SiswaMagang, CreateSiswaMagangData, UpdateSiswaMagangData } from '@/types/siswaMagang';

// Unified query keys
const SISWA_MAGANG_DATA_KEY = 'siswa-magang-unified';
const SISWA_MAGANG_STATS_KEY = 'siswa-magang-stats-unified';

interface UseSiswaMagangUnifiedOptions {
  mode?: 'core' | 'full'; // core = fast list view, full = detailed view
  initialLimit?: number;
  enableRealtime?: boolean;
  enableStats?: boolean;
  search?: string;
  statusFilter?: string;
  programFilter?: string;
  kumiaiFilter?: string;
}

export function useSiswaMagangUnified(options: UseSiswaMagangUnifiedOptions = {}) {
  const { toast } = useToast();
  const { user, session } = useAuth();
  const queryClient = useQueryClient();
  
  const {
    mode = 'full',
    initialLimit = 50,
    enableRealtime = true,
    enableStats = true,
    search = '',
    statusFilter = '',
    programFilter = '',
    kumiaiFilter = ''
  } = options;

  // State for pagination and data management
  const [currentPage, setCurrentPage] = useState(0);
  const [allData, setAllData] = useState<SiswaMagang[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [realtimeConnectionId, setRealtimeConnectionId] = useState<string | null>(null);

  // Main data query with optimized service selection
  const {
    data: pageData,
    isLoading,
    error,
    refetch: refetchPage,
  } = useQuery({
    queryKey: [SISWA_MAGANG_DATA_KEY, mode, currentPage, search, statusFilter, programFilter, kumiaiFilter],
    queryFn: async () => {
      console.log('useSiswaMagangUnified: Fetching data with mode:', mode);
      
      const fetchOptions = {
        offset: currentPage * initialLimit,
        limit: initialLimit,
        search: search || undefined,
        statusFilter: statusFilter || undefined,
        programFilter: programFilter || undefined,
        kumiaiFilter: kumiaiFilter || undefined,
      };

      if (mode === 'core') {
        return await siswaMagangDataService.fetchCore(fetchOptions);
      } else {
        return await siswaMagangDataService.fetchFull(fetchOptions);
      }
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 30, // 30 seconds
    gcTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
    retryDelay: 1000,
  });

  // Stats query (optional)
  const { data: stats } = useQuery({
    queryKey: [SISWA_MAGANG_STATS_KEY],
    queryFn: () => siswaMagangStatsService.getBasicStats(),
    enabled: !!user && !!session && enableStats,
    staleTime: 1000 * 60, // 1 minute
    gcTime: 1000 * 60 * 10, // 10 minutes
  });

  // Update local state when page data changes
  useEffect(() => {
    if (pageData?.data) {
      if (currentPage === 0) {
        setAllData(pageData.data);
      } else {
        setAllData(prev => [...prev, ...pageData.data]);
      }
      setHasMore(pageData.hasMore);
    }
  }, [pageData, currentPage]);

  // Reset pagination when filters change
  useEffect(() => {
    if (currentPage > 0) {
      setCurrentPage(0);
      setAllData([]);
    }
  }, [search, statusFilter, programFilter, kumiaiFilter]);

  // Realtime subscription setup
  useEffect(() => {
    if (!user || !session || !enableRealtime) {
      return;
    }

    console.log('useSiswaMagangUnified: Setting up unified realtime subscription...');
    
    let debounceTimeout: NodeJS.Timeout;
    
    const connectionId = siswaMagangRealtimeService.subscribe({
      onDataChange: (payload) => {
        console.log('useSiswaMagangUnified: Realtime event received:', payload.eventType);
        
        // Debounce rapid changes
        if (debounceTimeout) {
          clearTimeout(debounceTimeout);
        }
        
        debounceTimeout = setTimeout(() => {
          // Smart invalidation - only invalidate what's needed
          queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_DATA_KEY] });
          
          if (enableStats) {
            queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_STATS_KEY] });
          }
          
          // Reset pagination to show latest data
          setCurrentPage(0);
          setAllData([]);
        }, 1000);
      },
      onStatusChange: (status) => {
        console.log('useSiswaMagangUnified: Connection status:', status);
      },
      enableLogging: true,
      maxRetries: 3,
      retryDelay: 2000,
    });
    
    setRealtimeConnectionId(connectionId);

    return () => {
      console.log('useSiswaMagangUnified: Cleaning up realtime subscription...');
      
      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }
      
      if (connectionId) {
        siswaMagangRealtimeService.unsubscribe(connectionId);
      }
      
      setRealtimeConnectionId(null);
    };
  }, [queryClient, user, session, enableRealtime, enableStats]);

  // Load more data function
  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || isLoading) return;
    
    setIsLoadingMore(true);
    setCurrentPage(prev => prev + 1);
    setIsLoadingMore(false);
  }, [hasMore, isLoadingMore, isLoading]);

  // Manual refresh function
  const refetch = useCallback(async () => {
    console.log('useSiswaMagangUnified: Manual refresh triggered');
    setCurrentPage(0);
    setAllData([]);
    await refetchPage();
    
    if (enableStats) {
      await queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_STATS_KEY] });
    }
  }, [refetchPage, queryClient, enableStats]);

  // Mutations using existing service methods
  const createMutation = useMutation({
    mutationFn: (data: CreateSiswaMagangData) => siswaMagangService.create(data),
    onSuccess: (newData) => {
      // Optimistic update
      setAllData(prev => [newData, ...prev]);
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_DATA_KEY] });
      if (enableStats) {
        queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_STATS_KEY] });
      }
      
      toast({
        title: "Berhasil",
        description: "Siswa magang berhasil ditambahkan",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create siswa magang",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateSiswaMagangData) => siswaMagangService.update(data),
    onSuccess: (updatedData) => {
      // Optimistic update
      setAllData(prev => prev.map(item => 
        item.id === updatedData.id ? updatedData : item
      ));
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_DATA_KEY] });
      if (enableStats) {
        queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_STATS_KEY] });
      }
      
      toast({
        title: "Berhasil",
        description: "Siswa magang berhasil diperbarui",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update siswa magang",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => siswaMagangService.delete(id),
    onSuccess: (_, deletedId) => {
      // Optimistic update
      setAllData(prev => prev.filter(item => item.id !== deletedId));
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_DATA_KEY] });
      if (enableStats) {
        queryClient.invalidateQueries({ queryKey: [SISWA_MAGANG_STATS_KEY] });
      }
      
      toast({
        title: "Berhasil",
        description: "Siswa magang berhasil dihapus",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete siswa magang",
        variant: "destructive",
      });
    },
  });

  // Connection status
  const connectionStatus = useMemo(() => {
    if (!realtimeConnectionId) return { isConnected: false, retryCount: 0 };
    return siswaMagangRealtimeService.getConnectionStatus(realtimeConnectionId) || 
           { isConnected: false, retryCount: 0 };
  }, [realtimeConnectionId]);

  return {
    // Data
    siswaMagang: allData,
    stats: stats || { total: 0, aktif: 0, selesai: 0, cuti: 0, dipulangkan: 0 },
    
    // Loading states
    isLoading: isLoading && currentPage === 0,
    isLoadingMore,
    error,
    
    // Pagination
    hasMore,
    currentPage,
    totalCount: pageData?.count || 0,
    loadMore,
    
    // Actions
    refetch,
    createSiswaMagang: createMutation.mutateAsync,
    updateSiswaMagang: updateMutation.mutateAsync,
    deleteSiswaMagang: deleteMutation.mutateAsync,
    
    // Mutation states
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    
    // Realtime connection status
    connectionStatus,
  };
}

// Individual record hook for detail views
export function useSiswaMagangById(id: string) {
  const { user, session } = useAuth();
  
  return useQuery({
    queryKey: [SISWA_MAGANG_DATA_KEY, 'byId', id],
    queryFn: () => siswaMagangDataService.fetchById(id),
    enabled: !!user && !!session && !!id,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    retry: 2,
  });
}