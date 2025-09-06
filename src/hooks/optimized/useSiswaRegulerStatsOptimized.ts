import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { siswaMagangLightweightService } from '@/services/siswaMagangLightweightService';

interface SiswaRegulerStats {
  total: number;
  aktif: number;
  selesai: number;
  cuti: number;
  dipulangkan: number;
  loaded: number;
  hasMore: boolean;
}

export function useSiswaRegulerStatsOptimized(loadedCount: number, hasMore: boolean): SiswaRegulerStats {
  const { user, session } = useAuth();

  const { data: basicStats } = useQuery({
    queryKey: ['siswa-magang-stats-optimized'],
    queryFn: () => siswaMagangLightweightService.fetchStats(),
    enabled: !!user && !!session,
    staleTime: 1000 * 60 * 2, // 2 minutes for stats
    gcTime: 1000 * 60 * 5, // 5 minutes
    retry: 2,
  });

  return {
    total: basicStats?.total || 0,
    aktif: basicStats?.aktif || 0,
    selesai: basicStats?.selesai || 0,
    cuti: basicStats?.cuti || 0,
    dipulangkan: basicStats?.dipulangkan || 0,
    loaded: loadedCount,
    hasMore
  };
}