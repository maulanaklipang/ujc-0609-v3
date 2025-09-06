import React from 'react';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle,
  Info,
  Minus,
  CheckCircle
} from 'lucide-react';

interface FallbackDisplayProps {
  value: string | null | undefined;
  fallbackText: string;
  type?: 'missing' | 'notfound' | 'incomplete' | 'valid';
  showIcon?: boolean;
  variant?: 'chip' | 'text' | 'inline';
}

const getFallbackType = (value: string): 'missing' | 'notfound' | 'incomplete' | 'valid' => {
  if (!value || value === '-') return 'missing';
  if (value.includes('Tidak Ditemukan') || value.includes('Tidak Tersedia')) return 'notfound';
  if (value.includes('Belum Dipilih') || value.includes('Belum')) return 'incomplete';
  return 'valid';
};

const getFallbackConfig = (type: string) => {
  const configs = {
    missing: {
      variant: 'outline' as const,
      icon: <Minus className="h-3 w-3" />,
      className: 'text-muted-foreground border-muted-foreground/20',
      tooltip: 'Data belum diisi'
    },
    notfound: {
      variant: 'destructive' as const,
      icon: <AlertTriangle className="h-3 w-3" />,
      className: '',
      tooltip: 'Data referensi tidak ditemukan - perlu perbaikan'
    },
    incomplete: {
      variant: 'secondary' as const,
      icon: <Info className="h-3 w-3" />,
      className: 'bg-warning/10 text-warning border-warning/20 hover:bg-warning/20',
      tooltip: 'Data belum lengkap'
    },
    valid: {
      variant: 'default' as const,
      icon: <CheckCircle className="h-3 w-3" />,
      className: 'bg-success/10 text-success border-success/20 hover:bg-success/20',
      tooltip: 'Data lengkap'
    }
  };
  return configs[type] || configs.missing;
};

export function EnhancedDataFallback({ 
  value, 
  fallbackText, 
  type, 
  showIcon = true, 
  variant = 'chip' 
}: FallbackDisplayProps) {
  const actualType = type || getFallbackType(value || '');
  const displayValue = value || fallbackText;
  const config = getFallbackConfig(actualType);

  if (variant === 'text') {
    return (
      <div className="flex items-center gap-1.5">
        {showIcon && config.icon}
        <span 
          className={`text-sm ${
            actualType === 'valid' 
              ? 'text-foreground' 
              : 'text-muted-foreground italic'
          }`}
          title={config.tooltip}
        >
          {displayValue}
        </span>
      </div>
    );
  }

  if (variant === 'inline') {
    return (
      <span 
        className={`text-sm ${
          actualType === 'valid' 
            ? 'text-foreground' 
            : 'text-muted-foreground italic'
        }`}
        title={config.tooltip}
      >
        {displayValue}
      </span>
    );
  }

  // Default chip variant
  return (
    <Badge
      variant={config.variant}
      className={`text-xs gap-1 max-w-[200px] truncate ${config.className}`}
      title={config.tooltip}
    >
      {showIcon && config.icon}
      <span className="truncate">{displayValue}</span>
    </Badge>
  );
}

// Specific components for common data types
export function SiswaDataFallback({ siswa }: { siswa?: any }) {
  return (
    <EnhancedDataFallback
      value={siswa?.nama}
      fallbackText="Data Siswa Tidak Tersedia"
      variant="text"
    />
  );
}

export function ProgramDataFallback({ program }: { program?: any }) {
  return (
    <EnhancedDataFallback
      value={program?.nama}
      fallbackText="Program Belum Dipilih"
      variant="chip"
    />
  );
}

export function KumiaiDataFallback({ kumiai }: { kumiai?: any }) {
  return (
    <EnhancedDataFallback
      value={kumiai?.nama}
      fallbackText="Kumiai Belum Dipilih"
      variant="chip"
    />
  );
}

export function PerusahaanDataFallback({ perusahaan }: { perusahaan?: any }) {
  return (
    <EnhancedDataFallback
      value={perusahaan?.nama}
      fallbackText="Perusahaan Belum Dipilih"
      variant="chip"
    />
  );
}

export function JenisKerjaDataFallback({ jenisKerja }: { jenisKerja?: any }) {
  return (
    <EnhancedDataFallback
      value={jenisKerja?.nama}
      fallbackText="Jenis Kerja Belum Dipilih"
      variant="inline"
    />
  );
}

export function PosisiKerjaDataFallback({ posisiKerja }: { posisiKerja?: any }) {
  return (
    <EnhancedDataFallback
      value={posisiKerja?.posisi}
      fallbackText="Posisi Belum Dipilih"
      variant="inline"
    />
  );
}

export function LpkMitraDataFallback({ lpkMitra }: { lpkMitra?: any }) {
  return (
    <EnhancedDataFallback
      value={lpkMitra?.nama_lpk}
      fallbackText="Data LPK Tidak Ditemukan"
      variant="inline"
    />
  );
}

export function ProvinceDataFallback({ province }: { province?: any }) {
  return (
    <EnhancedDataFallback
      value={province?.nama}
      fallbackText="Data Provinsi Tidak Ditemukan"
      variant="inline"
    />
  );
}

export function RegencyDataFallback({ regency }: { regency?: any }) {
  return (
    <EnhancedDataFallback
      value={regency?.nama}
      fallbackText="Data Kabupaten Tidak Ditemukan"
      variant="inline"
    />
  );
}

// Data completeness indicator for records
export function DataCompletenessIndicator({ item }: { item: any }) {
  const requiredFields = [
    { field: 'siswa', label: 'Siswa' },
    { field: 'program', label: 'Program' },
    { field: 'kumiai', label: 'Kumiai' },
    { field: 'perusahaan', label: 'Perusahaan' },
    { field: 'jenis_kerja', label: 'Jenis Kerja' },
    { field: 'posisi_kerja', label: 'Posisi Kerja' }
  ];

  const completeness = requiredFields.reduce((acc, field) => {
    const value = item[field.field];
    const isComplete = value && 
      value.nama && 
      !value.nama.includes('Tidak') && 
      !value.nama.includes('Belum');
    
    if (isComplete) acc.complete++;
    else acc.missing.push(field.label);
    
    return acc;
  }, { complete: 0, missing: [] as string[] });

  const completionRate = Math.round((completeness.complete / requiredFields.length) * 100);
  
  let variant: 'default' | 'secondary' | 'destructive' = 'default';
  let className = 'bg-success/10 text-success border-success/20';
  
  if (completionRate < 60) {
    variant = 'destructive';
    className = '';
  } else if (completionRate < 80) {
    variant = 'secondary';
    className = 'bg-warning/10 text-warning border-warning/20';
  }

  return (
    <Badge
      variant={variant}
      className={`text-xs min-w-[40px] justify-center ${className}`}
      title={`Data lengkap: ${completionRate}%${completeness.missing.length > 0 ? ` | Kurang: ${completeness.missing.join(', ')}` : ''}`}
    >
      {completionRate}%
    </Badge>
  );
}