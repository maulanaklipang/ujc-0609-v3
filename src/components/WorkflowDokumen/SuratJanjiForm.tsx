import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface SuratJanjiFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function SuratJanjiForm({ siswaMagangId, onSave }: SuratJanjiFormProps) {
  // Template ID for "Surat Janji"
  const templateId = '31ef4d50-5c66-4301-99ca-a12a81136426';
  // Step ID for workflow step order 15
  const stepId = '42ad7996-96f1-4398-bf24-9fca6613eaeb';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Surat Janji"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}