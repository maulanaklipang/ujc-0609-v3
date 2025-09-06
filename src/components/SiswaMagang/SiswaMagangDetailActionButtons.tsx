import React from 'react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Edit, CheckCircle, AlertCircle, Trash2, Eye } from "lucide-react";
import { SiswaMagang } from "@/types/siswaMagang";

interface SiswaMagangDetailActionButtonsProps {
  siswaMagang: SiswaMagang;
  onEdit: () => void;
  onVerify: () => void;
  onPrint: () => void;
}

export function SiswaMagangDetailActionButtons({
  siswaMagang,
  onEdit,
  onVerify,
  onPrint
}: SiswaMagangDetailActionButtonsProps) {
  const siswa = siswaMagang.siswa;

  return (
    <div className="flex flex-wrap gap-3 items-center justify-between">
      {/* Status dan Progress */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Status Siswa:</span>
          <Badge variant={siswa?.status === 'Aktif' ? 'default' : 'secondary'}>
            {siswa?.status || 'Tidak Diketahui'}
          </Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Status Magang:</span>
          <Badge variant={siswaMagang.status_magang === 'Aktif' ? 'default' : 'secondary'}>
            {siswaMagang.status_magang || 'Tidak Diketahui'}
          </Badge>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <Button 
          onClick={onEdit}
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
        >
          <Edit className="w-4 h-4" />
          Edit Biodata
        </Button>

        <Button 
          onClick={onVerify}
          variant={siswa?.status === 'Diterima' ? 'secondary' : 'default'}
          size="sm"
          className="flex items-center gap-2"
        >
          {siswa?.status === 'Diterima' ? (
            <>
              <CheckCircle className="w-4 h-4" />
              Verified
            </>
          ) : (
            <>
              <AlertCircle className="w-4 h-4" />
              Verify Siswa
            </>
          )}
        </Button>

        <Button 
          onClick={onPrint}
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          Print CV
        </Button>

        <Button 
          variant="outline" 
          size="sm"
          className="flex items-center gap-2"
          onClick={() => window.open(`/siswa/${siswa?.id}`, '_blank')}
        >
          <Eye className="w-4 h-4" />
          Lihat Detail Siswa
        </Button>
      </div>
    </div>
  );
}