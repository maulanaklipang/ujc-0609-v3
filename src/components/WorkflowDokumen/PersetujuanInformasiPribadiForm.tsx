import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface PersetujuanInformasiPribadiFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function PersetujuanInformasiPribadiForm({ siswaMagangId, onSave }: PersetujuanInformasiPribadiFormProps) {
  // Template ID for "Persetujuan Penanganan Informasi Pribadi"
  const templateId = 'e7d92b86-70b5-43b1-91c8-295d9f7f23a6';
  // Step ID for workflow step order 4
  const stepId = '6d6ce9bc-5e56-49e3-8b72-f822359419e5';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId}
      siswaId={siswaMagangId}
      title="Persetujuan Penanganan Informasi Pribadi"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        // Handle generate success - could download file or show success message
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}