import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface SuratPerjanjianMediasiFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function SuratPerjanjianMediasiForm({ siswaMagangId, onSave }: SuratPerjanjianMediasiFormProps) {
  // Template ID for "Surat Perjanjian Mediasi Praktek Keterampilan"
  const templateId = '4b4afacb-3951-405e-9734-b09ed0d1e7e9';
  // Step ID for workflow step order 14
  const stepId = '4b9580ab-9e05-4c31-b786-f8d1f9c3b7f1';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Surat Perjanjian Mediasi Praktek Keterampilan"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}