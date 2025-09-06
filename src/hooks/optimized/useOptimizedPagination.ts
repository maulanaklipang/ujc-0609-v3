import { useState, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { siswaMagangLightweightService } from '@/services/siswaMagangLightweightService';

interface OptimizedPaginationOptions {
  initialLimit?: number;
  prefetchPages?: number;
  maxCachedPages?: number;
}

interface PaginationState {
  currentPage: number;
  totalCount: number;
  hasMore: boolean;
  isLoadingMore: boolean;
}

interface OptimizedPaginationResult extends PaginationState {
  loadNextPage: () => Promise<void>;
  resetPagination: () => void;
  prefetchNext: () => void;
}

export function useOptimizedPagination(
  queryKey: string[],
  fetchOptions: any,
  options: OptimizedPaginationOptions = {}
): OptimizedPaginationResult {
  const queryClient = useQueryClient();
  const {
    initialLimit = 20,
    prefetchPages = 2,
    maxCachedPages = 10
  } = options;

  const [state, setState] = useState<PaginationState>({
    currentPage: 0,
    totalCount: 0,
    hasMore: true,
    isLoadingMore: false
  });

  // Load next page
  const loadNextPage = useCallback(async () => {
    if (state.isLoadingMore || !state.hasMore) return;

    console.log('useOptimizedPagination: Loading page', state.currentPage + 1);
    setState(prev => ({ ...prev, isLoadingMore: true }));

    try {
      const nextOffset = (state.currentPage + 1) * initialLimit;
      
      // Use lightweight service for pagination
      const result = await siswaMagangLightweightService.fetchEssential({
        ...fetchOptions,
        offset: nextOffset,
        limit: initialLimit
      });

      // Update query cache with new page data
      const newPageKey = [...queryKey, 'page', state.currentPage + 1];
      queryClient.setQueryData(newPageKey, result);

      setState(prev => ({
        ...prev,
        currentPage: prev.currentPage + 1,
        totalCount: result.count,
        hasMore: result.hasMore,
        isLoadingMore: false
      }));

      // Prefetch next pages if available
      if (result.hasMore) {
        for (let i = 1; i <= prefetchPages; i++) {
          const prefetchOffset = nextOffset + (i * initialLimit);
          if (prefetchOffset < result.count) {
            siswaMagangLightweightService.prefetchNextPage(fetchOptions, prefetchOffset);
          }
        }
      }

      // Cleanup old pages if we exceed max cached pages
      if (state.currentPage >= maxCachedPages) {
        const oldPageKey = [...queryKey, 'page', state.currentPage - maxCachedPages];
        queryClient.removeQueries({ queryKey: oldPageKey });
      }

    } catch (error) {
      console.error('useOptimizedPagination: Load next page failed:', error);
      setState(prev => ({ ...prev, isLoadingMore: false }));
    }
  }, [state, queryKey, fetchOptions, initialLimit, prefetchPages, maxCachedPages, queryClient]);

  // Reset pagination
  const resetPagination = useCallback(() => {
    console.log('useOptimizedPagination: Resetting pagination');
    setState({
      currentPage: 0,
      totalCount: 0,
      hasMore: true,
      isLoadingMore: false
    });

    // Clear paginated query cache
    queryClient.removeQueries({ 
      queryKey: [...queryKey, 'page'],
      exact: false 
    });
  }, [queryKey, queryClient]);

  // Prefetch next page in background
  const prefetchNext = useCallback(() => {
    if (state.hasMore && !state.isLoadingMore) {
      const nextOffset = (state.currentPage + 1) * initialLimit;
      siswaMagangLightweightService.prefetchNextPage(fetchOptions, nextOffset);
    }
  }, [state, fetchOptions, initialLimit]);

  // Auto-prefetch when approaching end of current data
  useEffect(() => {
    // Prefetch when we're 2 pages away from the end
    const shouldPrefetch = state.hasMore && 
                          !state.isLoadingMore && 
                          state.currentPage > 0;
    
    if (shouldPrefetch) {
      const timeoutId = setTimeout(prefetchNext, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [state.currentPage, state.hasMore, state.isLoadingMore, prefetchNext]);

  return {
    ...state,
    loadNextPage,
    resetPagination,
    prefetchNext
  };
}