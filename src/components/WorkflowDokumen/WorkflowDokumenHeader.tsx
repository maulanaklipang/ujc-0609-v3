import React from 'react';
import { FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WorkflowDokumenHeaderProps {
  onOpenBulkGenerate: () => void;
}

export function WorkflowDokumenHeader({
  onOpenBulkGenerate,
}: WorkflowDokumenHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
          <FileText className="w-8 h-8 text-primary" />
          Workflow Dokumen Magang
        </h1>
        <p className="text-muted-foreground mt-1">
          Kelola workflow dokumen untuk peserta magang ke Jepang
        </p>
      </div>
      
      <div className="flex gap-2">
        <Button size="sm" onClick={onOpenBulkGenerate}>
          <Plus className="w-4 h-4 mr-2" />
          Generate Bulk Documents
        </Button>
      </div>
    </div>
  );
}