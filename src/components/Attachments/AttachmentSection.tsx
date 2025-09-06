
import React from 'react';
import { AttachmentUploader } from './AttachmentUploader';
import { AttachmentList } from './AttachmentList';

interface AttachmentSectionProps {
  siswaId: string;
}

export function AttachmentSection({ siswaId }: AttachmentSectionProps) {
  const [refreshKey, setRefreshKey] = React.useState(0);

  const handleUploadComplete = () => {
    // Force refresh the attachment list
    setRefreshKey(prev => prev + 1);
  };

  if (!siswaId) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8 text-muted-foreground">
          <p>Simpan data siswa terlebih dahulu untuk dapat mengunggah lampiran</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" key={refreshKey}>
      <AttachmentUploader 
        siswaId={siswaId} 
        onUploadComplete={handleUploadComplete}
      />
      <AttachmentList siswaId={siswaId} />
    </div>
  );
}
