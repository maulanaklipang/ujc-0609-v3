
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, X, FileText, Loader2 } from 'lucide-react';
import { ATTACHMENT_CATEGORIES, type AttachmentCategory } from '@/types/attachment';
import { useFileUpload, useSiswaAttachments } from '@/hooks/useSiswaAttachments';
import { toast } from 'sonner';

interface AttachmentUploaderProps {
  siswaId: string;
  onUploadComplete?: () => void;
}

interface PendingUpload {
  file: File;
  kategori: AttachmentCategory;
  keterangan: string;
}

export function AttachmentUploader({ siswaId, onUploadComplete }: AttachmentUploaderProps) {
  const [pendingUploads, setPendingUploads] = useState<PendingUpload[]>([]);
  const { uploadFile, uploading } = useFileUpload();
  const { createAttachment, isCreating } = useSiswaAttachments(siswaId);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newUploads = acceptedFiles.map(file => ({
      file,
      kategori: 'Dokumen' as AttachmentCategory,
      keterangan: ''
    }));
    
    setPendingUploads(prev => [...prev, ...newUploads]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removePendingUpload = (index: number) => {
    setPendingUploads(prev => prev.filter((_, i) => i !== index));
  };

  const updatePendingUpload = (index: number, field: keyof Omit<PendingUpload, 'file'>, value: string) => {
    setPendingUploads(prev => prev.map((upload, i) => 
      i === index ? { ...upload, [field]: value } : upload
    ));
  };

  const handleUploadAll = async () => {
    if (!siswaId) {
      toast.error('ID Siswa tidak ditemukan');
      return;
    }

    for (const upload of pendingUploads) {
      try {
        const fileUrl = await uploadFile(upload.file, siswaId);
        
        await createAttachment({
          siswa_id: siswaId,
          file_name: upload.file.name,
          file_url: fileUrl,
          file_type: upload.file.type,
          file_size: upload.file.size,
          kategori: upload.kategori,
          keterangan: upload.keterangan,
        });
      } catch (error) {
        console.error('Error uploading file:', upload.file.name, error);
        toast.error(`Gagal mengunggah ${upload.file.name}`);
      }
    }

    setPendingUploads([]);
    onUploadComplete?.();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isProcessing = uploading || isCreating;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload File Lampiran
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            isDragActive 
              ? 'border-primary bg-primary/5' 
              : 'border-muted-foreground/25 hover:border-primary/50'
          }`}
        >
          <input {...getInputProps()} />
          <FileText className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          {isDragActive ? (
            <p className="text-primary">Drop file di sini...</p>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Drag & drop file atau klik untuk memilih
              </p>
              <p className="text-xs text-muted-foreground">
                Mendukung: PDF, DOC, DOCX, XLS, XLSX, PNG, JPG, JPEG, GIF (Max: 10MB)
              </p>
            </div>
          )}
        </div>

        {/* Pending Uploads */}
        {pendingUploads.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-medium">File yang akan diunggah:</h4>
            
            {pendingUploads.map((upload, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{upload.file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(upload.file.size)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removePendingUpload(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`kategori-${index}`} className="text-xs">Kategori</Label>
                      <Select
                        value={upload.kategori}
                        onValueChange={(value) => updatePendingUpload(index, 'kategori', value)}
                      >
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ATTACHMENT_CATEGORIES.map((kategori) => (
                            <SelectItem key={kategori} value={kategori}>
                              {kategori}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor={`keterangan-${index}`} className="text-xs">Keterangan (Opsional)</Label>
                      <Input
                        id={`keterangan-${index}`}
                        value={upload.keterangan}
                        onChange={(e) => updatePendingUpload(index, 'keterangan', e.target.value)}
                        placeholder="Keterangan file"
                        className="h-8"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex gap-2">
              <Button 
                onClick={handleUploadAll}
                disabled={isProcessing}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Mengunggah...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Semua File ({pendingUploads.length})
                  </>
                )}
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setPendingUploads([])}
                disabled={isProcessing}
              >
                Batal
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
