import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface LaporanAkhirPelatihanFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function LaporanAkhirPelatihanForm({ siswaMagangId, onSave }: LaporanAkhirPelatihanFormProps) {
  // Template ID for "Laporan Akhir Pelatihan"
  const templateId = 'd49c4757-a34d-45bc-aec4-a82e4650e449';
  // Step ID for workflow step order 11
  const stepId = '7c859d57-b120-4f8e-b612-7219576661fd';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Laporan Akhir Pelatihan"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}