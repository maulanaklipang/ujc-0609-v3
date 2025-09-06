import React from 'react';
import { TemplateBasedFormWrapper } from '@/components/DocumentEngine/TemplateBasedFormWrapper';

interface SuratPernyataanPesertaMagangFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function SuratPernyataanPesertaMagangForm({ siswaMagangId, onSave }: SuratPernyataanPesertaMagangFormProps) {
  // Template ID for "Surat Pernyataan Peserta Magang"
  const templateId = 'bca5c5b2-9523-4c60-8b74-c197233bd815';
  // Step ID for workflow step order 5
  const stepId = '606ba4c9-c4fa-49fa-a912-7063215e9941';

  return (
    <TemplateBasedFormWrapper
      templateId={templateId}
      stepId={stepId} 
      siswaId={siswaMagangId}
      title="Surat Pernyataan Peserta Magang"
      onSave={onSave}
      onGenerate={(fileUrl) => {
        window.open(fileUrl, '_blank');
        onSave?.();
      }}
    />
  );
}