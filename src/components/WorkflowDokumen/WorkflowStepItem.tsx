import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, Trash, CheckCircle, Clock, AlertCircle, FileText } from 'lucide-react';

export interface StepData {
  stepId: string;
  title: string;
  order: number;
  is_required: boolean;
  status: string;
  fileUrl?: string | null;
  documentInstanceId?: string | null;
  approvedAt?: string;
}

interface WorkflowStepItemProps {
  step: StepData;
  onDownload?: (url: string) => void;
  onDelete?: (documentInstanceId: string) => void;
  isDeleting?: boolean;
  renderActions?: (step: StepData) => React.ReactNode;
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    case 'in_progress':
      return <Clock className="w-5 h-5 text-yellow-600" />;
    case 'pending':
    case 'skipped':
      return <AlertCircle className="w-5 h-5 text-gray-400" />;
    default:
      return <FileText className="w-5 h-5 text-gray-400" />;
  }
};

const getStatusBadge = (status: string) => {
  const variants = {
    pending: { variant: 'secondary' as const, label: 'Pending' },
    in_progress: { variant: 'default' as const, label: 'Dalam Proses' },
    completed: { variant: 'outline' as const, label: 'Selesai' },
    skipped: { variant: 'secondary' as const, label: 'Dilewati' },
  };
  const info = (variants as any)[status] || variants.pending;
  return <Badge variant={info.variant}>{info.label}</Badge>;
};

export function WorkflowStepItem({ step, onDownload, onDelete, isDeleting, renderActions }: WorkflowStepItemProps) {
  const status = step.status || 'pending';

  return (
    <Card className="relative">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">{getStatusIcon(status)}</div>

          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">{step.order}. {step.title}</h4>
              {getStatusBadge(status)}
            </div>
            {step.approvedAt && (
              <p className="text-sm text-muted-foreground">Disetujui pada: {step.approvedAt}</p>
            )}
          </div>

          <div className="flex gap-2">
            {step.fileUrl && (
              <>
                <Button variant="outline" size="sm" onClick={() => onDownload?.(step.fileUrl as string)}>
                  <Download className="w-4 h-4 mr-2" />
                  Unduh
                </Button>
                {step.documentInstanceId && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => step.documentInstanceId && onDelete?.(step.documentInstanceId)}
                    disabled={isDeleting}
                  >
                    <Trash className="w-4 h-4 mr-2" />
                    {isDeleting ? 'Menghapus…' : 'Hapus'}
                  </Button>
                )}
              </>
            )}

            {renderActions?.(step)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
