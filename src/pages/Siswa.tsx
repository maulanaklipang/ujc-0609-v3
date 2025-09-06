import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Users } from "lucide-react";
import { useSiswa } from "@/hooks/useSiswa";
import type { Siswa } from "@/hooks/useSiswa";
import { SiswaInlineForm } from "@/components/SiswaInlineForm";
import { SiswaDetail } from "@/components/SiswaDetail";
import { SiswaCardRenderer } from "@/components/SiswaCardRenderer";
import { useInlineEdit } from "@/hooks/useInlineEdit";
import { GridControls } from "@/components/GridControls";
import { GridView } from "@/components/GridView";
import { useGridView } from "@/hooks/useGridView";
import { ErrorBoundary, DataErrorFallback } from "@/components/ErrorBoundary";
import { useDemografiProvinces } from "@/hooks/useDemografiProvinces";
import { useDemografiRegencies } from "@/hooks/useDemografiRegencies";
import { ExportImportActions } from "@/components/ExportImport/ExportImportActions";
import { siswaExportColumns } from "@/components/ExportImport/siswaColumns";
import { importService } from "@/services/importService";
import { toast } from 'sonner';
import { useSiswaRegularColumnVisibility } from "@/hooks/useSiswaRegularColumnVisibility";
import { SiswaRegularColumnVisibilityControl } from "@/components/SiswaRegularColumnVisibilityControl";
import { SiswaRegularTable } from "@/components/SiswaRegularTable";
import { useQueryClient } from '@tanstack/react-query';

function SiswaContent() {
  const { siswa, isLoading, deleteSiswa, isDeleting, error, refetch } = useSiswa();
  const { provinces } = useDemografiProvinces();
  const { regencies } = useDemografiRegencies();
  const { columns, visibleColumns, toggleColumn } = useSiswaRegularColumnVisibility();
  const queryClient = useQueryClient();
  
  const {
    editingItem,
    isCreating,
    viewingItem,
    startEdit,
    startCreate,
    startView,
    cancelEdit,
    isEditing,
    isViewing,
  } = useInlineEdit<Siswa>();
  const { viewMode, setViewMode, sortField, sortDirection, handleSortChange, sortData } = useGridView();

  console.log('Siswa page render:', { 
    siswaCount: siswa?.length || 0, 
    isLoading, 
    error: error?.message || null,
    isCreating,
    isEditing,
    isViewing
  });

  const handleImport = async (data: Partial<Siswa>[]) => {
    try {
      const result = await importService.importSiswa(data);
      
      if (result.success > 0) {
        // Force refresh all siswa data after import
        await queryClient.invalidateQueries({ queryKey: ['siswa'] });
        await refetch();
        toast.success(`Berhasil mengimpor ${result.success} data siswa`);
      }
      
      if (result.failed > 0) {
        console.error('Import errors:', result.errors);
        toast.error(`${result.failed} data gagal diimpor. Periksa console untuk detail error.`);
      }
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Gagal mengimpor data siswa');
    }
  };

  // Helper function to get province name
  const getProvinceName = (provinceId: string | null) => {
    if (!provinceId) return '-';
    const province = provinces?.find(p => p.id === provinceId);
    return province ? province.nama : '-';
  };

  // Helper function to get regency name
  const getRegencyName = (regencyId: string | null) => {
    if (!regencyId) return '-';
    const regency = regencies?.find(r => r.id === regencyId);
    return regency ? regency.nama : '-';
  };

  // Show error state if there's an error
  if (error && !isLoading) {
    return <DataErrorFallback error={error} retry={() => window.location.reload()} />;
  }

  const getStatusBadge = (status: string) => {
    const colors = {
      "Proses": "bg-yellow-500/10 text-yellow-600",
      "Diterima": "bg-green-500/10 text-green-600", 
      "Ditolak": "bg-destructive/10 text-destructive",
      "Aktif": "bg-primary/10 text-primary"
    };
    return colors[status as keyof typeof colors] || "bg-muted text-muted-foreground";
  };

  const sortOptions = [
    { value: 'nama', label: 'Nama' },
    { value: 'nik', label: 'NIK' },
    { value: 'status', label: 'Status' },
    { value: 'tanggal_daftar', label: 'Tanggal Daftar' },
    { value: 'umur', label: 'Umur' }
  ];

  const sortedSiswa = sortData(siswa || []);

  const handleDelete = async (id: string) => {
    try {
      await deleteSiswa(id);
      // Force refresh the data after deletion
      await queryClient.invalidateQueries({ queryKey: ['siswa'] });
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const handleSuccess = async () => {
    console.log('Siswa form success, refreshing data...');
    // Force refresh all siswa queries
    await queryClient.invalidateQueries({ queryKey: ['siswa'] });
    await refetch();
    cancelEdit();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading siswa data...</p>
        </div>
      </div>
    );
  }

  const totalSiswa = siswa?.length || 0;
  const siswaAktif = siswa?.filter(s => s.is_available).length || 0;
  const siswaDiterima = siswa?.filter(s => s.status === 'Diterima').length || 0;
  const siswaProses = siswa?.filter(s => s.status === 'Proses').length || 0;

  // Show form when creating or editing
  if (isCreating || isEditing) {
    return (
      <div className="space-y-6">
        <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
          <SiswaInlineForm
            siswa={editingItem || undefined}
            onCancel={cancelEdit}
            onSuccess={handleSuccess}
          />
        </ErrorBoundary>
      </div>
    );
  }

  // Show detail view
  if (isViewing && viewingItem) {
    return (
      <div className="space-y-6">
        <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
          <SiswaDetail
            siswa={viewingItem}
            onBack={cancelEdit}
          />
        </ErrorBoundary>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Data Siswa</h1>
          <p className="text-muted-foreground">Kelola data siswa pemagangan</p>
        </div>
        <div className="flex gap-2">
          <ExportImportActions
            data={siswa || []}
            columns={siswaExportColumns}
            filename="data_siswa"
            onImport={handleImport}
          />
          <Button className="flat-button bg-primary text-primary-foreground hover:bg-primary/90" onClick={startCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Siswa
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="flat-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{totalSiswa}</p>
              <p className="text-sm text-muted-foreground">Total Siswa</p>
            </div>
          </div>
        </div>
        <div className="flat-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{siswaAktif}</p>
              <p className="text-sm text-muted-foreground">Siswa Aktif</p>
            </div>
          </div>
        </div>
        <div className="flat-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{siswaProses}</p>
              <p className="text-sm text-muted-foreground">Dalam Proses</p>
            </div>
          </div>
        </div>
        <div className="flat-card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{siswaDiterima}</p>
              <p className="text-sm text-muted-foreground">Siswa Diterima</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flat-card">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">Daftar Siswa</h2>
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
            <GridControls
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortField={sortField}
              sortDirection={sortDirection}
              onSortChange={handleSortChange}
              sortOptions={sortOptions}
              totalItems={sortedSiswa?.length || 0}
              showColumnControl={false}
            />
            {viewMode === 'table' && (
              <SiswaRegularColumnVisibilityControl
                columns={columns}
                onToggleColumn={toggleColumn}
              />
            )}
          </div>
        </div>
        <div className="p-6 overflow-hidden">
          <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
            {viewMode === 'table' ? (
              <SiswaRegularTable
                siswa={sortedSiswa || []}
                visibleColumns={visibleColumns}
                onEdit={startEdit}
                onView={startView}
                onDelete={handleDelete}
                isDeleting={isDeleting}
                getProvinceName={getProvinceName}
                getRegencyName={getRegencyName}
                getStatusBadge={getStatusBadge}
              />
            ) : (
              <GridView
                viewMode={viewMode}
                items={sortedSiswa}
                renderCard={(item) => (
                  <SiswaCardRenderer
                    key={item.id}
                    item={item}
                    onEdit={startEdit}
                    onView={startView}
                    onDelete={handleDelete}
                  />
                )}
              />
            )}
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}

export default function Siswa() {
  return (
    <ErrorBoundary>
      <SiswaContent />
    </ErrorBoundary>
  );
}
