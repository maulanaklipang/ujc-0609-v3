import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface HakenjouFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function HakenjouForm({ siswaMagangId, onSave }: HakenjouFormProps) {
  // Template ID for "Hakenjou dari Perusahaan Asal"
  const templateId = 'd439ad22-a8f3-41e6-8dfc-0947bb50b525';
  // Step ID for workflow step order 8
  const stepId = 'e8a685b8-43b3-4410-ad20-28b70fb305c2';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Hakenjou dari Perusahaan Asal"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}