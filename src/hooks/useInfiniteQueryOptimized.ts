import { useInfiniteQuery, InfiniteData } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

interface OptimizedInfiniteQueryOptions<T> {
  queryKey: unknown[];
  queryFn: (params: { pageParam: number }) => Promise<{ data: T[]; nextCursor?: number; hasMore: boolean }>;
  enabled?: boolean;
  pageSize?: number;
  staleTime?: number;
  gcTime?: number;
  prefetchPages?: number;
  maxPages?: number;
}

export function useInfiniteQueryOptimized<T>({
  queryKey,
  queryFn,
  enabled = true,
  pageSize = 50,
  staleTime = 30000,
  gcTime = 300000,
  prefetchPages = 2,
  maxPages = 20,
}: OptimizedInfiniteQueryOptions<T>) {
  
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam = 0 }) => queryFn({ pageParam }),
    getNextPageParam: (lastPage) => lastPage.hasMore ? (lastPage.nextCursor ?? 0) + 1 : undefined,
    enabled,
    staleTime,
    gcTime,
    initialPageParam: 0,
    // Performance optimizations
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    // Memory management
    maxPages,
  });

  // Flatten all pages into single array
  const flatData = useMemo(() => {
    return query.data?.pages.flatMap(page => page.data) ?? [];
  }, [query.data]);

  // Enhanced loading more function with deduplication
  const loadMore = useCallback(async () => {
    if (!query.hasNextPage || query.isFetchingNextPage) return;
    
    try {
      await query.fetchNextPage();
    } catch (error) {
      console.error('Error loading more data:', error);
    }
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

  // Prefetch next pages intelligently
  const prefetchNext = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      // Prefetch in background without blocking UI
      setTimeout(() => {
        for (let i = 0; i < prefetchPages; i++) {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            query.fetchNextPage();
          }
        }
      }, 100);
    }
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage, prefetchPages]);

  // Memory cleanup
  const cleanup = useCallback(() => {
    // Remove old pages if we exceed maxPages
    if (query.data && query.data.pages.length > maxPages) {
      const pagesToKeep = Math.floor(maxPages / 2);
      query.data.pages = query.data.pages.slice(-pagesToKeep);
    }
  }, [query.data, maxPages]);

  return {
    data: flatData,
    flatData,
    pages: query.data?.pages ?? [],
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasMore: query.hasNextPage,
    isLoadingMore: query.isFetchingNextPage,
    loadMore,
    prefetchNext,
    cleanup,
    refetch: query.refetch,
    // Performance metrics
    totalItems: flatData.length,
    totalPages: query.data?.pages.length ?? 0,
    canLoadMore: query.hasNextPage && !query.isFetchingNextPage,
  };
}