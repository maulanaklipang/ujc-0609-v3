
import React from 'react';
import { Button } from '@/components/ui/button';
import { Save, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SiswaMagangFormActionsProps {
  isLoading: boolean;
  onCancel: () => void;
  disabled?: boolean;
  isEditMode?: boolean;
  hasUnsavedChanges?: boolean;
}

export function SiswaMagangFormActions({ 
  isLoading, 
  onCancel, 
  disabled = false,
  isEditMode = false,
  hasUnsavedChanges = false
}: SiswaMagangFormActionsProps) {
  
  const handleCancel = () => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        'Anda memiliki perubahan yang belum disimpan. Apakah Anda yakin ingin membatalkan?'
      );
      if (!confirmed) return;
    }
    onCancel();
  };

  return (
    <div className="space-y-3">
      {hasUnsavedChanges && (
        <div className="flex items-center gap-2 p-3 bg-warning/10 border border-warning/20 rounded-md">
          <AlertCircle className="h-4 w-4 text-warning" />
          <span className="text-sm text-warning-foreground">
            Anda memiliki perubahan yang belum disimpan
          </span>
        </div>
      )}
      
      <div className="flex justify-end gap-4 pt-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={handleCancel}
          disabled={isLoading}
        >
          <X className="w-4 h-4 mr-2" />
          Batal
        </Button>
        <Button
          type="submit"
          disabled={isLoading || disabled}
          className={cn(
            "min-w-24",
            hasUnsavedChanges && "animate-pulse"
          )}
        >
          <Save className="w-4 h-4 mr-2" />
          {isLoading 
            ? (isEditMode ? 'Memperbarui...' : 'Menyimpan...') 
            : (isEditMode ? 'Perbarui' : 'Simpan')
          }
        </Button>
      </div>
    </div>
  );
}
