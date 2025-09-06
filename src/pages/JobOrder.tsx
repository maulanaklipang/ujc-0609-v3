import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJobOrder } from '@/hooks/useJobOrder';
import { useInlineEdit } from '@/hooks/useInlineEdit';
import { JobOrderInlineForm } from '@/components/JobOrderInlineForm';
import { JobOrderInlineDetail } from '@/components/JobOrderInlineDetail';
import { JobOrderHeader } from '@/components/JobOrderHeader';
import { JobOrderStats } from '@/components/JobOrderStats';
import { JobOrderList, ViewMode } from '@/components/JobOrderList';
import { JobOrderErrorState } from '@/components/JobOrderErrorState';
import { JobOrder as JobOrderType } from '@/types/jobOrder';

interface JobOrderFilters {
  status: string | null;
  kumiai_id: string | null;
  jenis_kerja_id: string | null;
}

export default function JobOrder() {
  const navigate = useNavigate();
  const { jobOrders, isLoading, error, deleteJobOrder, isDeleting, refetch } = useJobOrder();
  const { editingItem, isCreating, viewingItem, startEdit, startCreate, startView, cancelEdit } = useInlineEdit<JobOrderType>();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortField, setSortField] = useState('nama_job_order');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filters, setFilters] = useState<JobOrderFilters>({
    status: null,
    kumiai_id: null,
    jenis_kerja_id: null,
  });

  console.log('JobOrder Page - Current state:', {
    jobOrdersCount: jobOrders?.length || 0,
    isLoading,
    hasError: !!error,
    editingItem: editingItem?.id || null,
    isCreating,
    viewingItem: viewingItem?.id || null,
    viewMode
  });

  const handleEdit = (jobOrder: JobOrderType) => {
    console.log('Starting edit for job order:', jobOrder.id);
    startEdit(jobOrder);
  };

  const handleView = (jobOrder: JobOrderType) => {
    console.log('Starting view for job order:', jobOrder.id);
    startView(jobOrder);
  };

  const handleViewDetail = (jobOrder: JobOrderType) => {
    console.log('Navigating to job order detail:', jobOrder.id);
    navigate(`/job-order/${jobOrder.id}`);
  };

  const handleDelete = (id: string) => {
    console.log('Deleting job order:', id);
    deleteJobOrder(id);
  };

  const handleFormSuccess = () => {
    console.log('Form success, canceling edit mode');
    cancelEdit();
  };

  const handleFormCancel = () => {
    console.log('Form canceled');
    cancelEdit();
  };

  const handleCreateNew = () => {
    console.log('Starting create new job order');
    startCreate();
  };

  const handleRetry = () => {
    console.log('Retrying data fetch');
    refetch();
  };

  const handleClearFilters = () => {
    console.log('Clearing filters');
    setFilters({
      status: null,
      kumiai_id: null,
      jenis_kerja_id: null,
    });
  };

  const handleSortChange = (field: string) => {
    console.log('Sorting by field:', field);
    if (field === sortField) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Show error state if there's an error and not loading
  if (error && !isLoading) {
    console.error('JobOrder Page - Error state:', error);
    return <JobOrderErrorState error={error} onRetry={handleRetry} />;
  }

  return (
    <div className="space-y-6">
      <JobOrderHeader />

      <JobOrderStats jobOrders={jobOrders} isLoading={isLoading} />

      {viewingItem && (
        <JobOrderInlineDetail
          jobOrder={viewingItem}
          onEdit={() => {
            startEdit(viewingItem);
          }}
          onClose={cancelEdit}
        />
      )}

      {(editingItem || isCreating) && (
        <JobOrderInlineForm
          jobOrder={editingItem}
          onCancel={handleFormCancel}
          onSuccess={handleFormSuccess}
        />
      )}

      <JobOrderList
        jobOrders={jobOrders}
        isLoading={isLoading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
        onViewDetail={handleViewDetail}
        onCreateNew={handleCreateNew}
        isDeleting={isDeleting}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        sortField={sortField}
        sortDirection={sortDirection}
        onSortChange={handleSortChange}
        filters={filters}
        onFiltersChange={setFilters}
        onClearFilters={handleClearFilters}
      />
    </div>
  );
}
