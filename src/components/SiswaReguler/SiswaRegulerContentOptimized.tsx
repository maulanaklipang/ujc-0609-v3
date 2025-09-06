import React, { useState, useMemo, useCallback } from 'react';
import { Box, Typography, Card, CardContent, Button, Chip } from '@mui/material';
import { Add as AddIcon, Person as PersonIcon, School as SchoolIcon, Work as WorkIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { Bug, Loader2 } from 'lucide-react';
import { useSiswaRegulerEnhanced } from '@/hooks/optimized/useSiswaRegulerEnhanced';
import { useOptimizedPagination } from '@/hooks/optimized/useOptimizedPagination';
import { SiswaRegulerViewRenderer } from './SiswaRegulerViewRenderer';
import { SiswaRegulerDetailView } from './SiswaRegulerDetailView';
import { SiswaMagangModalForm } from '@/components/SiswaMagang/SiswaMagangModalForm';
import { SiswaMagangFilters, FilterOptions } from '@/components/SiswaMagang/SiswaMagangFilters';
import { VirtualizedList } from '@/components/VirtualizedList';
import { useGridView } from '@/hooks/useGridView';
import { useSiswaColumnVisibility } from '@/hooks/useSiswaColumnVisibility';
import { useInlineEdit } from '@/hooks/useInlineEdit';
import { GridControls } from '@/components/GridControls';
import { ExportImportActions } from '@/components/ExportImport/ExportImportActions';
import { siswaMagangExportColumns } from '@/components/ExportImport/siswaMagangColumns';
import { importService } from '@/services/importService';
import { toast } from 'sonner';
import type { SiswaMagang, CreateSiswaMagangData } from '@/types/siswaMagang';
import { DataQualityIndicator } from './DataQualityIndicator';
export function SiswaRegulerContentOptimized() {
  // Filter state
  const [filters, setFilters] = useState<FilterOptions>({
    searchTerm: '',
    statusFilter: '',
    programFilter: '',
    kumiaiFilter: '',
    sortBy: 'created_at',
    sortOrder: 'desc'
  });
  const [showDebugInfo, setShowDebugInfo] = useState(false);
  const [useVirtualization, setUseVirtualization] = useState(true);

  // Enhanced data loading with comprehensive fallbacks and data quality analysis
  const {
    siswaMagang,
    masterData,
    isLoading,
    isLoadingAny,
    errors,
    refetchAll,
    stats,
    dataQuality
  } = useSiswaRegulerEnhanced({
    search: filters.searchTerm,
    statusFilter: filters.statusFilter,
    programFilter: filters.programFilter,
    kumiaiFilter: filters.kumiaiFilter,
    mode: 'hybrid', // Best balance of performance and data completeness
    initialLimit: 20,
    enableDataQuality: true
  });

  // Optimized pagination for additional data loading
  const {
    currentPage,
    hasMore,
    isLoadingMore,
    loadNextPage,
    resetPagination,
    prefetchNext
  } = useOptimizedPagination(
    ['siswa-magang-paginated', filters.searchTerm, filters.statusFilter, filters.programFilter, filters.kumiaiFilter],
    {
      search: filters.searchTerm,
      statusFilter: filters.statusFilter,
      programFilter: filters.programFilter,
      kumiaiFilter: filters.kumiaiFilter
    },
    {
      initialLimit: 20,
      prefetchPages: 2,
      maxCachedPages: 10
    }
  );

  // Extract master data for compatibility
  const { program, kumiai, siswa } = masterData;
  const {
    viewMode,
    setViewMode,
    sortField,
    sortDirection,
    handleSortChange
  } = useGridView();
  const {
    columns,
    visibleColumns,
    toggleColumn
  } = useSiswaColumnVisibility();

  // Modal state management
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSiswaMagang, setEditingSiswaMagang] = useState<SiswaMagang | undefined>(undefined);

  // View state management
  const {
    viewingItem,
    startView,
    cancelEdit,
    isViewing
  } = useInlineEdit<SiswaMagang>();
  const handleImport = async (data: Partial<CreateSiswaMagangData>[]) => {
    try {
      const result = await importService.importSiswaMagang(data);
      if (result.success > 0) {
        await refetchAll();
        toast.success(`Berhasil mengimpor ${result.success} data siswa magang`);
      }
      if (result.failed > 0) {
        console.error('Import errors:', result.errors);
        toast.error(`${result.failed} data gagal diimpor. Periksa console untuk detail error.`);
      }
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Gagal mengimpor data siswa magang');
    }
  };

  // Client-side sorting (for current page only)
  const sortedData = useMemo(() => {
    if (!sortField) return siswaMagang;
    return [...siswaMagang].sort((a, b) => {
      let aValue = a[sortField as keyof SiswaMagang];
      let bValue = b[sortField as keyof SiswaMagang];

      // Handle nested properties
      if (sortField.includes('.')) {
        const [parent, child] = sortField.split('.');
        aValue = (a as any)[parent]?.[child];
        bValue = (b as any)[parent]?.[child];
      }
      if (aValue === null || aValue === undefined) aValue = '';
      if (bValue === null || bValue === undefined) bValue = '';
      const comparison = String(aValue).localeCompare(String(bValue));
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  }, [siswaMagang, sortField, sortDirection]);

  // Modal event handlers
  const handleCreateNew = useCallback(() => {
    console.log('Opening modal for create form');
    setEditingSiswaMagang(undefined);
    setModalOpen(true);
  }, []);
  const handleEdit = useCallback((item: SiswaMagang) => {
    console.log('Opening modal for edit item:', item.id);
    setEditingSiswaMagang(item);
    setModalOpen(true);
  }, []);
  const handleView = useCallback((item: SiswaMagang) => {
    console.log('Opening detail view for item:', item.id);
    startView(item);
  }, [startView]);
  const handleDelete = useCallback(async (id: string) => {
    console.log('Delete action for id:', id);
    // Delete functionality can be implemented here
  }, []);
  const handleSave = useCallback(() => {
    console.log('Modal form operation successful, refreshing data');
    setModalOpen(false);
    setEditingSiswaMagang(undefined);
    refetchAll();
  }, [refetchAll]);
  const handleCancel = useCallback(() => {
    console.log('Cancelling modal form');
    setModalOpen(false);
    setEditingSiswaMagang(undefined);
  }, []);
  const handleEditFromDetail = useCallback(() => {
    console.log('Opening modal edit from detail view');
    if (viewingItem) {
      setEditingSiswaMagang(viewingItem);
      setModalOpen(true);
    }
  }, [viewingItem]);
  const handleRefresh = useCallback(async () => {
    console.log('Manual refresh triggered - optimized version');
    try {
      await refetchAll();
      resetPagination();
      toast.success('Data berhasil dimuat ulang');
    } catch (error) {
      console.error('Refresh failed:', error);
      toast.error('Gagal memuat ulang data');
    }
  }, [refetchAll, resetPagination]);
  const handleLoadMore = useCallback(async () => {
    if (!isLoadingMore && hasMore) {
      await loadNextPage();
      // Trigger prefetch for smooth UX
      prefetchNext();
    }
  }, [loadNextPage, isLoadingMore, hasMore, prefetchNext]);

  // Sort options for the grid controls
  const sortOptions = [{
    value: 'siswa.nama',
    label: 'Nama Siswa'
  }, {
    value: 'kumiai.nama',
    label: 'Kumiai'
  }, {
    value: 'perusahaan.nama',
    label: 'Perusahaan'
  }, {
    value: 'program.nama',
    label: 'Program'
  }, {
    value: 'lokasi',
    label: 'Lokasi'
  }, {
    value: 'tanggal_mulai_kerja',
    label: 'Tanggal Mulai'
  }, {
    value: 'tanggal_pulang_kerja',
    label: 'Tanggal Pulang'
  }, {
    value: 'status_magang',
    label: 'Status'
  }, {
    value: 'gaji',
    label: 'Gaji'
  }];

  // Enhanced loading state
  if (isLoading) {
    return <Box sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px'
    }}>
        <Loader2 className="animate-spin h-8 w-8 text-blue-600 mr-2" />
        <Typography sx={{
        ml: 2
      }}>Memuat data siswa...</Typography>
      </Box>;
  }

  // Enhanced error state with retry capability
  const firstError = errors.find(err => err !== null);
  if (firstError) {
    return <Box sx={{
      textAlign: 'center',
      py: 4
    }}>
        <Typography color="error" variant="h6" sx={{
        mb: 2
      }}>
          Error memuat data: {firstError.message}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{
        mb: 3
      }}>
          Terjadi kesalahan saat memuat data siswa magang. Silakan coba lagi.
        </Typography>
        <Button onClick={handleRefresh} variant="contained" color="primary" sx={{
        mr: 2
      }} startIcon={<RefreshIcon />}>
          Coba Lagi
        </Button>
        <Button onClick={() => window.location.reload()} variant="outlined">
          Refresh Halaman
        </Button>
      </Box>;
  }

  // Show inline detail when viewing
  if (isViewing && viewingItem) {
    return <SiswaRegulerDetailView siswaMagangId={viewingItem.id} onBack={cancelEdit} onEdit={handleEditFromDetail} />;
  }
  return <Box sx={{
    maxWidth: '100%',
    overflow: 'hidden'
  }}>
      {/* Header */}
      <Box sx={{
      mb: 4,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
        <Typography variant="h4" component="h1">Siswa Magang </Typography>
        <div className="flex gap-2 items-center">
          
          <ExportImportActions data={siswaMagang || []} columns={siswaMagangExportColumns} filename="data_siswa_magang" onImport={handleImport} />
          
          <Button onClick={handleRefresh} variant="outlined" size="small" startIcon={<RefreshIcon />} disabled={isLoading}>
            Refresh
          </Button>
        </div>
      </Box>


      {/* Debug Information */}
      {showDebugInfo && <Card sx={{
      mb: 4,
      bgcolor: 'grey.50'
    }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>Performance Metrics</Typography>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <strong>Current Page:</strong> {currentPage + 1}
              </div>
              <div>
                <strong>Items Loaded:</strong> {siswaMagang.length}
              </div>
              <div>
                <strong>Total Count:</strong> {stats.total}
              </div>
              <div>
                <strong>Has More:</strong> {hasMore ? 'Yes' : 'No'}
              </div>
              <div>
                <strong>Loading More:</strong> {isLoadingMore ? 'Yes' : 'No'}
              </div>
              <div>
                <strong>Loading Status:</strong> {isLoadingAny ? 'Loading...' : 'Ready'}
              </div>
              <div>
                <strong>Mode:</strong> Optimized Lightweight
              </div>
              <div>
                <strong>View Mode:</strong> {useVirtualization ? 'Virtual' : 'Standard'}
              </div>
            </div>
          </CardContent>
        </Card>}

      {/* Data Quality Indicator */}
      <div className="mb-6">
        <DataQualityIndicator 
          dataQuality={dataQuality} 
          totalRecords={siswaMagang.length} 
          showDetails={true} 
        />
      </div>

      {/* Enhanced Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent>
            <Box sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2
          }}>
              <PersonIcon color="primary" sx={{
              mr: 1
            }} />
              <Typography variant="h6">Total</Typography>
            </Box>
            <Typography variant="h3" color="primary">
              {stats.total}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Siswa magang terdaftar
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2
          }}>
              <SchoolIcon color="secondary" sx={{
              mr: 1
            }} />
              <Typography variant="h6">Aktif</Typography>
            </Box>
            <Typography variant="h3" color="secondary">
              {stats.aktif}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sedang dalam program
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2
          }}>
              <WorkIcon color="success" sx={{
              mr: 1
            }} />
              <Typography variant="h6">Selesai</Typography>
            </Box>
            <Typography variant="h3" sx={{
            color: 'success.main'
          }}>
              {stats.selesai}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Telah menyelesaikan
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 2
          }}>
              <Typography variant="h6">Performance</Typography>
            </Box>
            <Typography variant="h6" color="primary">
              {Math.round(stats.loaded / Math.max(stats.total, 1) * 100)}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Data loaded ({stats.loaded}/{stats.total})
            </Typography>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Filters */}
      <div className="mb-6">
        <SiswaMagangFilters filters={filters} onFiltersChange={setFilters} programs={program || []} kumiai={kumiai || []} />
      </div>

      {/* Grid Controls */}
      <GridControls viewMode={viewMode} onViewModeChange={setViewMode} sortField={sortField} sortDirection={sortDirection} onSortChange={handleSortChange} sortOptions={sortOptions} totalItems={siswaMagang.length} columns={columns} onToggleColumn={toggleColumn} />

      {/* Data Display */}
      <div className="mt-4 max-w-full overflow-hidden">
        <Typography variant="h5" sx={{
        mb: 3
      }}>
          Daftar Siswa Magang ({stats.loaded} dari {stats.total} siswa)
        </Typography>
        
        {useVirtualization && siswaMagang.length > 50 ? <VirtualizedList items={sortedData} hasMore={hasMore} isLoading={isLoading} isLoadingMore={isLoadingMore} loadMore={handleLoadMore} onEdit={handleEdit} onView={handleView} onDelete={handleDelete} searchTerm={filters.searchTerm} visibleColumns={visibleColumns} isCreating={false} editingItem={null} onCreateNew={handleCreateNew} onSave={handleSave} onCancel={handleCancel} isDeleting={false} /> : <SiswaRegulerViewRenderer viewMode={viewMode} sortedSiswaMagang={sortedData} searchTerm={filters.searchTerm} isCreating={false} editingItem={null} isDeleting={false} isEditing={false} visibleColumns={visibleColumns} onCreateNew={handleCreateNew} onEdit={handleEdit} onView={handleView} onDelete={handleDelete} onSave={handleSave} onCancel={handleCancel} />}
        
        {/* Modal Form */}
        <SiswaMagangModalForm isOpen={modalOpen} siswaMagang={editingSiswaMagang} onSave={handleSave} onCancel={handleCancel} visibleColumns={visibleColumns} />

        {/* Load More Button */}
        {hasMore && !useVirtualization && <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        mt: 4
      }}>
            <Button onClick={handleLoadMore} disabled={isLoadingMore} variant="outlined" startIcon={isLoadingMore ? <Loader2 className="animate-spin h-4 w-4" /> : undefined}>
              {isLoadingMore ? 'Loading...' : `Load More (${stats.total - stats.loaded} remaining)`}
            </Button>
          </Box>}
      </div>
    </Box>;
}