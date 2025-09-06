import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface PerformanceMetrics {
  memoryUsage: {
    used: number;
    total: number;
    percentage: number;
  };
  queryMetrics: {
    totalQueries: number;
    cachedQueries: number;
    staleTimes: Record<string, number>;
    errorRate: number;
  };
  networkMetrics: {
    totalRequests: number;
    averageResponseTime: number;
    failedRequests: number;
    successRate: number;
  };
  renderMetrics: {
    renderCount: number;
    averageRenderTime: number;
    slowRenders: number;
  };
}

export function usePerformanceMetrics(options: { 
  enabled?: boolean; 
  interval?: number; 
  trackRenders?: boolean;
} = {}) {
  const { enabled = true, interval = 5000, trackRenders = true } = options;
  const queryClient = useQueryClient();
  
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    memoryUsage: { used: 0, total: 0, percentage: 0 },
    queryMetrics: { totalQueries: 0, cachedQueries: 0, staleTimes: {}, errorRate: 0 },
    networkMetrics: { totalRequests: 0, averageResponseTime: 0, failedRequests: 0, successRate: 0 },
    renderMetrics: { renderCount: 0, averageRenderTime: 0, slowRenders: 0 },
  });

  const networkMetricsRef = useRef({
    requests: [] as Array<{ timestamp: number; duration: number; success: boolean }>,
    totalRequests: 0,
    failedRequests: 0,
  });

  const renderMetricsRef = useRef({
    renders: [] as Array<{ timestamp: number; duration: number }>,
    renderCount: 0,
    totalRenderTime: 0,
  });

  // Track memory usage
  const measureMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: Math.round(memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(memory.totalJSHeapSize / 1024 / 1024),
        percentage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100),
      };
    }
    return { used: 0, total: 0, percentage: 0 };
  }, []);

  // Track query cache metrics
  const measureQueryMetrics = useCallback(() => {
    const cache = queryClient.getQueryCache();
    const queries = cache.getAll();
    
    const totalQueries = queries.length;
    const cachedQueries = queries.filter(q => q.state.data !== undefined).length;
    const errorRate = queries.length > 0 
      ? (queries.filter(q => q.state.error !== null).length / queries.length) * 100 
      : 0;

    const staleTimes: Record<string, number> = {};
    queries.forEach(query => {
      const key = JSON.stringify(query.queryKey);
      const staleTime = (query.options as any)?.staleTime || 0;
      staleTimes[key] = staleTime;
    });

    return {
      totalQueries,
      cachedQueries,
      staleTimes,
      errorRate: Math.round(errorRate * 100) / 100,
    };
  }, [queryClient]);

  // Track network performance
  const trackNetworkRequest = useCallback((duration: number, success: boolean) => {
    const timestamp = Date.now();
    networkMetricsRef.current.requests.push({ timestamp, duration, success });
    networkMetricsRef.current.totalRequests++;
    
    if (!success) {
      networkMetricsRef.current.failedRequests++;
    }

    // Keep only last 100 requests
    if (networkMetricsRef.current.requests.length > 100) {
      networkMetricsRef.current.requests = networkMetricsRef.current.requests.slice(-100);
    }
  }, []);

  // Calculate network metrics
  const calculateNetworkMetrics = useCallback(() => {
    const { requests, totalRequests, failedRequests } = networkMetricsRef.current;
    
    if (requests.length === 0) {
      return {
        totalRequests,
        averageResponseTime: 0,
        failedRequests,
        successRate: 0,
      };
    }

    const averageResponseTime = Math.round(
      requests.reduce((sum, req) => sum + req.duration, 0) / requests.length
    );

    const successRate = Math.round(
      ((totalRequests - failedRequests) / totalRequests) * 100 * 100
    ) / 100;

    return {
      totalRequests,
      averageResponseTime,
      failedRequests,
      successRate,
    };
  }, []);

  // Track render performance
  const trackRender = useCallback((duration: number) => {
    if (!trackRenders) return;

    const timestamp = Date.now();
    renderMetricsRef.current.renders.push({ timestamp, duration });
    renderMetricsRef.current.renderCount++;
    renderMetricsRef.current.totalRenderTime += duration;

    // Keep only last 50 renders
    if (renderMetricsRef.current.renders.length > 50) {
      renderMetricsRef.current.renders = renderMetricsRef.current.renders.slice(-50);
    }
  }, [trackRenders]);

  // Calculate render metrics
  const calculateRenderMetrics = useCallback(() => {
    const { renders, renderCount, totalRenderTime } = renderMetricsRef.current;
    
    const averageRenderTime = renderCount > 0 
      ? Math.round((totalRenderTime / renderCount) * 100) / 100
      : 0;

    const slowRenders = renders.filter(render => render.duration > 16).length; // > 16ms is slow

    return {
      renderCount,
      averageRenderTime,
      slowRenders,
    };
  }, []);

  // Update all metrics
  const updateMetrics = useCallback(() => {
    if (!enabled) return;

    setMetrics({
      memoryUsage: measureMemoryUsage(),
      queryMetrics: measureQueryMetrics(),
      networkMetrics: calculateNetworkMetrics(),
      renderMetrics: calculateRenderMetrics(),
    });
  }, [enabled, measureMemoryUsage, measureQueryMetrics, calculateNetworkMetrics, calculateRenderMetrics]);

  // Set up periodic updates
  useEffect(() => {
    if (!enabled) return;

    const intervalId = setInterval(updateMetrics, interval);
    updateMetrics(); // Initial update

    return () => clearInterval(intervalId);
  }, [enabled, interval, updateMetrics]);

  // Performance debugging helpers
  const getPerformanceReport = useCallback(() => {
    const report = {
      timestamp: new Date().toISOString(),
      metrics,
      recommendations: [] as string[],
    };

    // Generate recommendations
    if (metrics.memoryUsage.percentage > 80) {
      report.recommendations.push('Memory usage is high. Consider implementing data pagination or cleanup.');
    }

    if (metrics.queryMetrics.errorRate > 10) {
      report.recommendations.push('Query error rate is high. Check network connectivity and error handling.');
    }

    if (metrics.networkMetrics.averageResponseTime > 2000) {
      report.recommendations.push('Network response time is slow. Consider optimizing queries or implementing caching.');
    }

    if (metrics.renderMetrics.slowRenders > 10) {
      report.recommendations.push('Multiple slow renders detected. Consider optimizing component performance.');
    }

    return report;
  }, [metrics]);

  // Reset metrics
  const resetMetrics = useCallback(() => {
    networkMetricsRef.current = {
      requests: [],
      totalRequests: 0,
      failedRequests: 0,
    };
    
    renderMetricsRef.current = {
      renders: [],
      renderCount: 0,
      totalRenderTime: 0,
    };

    updateMetrics();
  }, [updateMetrics]);

  return {
    metrics,
    trackNetworkRequest,
    trackRender,
    updateMetrics,
    getPerformanceReport,
    resetMetrics,
    isEnabled: enabled,
  };
}
