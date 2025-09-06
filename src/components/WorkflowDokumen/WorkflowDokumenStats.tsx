import React from 'react';
import { StatsCard } from '@/components/StatsCard';
import { FileText, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { WorkflowDokumenService } from '@/services/workflowDokumenService';

export function WorkflowDokumenStats() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['workflow-stats'],
    queryFn: WorkflowDokumenService.getWorkflowStats
  });

  const defaultStats = {
    totalSiswaMagang: 0,
    dokumenSelesai: 0,
    dokumenInProgress: 0,
    dokumenBelumDikerjakan: 0
  };

  const displayStats = stats || defaultStats;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatsCard
        title="Jumlah Siswa Magang"
        value={displayStats.totalSiswaMagang.toString()}
        icon={FileText}
        className="bg-gradient-to-br from-blue-500 to-blue-600"
      />
      <StatsCard
        title="Dokumen Selesai"
        value={displayStats.dokumenSelesai.toString()}
        icon={CheckCircle}
        className="bg-gradient-to-br from-emerald-500 to-emerald-600"
      />
      <StatsCard
        title="Dokumen In Progress"
        value={displayStats.dokumenInProgress.toString()}
        icon={Clock}
        className="bg-gradient-to-br from-amber-500 to-amber-600"
      />
      <StatsCard
        title="Dokumen Belum Dikerjakan"
        value={displayStats.dokumenBelumDikerjakan.toString()}
        icon={AlertCircle}
        className="bg-gradient-to-br from-slate-500 to-slate-600"
      />
    </div>
  );
}