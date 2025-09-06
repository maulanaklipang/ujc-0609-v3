import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface PernyataanBiayaPersiapanFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function PernyataanBiayaPersiapanForm({ siswaMagangId, onSave }: PernyataanBiayaPersiapanFormProps) {
  // Template ID for "Pernyataan Biaya Persiapan Pemagangan"
  const templateId = '1796884e-cd0f-4002-9f91-c15e7f7a33b9';
  // Step ID for workflow step order 6
  const stepId = '6d78596a-db8d-4d64-830e-eaffb43c9d55';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Pernyataan Biaya Persiapan Pemagangan"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}