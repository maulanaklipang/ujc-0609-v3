import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';

interface DeduplicationManager {
  pendingQueries: Map<string, Promise<any>>;
  lastRequestTime: Map<string, number>;
}

const deduplicationManager: DeduplicationManager = {
  pendingQueries: new Map(),
  lastRequestTime: new Map(),
};

export function useQueryDeduplication() {
  const queryClient = useQueryClient();
  const metricsRef = useRef({
    totalRequests: 0,
    deduplicatedRequests: 0,
    cacheHits: 0,
  });

  // Generate unique key for deduplication
  const generateKey = useCallback((queryKey: unknown[], params?: Record<string, any>) => {
    return JSON.stringify({ queryKey, params });
  }, []);

  // Check if query should be deduplicated
  const shouldDeduplicate = useCallback((key: string, minInterval = 1000) => {
    const lastRequest = deduplicationManager.lastRequestTime.get(key);
    const now = Date.now();
    
    if (lastRequest && now - lastRequest < minInterval) {
      return true;
    }
    
    deduplicationManager.lastRequestTime.set(key, now);
    return false;
  }, []);

  // Deduplicated query function
  const deduplicatedQuery = useCallback(async <T>(
    queryKey: unknown[],
    queryFn: () => Promise<T>,
    options: { minInterval?: number; useCache?: boolean } = {}
  ): Promise<T> => {
    const { minInterval = 1000, useCache = true } = options;
    const key = generateKey(queryKey);
    
    metricsRef.current.totalRequests++;

    // Check cache first if enabled
    if (useCache) {
      const cachedData = queryClient.getQueryData(queryKey);
      if (cachedData) {
        metricsRef.current.cacheHits++;
        return cachedData as T;
      }
    }

    // Check if query is already pending
    const pendingQuery = deduplicationManager.pendingQueries.get(key);
    if (pendingQuery) {
      metricsRef.current.deduplicatedRequests++;
      return pendingQuery;
    }

    // Check if we should deduplicate based on time
    if (shouldDeduplicate(key, minInterval)) {
      metricsRef.current.deduplicatedRequests++;
      const cachedData = queryClient.getQueryData(queryKey);
      if (cachedData) {
        return cachedData as T;
      }
    }

    // Execute new query
    const queryPromise = queryFn();
    deduplicationManager.pendingQueries.set(key, queryPromise);

    try {
      const result = await queryPromise;
      deduplicationManager.pendingQueries.delete(key);
      return result;
    } catch (error) {
      deduplicationManager.pendingQueries.delete(key);
      throw error;
    }
  }, [queryClient, generateKey, shouldDeduplicate]);

  // Batch multiple queries
  const batchQueries = useCallback(async <T>(
    queries: Array<{
      queryKey: unknown[];
      queryFn: () => Promise<T>;
      options?: { minInterval?: number; useCache?: boolean };
    }>
  ): Promise<T[]> => {
    const promises = queries.map(({ queryKey, queryFn, options }) =>
      deduplicatedQuery(queryKey, queryFn, options)
    );
    
    return Promise.all(promises);
  }, [deduplicatedQuery]);

  // Clear deduplication cache
  const clearDeduplicationCache = useCallback(() => {
    deduplicationManager.pendingQueries.clear();
    deduplicationManager.lastRequestTime.clear();
  }, []);

  // Get metrics
  const getMetrics = useCallback(() => {
    const metrics = metricsRef.current;
    return {
      ...metrics,
      deduplicationRate: metrics.totalRequests > 0 
        ? (metrics.deduplicatedRequests / metrics.totalRequests) * 100 
        : 0,
      cacheHitRate: metrics.totalRequests > 0 
        ? (metrics.cacheHits / metrics.totalRequests) * 100 
        : 0,
    };
  }, []);

  return {
    deduplicatedQuery,
    batchQueries,
    clearDeduplicationCache,
    getMetrics,
    shouldDeduplicate,
  };
}