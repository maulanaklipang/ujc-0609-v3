import React from 'react';
import { Loader2, Database } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FormLoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  type?: 'loading' | 'prefilling';
}

export function FormLoadingOverlay({ 
  isVisible, 
  message = 'Memuat data...', 
  type = 'loading' 
}: FormLoadingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg">
      <div className="flex flex-col items-center gap-3 p-6 bg-background border rounded-lg shadow-lg">
        {type === 'prefilling' ? (
          <Database className="h-8 w-8 text-primary animate-pulse" />
        ) : (
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        )}
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">{message}</p>
          {type === 'prefilling' && (
            <p className="text-xs text-muted-foreground mt-1">
              Mengisi form dengan data yang tersimpan...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}