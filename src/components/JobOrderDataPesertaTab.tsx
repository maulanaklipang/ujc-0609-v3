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
    <div className="space-y-8">
      {/* Modern Statistics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {/* Total Peserta Card */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-primary/60 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
          <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Total Peserta</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                    {peserta?.length || 0}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-primary to-primary/80 rounded-xl shadow-lg">
                  <Users className="w-8 h-8 text-primary-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Lulus Card */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-success to-success/60 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
          <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Lulus</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-success to-success/80 bg-clip-text text-transparent">
                    {peserta?.filter(p => p.status === 'Lulus').length || 0}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-success to-success/80 rounded-xl shadow-lg">
                  <UserCheck className="w-8 h-8 text-success-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Card */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-warning to-warning/60 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
          <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Pending</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-warning to-warning/80 bg-clip-text text-transparent">
                    {peserta?.filter(p => p.status === 'Pending').length || 0}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-warning to-warning/80 rounded-xl shadow-lg">
                  <Clock className="w-8 h-8 text-warning-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tidak Lulus Card */}
        <div className="group relative">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-destructive to-destructive/60 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
          <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Tidak Lulus</p>
                  <p className="text-3xl font-bold bg-gradient-to-r from-destructive to-destructive/80 bg-clip-text text-transparent">
                    {peserta?.filter(p => p.status === 'Tidak Lulus').length || 0}
                  </p>
                </div>
                <div className="p-3 bg-gradient-to-br from-destructive to-destructive/80 rounded-xl shadow-lg">
                  <UserX className="w-8 h-8 text-destructive-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modern Add Participants Section */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-accent/30 to-primary/30 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
        <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 shadow-xl">
          <CardHeader className="relative overflow-hidden rounded-t-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-accent/10 to-primary/10"></div>
            <CardTitle className="relative flex items-center gap-3 text-xl">
              <div className="p-3 bg-gradient-to-br from-accent to-accent/80 rounded-xl shadow-lg">
                <UserPlus className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <div className="text-xl font-bold text-foreground">Tambah Peserta Baru</div>
                <div className="text-muted-foreground text-sm font-normal mt-1">Pilih siswa untuk ditambahkan ke job order</div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="search" className="text-sm font-semibold text-foreground">Cari Siswa</Label>
                <div className="relative mt-2">
                  <Search className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Cari berdasarkan nama atau NIK..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-12 h-12 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm focus:bg-background transition-all duration-200"
                  />
                </div>
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={handleAddPeserta}
                  disabled={selectedSiswa.length === 0 || isAddingPeserta}
                  className="h-12 px-6 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50"
                >
                  {isAddingPeserta ? 'Menambahkan...' : `Tambah (${selectedSiswa.length})`}
                </Button>
              </div>
            </div>

            {availableSiswa.length > 0 ? (
              <div className="border border-border/50 rounded-xl max-h-80 overflow-y-auto bg-muted/20 backdrop-blur-sm">
                <div className="space-y-1 p-4">
                  {availableSiswa.map((s) => (
                    <div key={s.id} className="group flex items-center space-x-4 p-4 hover:bg-card/50 rounded-xl transition-all duration-200 cursor-pointer border border-transparent hover:border-border/30">
                      <input
                        type="checkbox"
                        id={`siswa-${s.id}`}
                        checked={selectedSiswa.includes(s.id)}
                        onChange={(e) => handleSiswaSelection(s.id, e.target.checked)}
                        className="w-5 h-5 rounded border-border/50 text-primary focus:ring-primary focus:ring-offset-0"
                      />
                      <label htmlFor={`siswa-${s.id}`} className="flex-1 cursor-pointer">
                        <div className="font-semibold text-foreground group-hover:text-primary transition-colors duration-200">{s.nama}</div>
                        <div className="text-sm text-muted-foreground">NIK: {s.nik}</div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl border border-border/50">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="font-medium">
                  {searchTerm ? 'Tidak ada siswa yang sesuai dengan pencarian' : 'Semua siswa sudah terdaftar dalam job order ini'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modern Participants List Section */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
        <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 shadow-xl">
          <CardHeader className="relative overflow-hidden rounded-t-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5"></div>
            <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-primary to-primary/80 rounded-xl shadow-lg">
                  <Users className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-foreground">
                    Daftar Peserta ({filteredPeserta.length})
                  </CardTitle>
                  <p className="text-muted-foreground text-sm font-normal mt-1">Kelola status dan data peserta</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48 h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm">
                    <SelectValue placeholder="Filter Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl">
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
          <CardContent className="p-6">
            {filteredPeserta.length > 0 ? (
              <div className="space-y-4">
                {filteredPeserta.map((participant) => (
                  <div key={participant.id} className="group relative">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-300"></div>
                    <div className="relative border border-border/50 rounded-2xl p-6 bg-card/50 backdrop-blur-sm hover:bg-card/80 transition-all duration-300">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                        <div className="flex-1 space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                            <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-200">
                              {participant.siswa?.nama || 'Nama tidak tersedia'}
                            </h3>
                            <Badge 
                              variant={getStatusBadgeVariant(participant.status || 'Pending')}
                              className="w-fit bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0 px-3 py-1.5 text-sm shadow-lg hover:shadow-xl transition-shadow duration-200"
                            >
                              <div className="flex items-center gap-2">
                                {getStatusIcon(participant.status || 'Pending')}
                                {participant.status || 'Pending'}
                              </div>
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="space-y-1">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">NIK</span>
                              <p className="font-medium text-foreground">{participant.siswa?.nik || '-'}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tanggal Lahir</span>
                              <p className="font-medium text-foreground">
                                {participant.siswa?.tanggal_lahir 
                                  ? new Date(participant.siswa.tanggal_lahir).toLocaleDateString('id-ID')
                                  : '-'
                                }
                              </p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Jenis Kelamin</span>
                              <p className="font-medium text-foreground">{participant.siswa?.jenis_kelamin || '-'}</p>
                            </div>
                            <div className="space-y-1">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Telepon</span>
                              <p className="font-medium text-foreground">{participant.siswa?.telepon || '-'}</p>
                            </div>
                          </div>
                          
                          {participant.keterangan && (
                            <div className="mt-4 p-4 bg-muted/30 rounded-xl border border-border/30">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Keterangan</span>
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
                            <SelectTrigger className="w-44 h-11 rounded-xl border-border/50 bg-background/50 backdrop-blur-sm hover:bg-background transition-colors duration-200">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-card/95 backdrop-blur-xl border border-border/50 rounded-xl">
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
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="p-6 bg-muted/20 rounded-2xl border border-border/50 inline-block">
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
    </div>
  );
}
