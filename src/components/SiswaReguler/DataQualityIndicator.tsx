import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface DataQualityInfo {
  complete: number;
  incomplete: number;
  missing: string[];
  completionRate: number;
}

interface DataQualityIndicatorProps {
  dataQuality: DataQualityInfo;
  totalRecords: number;
  showDetails?: boolean;
}

const getMissingFieldLabel = (field: string): string => {
  const labels: Record<string, string> = {
    siswa_data: 'Data Siswa',
    program_data: 'Data Program',
    kumiai_data: 'Data Kumiai',
    perusahaan_data: 'Data Perusahaan',
    jenis_kerja_data: 'Data Jenis Kerja',
    posisi_kerja_data: 'Data Posisi Kerja',
    lpk_mitra_data: 'Data LPK Mitra',
    location_data: 'Data Lokasi'
  };
  return labels[field] || field;
};

const getQualityConfig = (rate: number) => {
  if (rate >= 80) return {
    color: 'text-success',
    bgColor: 'border-success/20 bg-success/5',
    icon: <CheckCircle className="h-4 w-4 text-success" />,
    badgeVariant: 'default' as const
  };
  if (rate >= 60) return {
    color: 'text-warning',
    bgColor: 'border-warning/20 bg-warning/5',
    icon: <AlertTriangle className="h-4 w-4 text-warning" />,
    badgeVariant: 'secondary' as const
  };
  return {
    color: 'text-destructive',
    bgColor: 'border-destructive/20 bg-destructive/5',
    icon: <XCircle className="h-4 w-4 text-destructive" />,
    badgeVariant: 'destructive' as const
  };
};

export function DataQualityIndicator({ 
  dataQuality, 
  totalRecords, 
  showDetails = false 
}: DataQualityIndicatorProps) {
  const { complete, incomplete, missing, completionRate } = dataQuality;
  const qualityConfig = getQualityConfig(completionRate);

  if (totalRecords === 0) {
    return null;
  }

  return (
    <div className={cn(
      "flat-card p-4 border-l-4 hidden", 
      qualityConfig.bgColor
    )}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {qualityConfig.icon}
          <h3 className="font-semibold text-sm">Kualitas Data</h3>
        </div>
        <Badge variant={qualityConfig.badgeVariant} className="text-xs">
          {completionRate}%
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <Progress value={completionRate} className="h-2" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="space-y-1">
          <div className="text-lg font-bold text-success">{complete}</div>
          <div className="text-xs text-muted-foreground">Lengkap</div>
        </div>
        <div className="space-y-1">
          <div className="text-lg font-bold text-warning">{incomplete}</div>
          <div className="text-xs text-muted-foreground">Tidak Lengkap</div>
        </div>
        <div className="space-y-1">
          <div className="text-lg font-bold text-primary">{totalRecords}</div>
          <div className="text-xs text-muted-foreground">Total Data</div>
        </div>
      </div>

      {/* Missing Data Details */}
      {showDetails && missing.length > 0 && (
        <div className="mt-4 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground mb-2">Data yang Hilang:</p>
          <div className="flex flex-wrap gap-1">
            {missing.map((field) => (
              <Badge 
                key={field} 
                variant="outline" 
                className="text-xs h-6 gap-1"
                title={`${getMissingFieldLabel(field)} tidak lengkap atau hilang`}
              >
                <Info className="h-3 w-3" />
                {getMissingFieldLabel(field)}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Tip */}
      {showDetails && (
        <div className="mt-3 p-2 bg-muted/30 rounded-md">
          <p className="text-xs text-muted-foreground">
            💡 Data yang lengkap meningkatkan efisiensi pencarian dan laporan.
            {completionRate < 80 && ' Pertimbangkan untuk melengkapi data yang hilang.'}
          </p>
        </div>
      )}
    </div>
  );
}