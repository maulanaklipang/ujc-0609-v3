import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface JadwalRencanaMasukJepangFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function JadwalRencanaMasukJepangForm({ siswaMagangId, onSave }: JadwalRencanaMasukJepangFormProps) {
  // Template ID for "Jadwal Rencana Masuk Jepang"
  const templateId = '6f0ea048-b1e4-4e5b-aa8e-b5f4f9946f3f';
  // Step ID for workflow step order 13
  const stepId = '70bb6c3d-b5f6-42c6-85e7-972e5ca99ad6';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Jadwal Rencana Masuk Jepang"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}