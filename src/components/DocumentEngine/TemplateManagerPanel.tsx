import React, { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TemplateList } from './TemplateList';

interface TemplateManagerPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TemplateManagerPanel({ open, onOpenChange }: TemplateManagerPanelProps) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (open) {
      queryClient.invalidateQueries({ queryKey: ['document-templates'] });
      queryClient.invalidateQueries({ queryKey: ['workflow-steps'] });
    }
  }, [open, queryClient]);

  if (!open) return null;

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-primary" />
              <CardTitle className="text-2xl">Pusat Template Dokumen</CardTitle>
            </div>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onOpenChange(false)}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali
            </Button>
          </div>
          <p className="text-muted-foreground mt-2">
            Kelola template dokumen untuk workflow magang. Template dapat berupa HTML atau gambar untuk dokumen yang berbeda.
          </p>
        </CardHeader>
        <CardContent>
          <TemplateList />
        </CardContent>
      </Card>
    </div>
  );
}
