import React from 'react';
import { WorkflowDokumenTable } from './WorkflowDokumenTable';
import { WorkflowDokumenFilters } from './WorkflowDokumenFilters';
import { WorkflowDokumenDetail } from './WorkflowDokumenDetail';

interface WorkflowDokumenContentProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  selectedSiswa: string | null;
  onSelectedSiswaChange: (siswaId: string | null) => void;
}

export function WorkflowDokumenContent({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  selectedSiswa,
  onSelectedSiswaChange
}: WorkflowDokumenContentProps) {
  if (selectedSiswa) {
    return (
      <WorkflowDokumenDetail
        siswaId={selectedSiswa}
        onBack={() => onSelectedSiswaChange(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <WorkflowDokumenFilters
        searchTerm={searchTerm}
        onSearchChange={onSearchChange}
        statusFilter={statusFilter}
        onStatusFilterChange={onStatusFilterChange}
      />
      
      <WorkflowDokumenTable
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        onSelectSiswa={onSelectedSiswaChange}
      />
    </div>
  );
}