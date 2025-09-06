import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface JadwalPembelajaranFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function JadwalPembelajaranForm({ siswaMagangId, onSave }: JadwalPembelajaranFormProps) {
  // Template ID for "Jadwal Pembelajaran Sebelum Masuk Jepang"
  const templateId = '430a054d-7ef4-4422-a161-ce7073b529d4';
  // Step ID for workflow step order 12
  const stepId = '6a7c03aa-1a43-4070-bc8c-e0db50195455';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Jadwal Pembelajaran Sebelum Masuk Jepang"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}