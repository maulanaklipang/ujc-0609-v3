import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, Search, Users, UserCheck, UserX, Clock } from "lucide-react";
import { JobOrder } from '@/types/jobOrder';
import { useJobOrderPeserta } from '@/hooks/useJobOrderPeserta';
import { useSiswa } from '@/hooks/useSiswa';
import { useToast } from '@/hooks/use-toast';

interface JobOrderDataPesertaTabProps {
  jobOrder: JobOrder;
}

export function JobOrderDataPesertaTab({ jobOrder }: JobOrderDataPesertaTabProps) {
  const { toast } = useToast();
  const { siswa } = useSiswa();
  const { 
    peserta, 
    isLoading: isLoadingPeserta, 
    addPeserta, 
    updatePeserta, 
    isAddingPeserta,
    isUpdatingPeserta 
  } = useJobOrderPeserta(jobOrder.id);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSiswa, setSelectedSiswa] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  console.log('JobOrderDataPesertaTab - Current state:', {
    jobOrderId: jobOrder.id,
    pesertaCount: peserta?.length || 0,
    isLoadingPeserta,
    siswaCount: siswa?.length || 0,
    selectedSiswaCount: selectedSiswa.length
  });

  // Get available siswa (not yet in this job order)
  const availableSiswa = (siswa || []).filter(s => 
    !peserta?.some(p => p.siswa_id === s.id) &&
    (searchTerm === '' || 
     s.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
     s.nik.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Filter current participants based on status
  const filteredPeserta = peserta?.filter(p => 
    statusFilter === 'all' || p.status === statusFilter
  ) || [];

  const handleAddPeserta = () => {
    if (selectedSiswa.length === 0) {
      toast({
        title: "Error",
        description: "Pilih minimal satu siswa untuk ditambahkan",
        variant: "destructive",
      });
      return;
    }

    console.log('Adding participants:', selectedSiswa);
    addPeserta({ 
      siswa_ids: selectedSiswa, 
      job_order_id: jobOrder.id 
    });
    setSelectedSiswa([]);
  };

  const handleUpdateStatus = (participantId: string, newStatus: string, keterangan: string = '') => {
    console.log('Updating participant status:', participantId, newStatus, keterangan);
    updatePeserta({ id: participantId, status: newStatus, keterangan });
  };

  const handleSiswaSelection = (siswaId: string, checked: boolean) => {
    setSelectedSiswa(prev => 
      checked 
        ? [...prev, siswaId]
        : prev.filter(id => id !== siswaId)
    );
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Lulus': return 'default';
      case 'Tidak Lulus': return 'destructive';
      case 'Cadangan': return 'secondary';
      case 'Batal': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Lulus': return <UserCheck className="w-4 h-4" />;
      case 'Tidak Lulus': return <UserX className="w-4 h-4" />;
      case 'Cadangan': return <Clock className="w-4 h-4" />;
      case 'Batal': return <UserX className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  if (isLoadingPeserta) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Memuat data peserta...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Peserta Card */}
        <Card className="flat-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Peserta</p>
                <p className="text-3xl font-bold text-foreground">
                  {peserta?.length || 0}
                </p>
              </div>
              <div className="flat-icon-container bg-primary text-primary-foreground">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lulus Card */}
        <Card className="flat-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Lulus</p>
                <p className="text-3xl font-bold text-foreground">
                  {peserta?.filter(p => p.status === 'Lulus').length || 0}
                </p>
              </div>
              <div className="flat-icon-container bg-success text-success-foreground">
                <UserCheck className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Card */}
        <Card className="flat-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Pending</p>
                <p className="text-3xl font-bold text-foreground">
                  {peserta?.filter(p => p.status === 'Pending').length || 0}
                </p>
              </div>
              <div className="flat-icon-container bg-warning text-warning-foreground">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tidak Lulus Card */}
        <Card className="flat-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Tidak Lulus</p>
                <p className="text-3xl font-bold text-foreground">
                  {peserta?.filter(p => p.status === 'Tidak Lulus').length || 0}
                </p>
              </div>
              <div className="flat-icon-container bg-destructive text-destructive-foreground">
                <UserX className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Participants Section */}
      <Card className="flat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="flat-icon-container bg-accent text-accent-foreground">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl font-bold text-foreground">Tambah Peserta Baru</div>
              <div className="text-muted-foreground text-sm font-normal">Pilih siswa untuk ditambahkan ke job order</div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search" className="text-sm font-medium text-foreground">Cari Siswa</Label>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Cari berdasarkan nama atau NIK..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex items-end">
              <Button 
                onClick={handleAddPeserta}
                disabled={selectedSiswa.length === 0 || isAddingPeserta}
                className="px-6"
              >
                {isAddingPeserta ? 'Menambahkan...' : `Tambah (${selectedSiswa.length})`}
              </Button>
            </div>
          </div>

          {availableSiswa.length > 0 ? (
            <div className="border border-border rounded-lg max-h-80 overflow-y-auto bg-muted/20">
              <div className="space-y-1 p-4">
                {availableSiswa.map((s) => (
                  <div key={s.id} className="flex items-center space-x-4 p-3 hover:bg-muted/30 rounded-lg cursor-pointer border border-transparent hover:border-border">
                    <input
                      type="checkbox"
                      id={`siswa-${s.id}`}
                      checked={selectedSiswa.includes(s.id)}
                      onChange={(e) => handleSiswaSelection(s.id, e.target.checked)}
                      className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                    />
                    <label htmlFor={`siswa-${s.id}`} className="flex-1 cursor-pointer">
                      <div className="font-medium text-foreground">{s.nama}</div>
                      <div className="text-sm text-muted-foreground">NIK: {s.nik}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-border">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p className="font-medium">
                {searchTerm ? 'Tidak ada siswa yang sesuai dengan pencarian' : 'Semua siswa sudah terdaftar dalam job order ini'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Participants List Section */}
      <Card className="flat-card">
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flat-icon-container bg-primary text-primary-foreground">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-foreground">
                  Daftar Peserta ({filteredPeserta.length})
                </CardTitle>
                <p className="text-muted-foreground text-sm font-normal">Kelola status dan data peserta</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Lulus">Lulus</SelectItem>
                  <SelectItem value="Tidak Lulus">Tidak Lulus</SelectItem>
                  <SelectItem value="Cadangan">Cadangan</SelectItem>
                  <SelectItem value="Batal">Batal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {filteredPeserta.length > 0 ? (
            <div className="space-y-4">
              {filteredPeserta.map((participant) => (
                <div key={participant.id} className="border border-border rounded-lg p-6 bg-card hover:bg-muted/30 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                        <h3 className="text-xl font-bold text-foreground">
                          {participant.siswa?.nama || 'Nama tidak tersedia'}
                        </h3>
                        <Badge 
                          variant={getStatusBadgeVariant(participant.status || 'Pending')}
                          className="w-fit"
                        >
                          <div className="flex items-center gap-2">
                            {getStatusIcon(participant.status || 'Pending')}
                            {participant.status || 'Pending'}
                          </div>
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">NIK</span>
                          <p className="font-medium text-foreground">{participant.siswa?.nik || '-'}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Tanggal Lahir</span>
                          <p className="font-medium text-foreground">
                            {participant.siswa?.tanggal_lahir 
                              ? new Date(participant.siswa.tanggal_lahir).toLocaleDateString('id-ID')
                              : '-'
                            }
                          </p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</span>
                          <p className="font-medium text-foreground">{participant.siswa?.email || '-'}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Telepon</span>
                          <p className="font-medium text-foreground">{participant.siswa?.telepon || '-'}</p>
                        </div>
                      </div>
                      
                      {participant.keterangan && (
                        <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border">
                          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Keterangan</span>
                          <p className="text-sm text-foreground mt-1 leading-relaxed">{participant.keterangan}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-shrink-0">
                      <Select
                        value={participant.status || 'Pending'}
                        onValueChange={(value) => handleUpdateStatus(participant.id, value, participant.keterangan || '')}
                        disabled={isUpdatingPeserta}
                      >
                        <SelectTrigger className="w-44">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Lulus">Lulus</SelectItem>
                          <SelectItem value="Tidak Lulus">Tidak Lulus</SelectItem>
                          <SelectItem value="Cadangan">Cadangan</SelectItem>
                          <SelectItem value="Batal">Batal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="p-6 bg-muted/20 rounded-lg border border-border inline-block">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-lg font-medium text-muted-foreground">
                  {statusFilter === 'all' 
                    ? 'Belum ada peserta terdaftar dalam job order ini'
                    : `Tidak ada peserta dengan status ${statusFilter}`
                  }
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
