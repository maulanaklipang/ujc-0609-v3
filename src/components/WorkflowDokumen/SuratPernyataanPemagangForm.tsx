import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface SuratPernyataanPemagangFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function SuratPernyataanPemagangForm({ siswaMagangId, onSave }: SuratPernyataanPemagangFormProps) {
  // Template ID for "Surat Pernyataan Pemagang Kepada Perusahaan Penerima"
  const templateId = 'f2f4671c-fc25-45d0-89eb-3e1d18172f25';
  // Step ID for workflow step order 2
  const stepId = 'bc7efbe0-925f-47fe-bf43-f73df4f9722f';

  return (
    <div className="w-full">
      <TemplateBasedFormWrapper
        templateId={templateId}
        stepId={stepId} 
        siswaId={siswaMagangId}
        title="Surat Pernyataan Pemagang Kepada Perusahaan Penerima"
        onSave={onSave}
        onGenerate={(fileUrl) => {
          // Handle generate success - could download file or show success message
          window.open(fileUrl, '_blank');
          onSave?.();
        }}
      />
    </div>
  );
}