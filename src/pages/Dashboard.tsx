
import { DashboardCharts } from "@/components/DashboardCharts"
import { SiswaMagangStats } from "@/components/SiswaMagangStats"
import { useCriticalDashboardData, useSecondaryDashboardData, useHeavyDashboardData } from "@/hooks/useDashboardDataOptimized"
import { DashboardHero } from "@/components/Dashboard/DashboardHero"
import { DashboardStatsGrid } from "@/components/Dashboard/DashboardStatsGrid"
import { DashboardLocationDistribution } from "@/components/Dashboard/DashboardLocationDistribution"
import { DashboardActivityFeed } from "@/components/Dashboard/DashboardActivityFeed"
import { AuthRequiredMessage } from "@/components/auth/AuthRequiredMessage"
import { useAuth } from "@/hooks/useAuth"
import { DashboardSkeleton, StatsCardSkeleton, ChartSkeleton } from "@/components/ui/dashboard-skeleton"
import { DashboardErrorFallback, MinimalErrorFallback } from "@/components/dashboard/DashboardErrorFallback"
import { useQueryClient } from "@tanstack/react-query"

export default function Dashboard() {
  const { user, session } = useAuth();
  const queryClient = useQueryClient();
  
  // Progressive data loading
  const critical = useCriticalDashboardData();
  const secondary = useSecondaryDashboardData();
  const heavy = useHeavyDashboardData();

  // Calculate stats from real data with proper fallbacks
  const totalSiswa = critical.siswaStats?.total || 0;
  const totalSiswaMagang = heavy.siswaMagang?.length || 0;
  const totalJobOrder = heavy.jobOrders?.length || 0;

  // Retry functions for error handling
  const retryCritical = () => {
    queryClient.invalidateQueries({ queryKey: ['critical-programs'] });
    queryClient.invalidateQueries({ queryKey: ['critical-siswa-stats'] });
  };

  const retrySecondary = () => {
    queryClient.invalidateQueries({ queryKey: ['secondary-kumiai'] });
    queryClient.invalidateQueries({ queryKey: ['secondary-lpk-mitra'] });
    queryClient.invalidateQueries({ queryKey: ['secondary-perusahaan'] });
  };

  const retryHeavy = () => {
    queryClient.invalidateQueries({ queryKey: ['heavy-siswa-magang'] });
    queryClient.invalidateQueries({ queryKey: ['heavy-job-orders'] });
  };

  // Show auth required message if not authenticated
  if (!user || !session) {
    return (
      <AuthRequiredMessage 
        message="Please log in to access the dashboard" 
        showLoginButton={true} 
      />
    );
  }

  // Show immediate UI as soon as critical data is available
  const showUI = !critical.isLoading || (critical.programs || critical.siswaStats);

  // Show skeleton only if no data is available yet
  if (!showUI) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="space-y-10">
      {/* Hero Section - Always visible */}
      <DashboardHero />

      {/* Main Stats Grid - Show with critical data or skeleton */}
      {critical.isLoading && !critical.programs && !critical.siswaStats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>
      ) : (
        <DashboardStatsGrid
          totalSiswa={totalSiswa}
          totalSiswaMagang={totalSiswaMagang}
          totalJobOrder={totalJobOrder}
        />
      )}

      {/* Charts Section - Progressive loading */}
      {critical.isLoading && !critical.programs ? (
        <div className="grid gap-4 md:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      ) : (
        <DashboardCharts 
          jobOrdersData={heavy.jobOrders || []}
          siswaData={critical.siswaStats?.data || []}
          programData={critical.programs || []}
          siswaMagangData={heavy.siswaMagang || []}
        />
      )}

      {/* Siswa Magang Stats - Show when heavy data loads */}
      {heavy.isLoading && !heavy.siswaMagang ? (
        <ChartSkeleton />
      ) : heavy.siswaMagang && heavy.siswaMagang.length > 0 ? (
        <SiswaMagangStats siswaMagang={heavy.siswaMagang as any} />
      ) : null}

      {/* Location Distribution - Show when heavy data loads */}
      {heavy.isLoading && !heavy.siswaMagang ? (
        <ChartSkeleton />
      ) : heavy.siswaMagang && heavy.siswaMagang.length > 0 ? (
        <DashboardLocationDistribution siswaMagang={heavy.siswaMagang as any} />
      ) : (
        <MinimalErrorFallback onRetry={retryHeavy} />
      )}

      {/* Activity Feed - Show when secondary data loads */}
      {secondary.isLoading && !secondary.kumiai ? (
        <ChartSkeleton />
      ) : (
        <DashboardActivityFeed 
          siswa={critical.siswaStats?.data || []}
          siswaMagang={heavy.siswaMagang || []}
          kumiai={secondary.kumiai || []}
        />
      )}

      {/* Loading indicators for secondary and heavy data */}
      {secondary.isLoading && (
        <div className="text-center text-sm text-muted-foreground">
          Loading additional data...
        </div>
      )}

    </div>
  )
}
