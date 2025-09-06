import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Eye, FileText, Calendar } from 'lucide-react';
import { useWorkflowOverview } from '@/hooks/workflow/useWorkflowOverview';

interface WorkflowDokumenTableProps {
  searchTerm: string;
  statusFilter: string;
  onSelectSiswa: (siswaId: string) => void;
}

export function WorkflowDokumenTable({
  searchTerm,
  statusFilter,
  onSelectSiswa
}: WorkflowDokumenTableProps) {
  const { siswaWorkflows, isLoading } = useWorkflowOverview();
  
  // Filter the data based on search and status filters
  const filteredData = (siswaWorkflows || []).filter(siswa => {
    const matchesSearch = !searchTerm || 
      siswa.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      siswa.perusahaan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      siswa.program.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || siswa.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      'not_started': { variant: 'secondary' as const, label: 'Belum Dimulai' },
      'in_progress': { variant: 'default' as const, label: 'Dalam Proses' },
      'completed': { variant: 'outline' as const, label: 'Selesai' },
      'pending_review': { variant: 'destructive' as const, label: 'Pending Review' }
    };
    
    const statusInfo = variants[status as keyof typeof variants] || variants.not_started;
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!filteredData || filteredData.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Tidak ada data workflow</h3>
          <p className="text-muted-foreground">
            {siswaWorkflows?.length === 0 
              ? 'Belum ada siswa magang yang terdaftar dalam sistem.'
              : 'Tidak ditemukan data yang sesuai dengan filter pencarian.'
            }
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {filteredData.map((siswa) => (
        <Card key={siswa.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{siswa.nama}</h3>
                  {getStatusBadge(siswa.status)}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                  <div>Perusahaan: {siswa.perusahaan}</div>
                  <div>Program: {siswa.program}</div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Progress Dokumen</span>
                    <span>{siswa.selesaiDokumen}/{siswa.totalDokumen} selesai</span>
                  </div>
                  <Progress value={siswa.progress} className="h-2" />
                </div>

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Last update: {siswa.lastUpdated}
                  </div>
                  <div className="flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {siswa.totalDokumen} dokumen
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectSiswa(siswa.id)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Detail Workflow
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}