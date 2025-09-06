import { supabase } from '@/integrations/supabase/client';

interface SiswaMagangStats {
  total: number;
  aktif: number;
  selesai: number;
  cuti: number;
  dipulangkan: number;
}

interface StatusDistribution {
  status: string;
  count: number;
  percentage: number;
}

interface MonthlyStats {
  month: string;
  year: number;
  total: number;
  aktif: number;
  selesai: number;
}

export const siswaMagangStatsService = {
  // Fast stats calculation
  async getBasicStats(): Promise<SiswaMagangStats> {
    console.log('SiswaMagangStatsService: Fetching basic stats...');
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select('status_magang');
      
      if (error) {
        console.error('SiswaMagangStatsService: Basic stats error:', error);
        throw new Error(`Failed to fetch basic stats: ${error.message}`);
      }

      if (!data) {
        return { total: 0, aktif: 0, selesai: 0, cuti: 0, dipulangkan: 0 };
      }

      const stats = data.reduce((acc, item) => {
        acc.total++;
        switch (item.status_magang) {
          case 'Aktif':
            acc.aktif++;
            break;
          case 'Selesai':
            acc.selesai++;
            break;
          case 'Cuti':
            acc.cuti++;
            break;
          case 'Dipulangkan':
            acc.dipulangkan++;
            break;
        }
        return acc;
      }, { total: 0, aktif: 0, selesai: 0, cuti: 0, dipulangkan: 0 });

      console.log('SiswaMagangStatsService: Basic stats calculated:', stats);
      return stats;
      
    } catch (error) {
      console.error('SiswaMagangStatsService: Basic stats failed:', error);
      throw error;
    }
  },

  // Status distribution with percentages
  async getStatusDistribution(): Promise<StatusDistribution[]> {
    console.log('SiswaMagangStatsService: Fetching status distribution...');
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select('status_magang');
      
      if (error) {
        throw new Error(`Failed to fetch status distribution: ${error.message}`);
      }

      if (!data || data.length === 0) {
        return [];
      }

      const statusCounts = data.reduce((acc, item) => {
        const status = item.status_magang || 'Unknown';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const total = data.length;
      const distribution = Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
        percentage: Math.round((count / total) * 100 * 100) / 100 // Round to 2 decimal places
      }));

      console.log('SiswaMagangStatsService: Status distribution calculated:', distribution);
      return distribution;
      
    } catch (error) {
      console.error('SiswaMagangStatsService: Status distribution failed:', error);
      throw error;
    }
  },

  // Monthly statistics
  async getMonthlyStats(year?: number): Promise<MonthlyStats[]> {
    console.log('SiswaMagangStatsService: Fetching monthly stats for year:', year);
    
    try {
      let query = supabase
        .from('siswa_magang')
        .select('created_at, status_magang');

      if (year) {
        const startDate = `${year}-01-01`;
        const endDate = `${year}-12-31`;
        query = query
          .gte('created_at', startDate)
          .lte('created_at', endDate);
      }

      const { data, error } = await query;
      
      if (error) {
        throw new Error(`Failed to fetch monthly stats: ${error.message}`);
      }

      if (!data || data.length === 0) {
        return [];
      }

      // Group by month and calculate stats
      const monthlyData = data.reduce((acc, item) => {
        const date = new Date(item.created_at);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!acc[monthKey]) {
          acc[monthKey] = {
            month: date.toLocaleString('default', { month: 'long' }),
            year: date.getFullYear(),
            total: 0,
            aktif: 0,
            selesai: 0
          };
        }
        
        acc[monthKey].total++;
        if (item.status_magang === 'Aktif') {
          acc[monthKey].aktif++;
        } else if (item.status_magang === 'Selesai') {
          acc[monthKey].selesai++;
        }
        
        return acc;
      }, {} as Record<string, MonthlyStats>);

      const monthlyStats = Object.values(monthlyData).sort((a, b) => 
        `${a.year}-${a.month}`.localeCompare(`${b.year}-${b.month}`)
      );

      console.log('SiswaMagangStatsService: Monthly stats calculated:', monthlyStats.length, 'months');
      return monthlyStats;
      
    } catch (error) {
      console.error('SiswaMagangStatsService: Monthly stats failed:', error);
      throw error;
    }
  },

  // Performance metrics
  async getPerformanceMetrics(): Promise<{
    avgProcessingTime: number;
    completionRate: number;
    activeRetentionRate: number;
  }> {
    console.log('SiswaMagangStatsService: Fetching performance metrics...');
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select('status_magang, tanggal_mulai_kerja, tanggal_pulang_kerja, created_at');
      
      if (error) {
        throw new Error(`Failed to fetch performance metrics: ${error.message}`);
      }

      if (!data || data.length === 0) {
        return {
          avgProcessingTime: 0,
          completionRate: 0,
          activeRetentionRate: 0
        };
      }

      const total = data.length;
      const completed = data.filter(item => item.status_magang === 'Selesai').length;
      const active = data.filter(item => item.status_magang === 'Aktif').length;
      
      // Calculate average processing time for completed records
      const completedWithDates = data.filter(item => 
        item.status_magang === 'Selesai' && 
        item.tanggal_mulai_kerja && 
        item.tanggal_pulang_kerja
      );
      
      const avgProcessingTime = completedWithDates.length > 0 
        ? completedWithDates.reduce((acc, item) => {
            const start = new Date(item.tanggal_mulai_kerja);
            const end = new Date(item.tanggal_pulang_kerja);
            const diffDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
            return acc + diffDays;
          }, 0) / completedWithDates.length
        : 0;

      const metrics = {
        avgProcessingTime: Math.round(avgProcessingTime),
        completionRate: Math.round((completed / total) * 100 * 100) / 100,
        activeRetentionRate: Math.round((active / total) * 100 * 100) / 100
      };

      console.log('SiswaMagangStatsService: Performance metrics calculated:', metrics);
      return metrics;
      
    } catch (error) {
      console.error('SiswaMagangStatsService: Performance metrics failed:', error);
      throw error;
    }
  }
};