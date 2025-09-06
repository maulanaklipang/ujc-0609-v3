import { useQuery } from '@tanstack/react-query';
import { dataQualityService, DataQualityMetrics } from '@/services/dataQualityService';
import { useAuth } from '@/hooks/useAuth';

export function useDataQuality() {
  const { user, session } = useAuth();
  
  return useQuery({
    queryKey: ['data-quality-metrics'],
    queryFn: async (): Promise<DataQualityMetrics | null> => {
      return await dataQualityService.getDataQualityMetrics();
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export function useIncompleteRecords() {
  const { user, session } = useAuth();
  
  return useQuery({
    queryKey: ['incomplete-records'],
    queryFn: async () => {
      return await dataQualityService.identifyIncompleteRecords();
    },
    enabled: !!user && !!session,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: false,
  });
}