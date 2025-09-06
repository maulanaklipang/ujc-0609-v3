import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface SuratRekomendasiFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function SuratRekomendasiForm({ siswaMagangId, onSave }: SuratRekomendasiFormProps) {
  // Template ID for "Surat Rekomendasi"
  const templateId = '34dcf54c-9b17-4232-9bc8-68465484c751';
  // Step ID for workflow step order 7
  const stepId = '4aaa6c25-b7e0-475e-9af4-d233ebe11caa';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Surat Rekomendasi"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}