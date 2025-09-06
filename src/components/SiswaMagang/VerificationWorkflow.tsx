import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertTriangle, User, Phone, Mail, MapPin } from 'lucide-react';
import { Siswa } from '@/hooks/siswa/types';

interface VerificationWorkflowProps {
  siswa: Siswa;
  onVerify: (status: 'Diterima' | 'Ditolak', catatan?: string) => Promise<void>;
  onCancel: () => void;
}

export function VerificationWorkflow({ siswa, onVerify, onCancel }: VerificationWorkflowProps) {
  const [catatan, setCatatan] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleVerify = async (status: 'Diterima' | 'Ditolak') => {
    try {
      setIsLoading(true);
      await onVerify(status, catatan);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status: string | undefined) => {
    switch (status) {
      case 'Diterima':
        return <CheckCircle className="h-5 w-5 text-success" />;
      case 'Ditolak':
        return <XCircle className="h-5 w-5 text-destructive" />;
      case 'Proses':
        return <AlertTriangle className="h-5 w-5 text-warning" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string | undefined) => {
    switch (status) {
      case 'Diterima':
        return 'bg-success/10 text-success border-success/20';
      case 'Ditolak':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'Proses':
        return 'bg-warning/10 text-warning border-warning/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  // Check data completeness
  const requiredFields = [
    { label: 'Nama', value: siswa.nama, valid: !!siswa.nama },
    { label: 'NIK', value: siswa.nik, valid: !!siswa.nik },
    { label: 'Email', value: siswa.email, valid: !!siswa.email },
    { label: 'Telepon', value: siswa.telepon, valid: !!siswa.telepon },
    { label: 'Tanggal Lahir', value: siswa.tanggal_lahir, valid: !!siswa.tanggal_lahir },
    { label: 'Jenis Kelamin', value: siswa.jenis_kelamin, valid: !!siswa.jenis_kelamin },
  ];

  const completedFields = requiredFields.filter(field => field.valid).length;
  const completenessPercentage = Math.round((completedFields / requiredFields.length) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Verifikasi Siswa</h3>
        <p className="text-sm text-muted-foreground">
          Review dan verifikasi data siswa sebelum menerima atau menolak
        </p>
      </div>

      {/* Current Status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            Status Saat Ini
            {getStatusIcon(siswa.status)}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Badge className={getStatusColor(siswa.status)}>
            {siswa.status || 'Belum Diverifikasi'}
          </Badge>
        </CardContent>
      </Card>

      {/* Data Completeness */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Kelengkapan Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm font-medium">{completenessPercentage}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all"
              style={{ width: `${completenessPercentage}%` }}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-2 mt-4">
            {requiredFields.map((field, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                {field.valid ? (
                  <CheckCircle className="h-4 w-4 text-success" />
                ) : (
                  <XCircle className="h-4 w-4 text-destructive" />
                )}
                <span className={field.valid ? 'text-foreground' : 'text-muted-foreground'}>
                  {field.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Student Info Summary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ringkasan Data Siswa</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{siswa.nama || 'Tidak ada nama'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{siswa.email || 'Tidak ada email'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{siswa.telepon || 'Tidak ada telepon'}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{siswa.alamat || 'Tidak ada alamat'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification Notes */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Catatan Verifikasi (Opsional)</label>
        <Textarea
          placeholder="Tambahkan catatan mengenai verifikasi ini..."
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          rows={3}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={() => handleVerify('Ditolak')}
          disabled={isLoading}
        >
          <XCircle className="mr-2 h-4 w-4" />
          Tolak
        </Button>
        <Button
          type="button"
          onClick={() => handleVerify('Diterima')}
          disabled={isLoading}
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          Terima
        </Button>
      </div>
    </div>
  );
}