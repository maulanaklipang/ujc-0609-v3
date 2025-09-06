import React, { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, X, Image, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useDropzone } from 'react-dropzone';

interface TemplateImageUploaderProps {
  templateId: string;
  onUploadComplete?: () => void;
}

export const TemplateImageUploader: React.FC<TemplateImageUploaderProps> = ({ templateId, onUploadComplete }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const imageFiles = acceptedFiles.filter(file => file.type.startsWith('image/'));
    if (imageFiles.length !== acceptedFiles.length) {
      toast({
        title: "Warning",
        description: "Only image files are accepted. Some files were ignored.",
        variant: "destructive"
      });
    }
    setUploadQueue(prev => [...prev, ...imageFiles]);
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp']
    },
    multiple: true
  });

  const handleSingleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please upload an image file",
        variant: "destructive"
      });
      return;
    }

    setUploadQueue([file]);
  };

  const uploadFile = async (file: File, index: number) => {
    try {
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
      
      const result = await documentTemplatesService.addTemplatePage(templateId, file);
      
      setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
      
      return result;
    } catch (error) {
      console.error('Upload error for file:', file.name, error);
      throw error;
    }
  };

  const handleBulkUpload = async () => {
    if (uploadQueue.length === 0) return;

    setUploading(true);
    let successCount = 0;
    let errorCount = 0;

    try {
      for (let i = 0; i < uploadQueue.length; i++) {
        const file = uploadQueue[i];
        try {
          await uploadFile(file, i);
          successCount++;
        } catch (error) {
          errorCount++;
        }
      }

      if (successCount > 0) {
        toast({
          title: "Upload Complete",
          description: `${successCount} image(s) uploaded successfully${errorCount > 0 ? `, ${errorCount} failed` : ''}`,
          variant: successCount === uploadQueue.length ? "default" : "destructive"
        });
      }

      if (successCount > 0) {
        setUploadQueue([]);
        setUploadProgress({});
        onUploadComplete?.();
      }
    } catch (error) {
      console.error('Bulk upload error:', error);
      toast({
        title: "Error",
        description: "Failed to upload images",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const removeFromQueue = (index: number) => {
    setUploadQueue(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload Template Images</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload Japanese template images to use as form backgrounds. You can upload multiple files at once.
            </p>
            
            {/* Drag & Drop Area */}
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive 
                  ? 'border-primary bg-primary/5' 
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              {isDragActive ? (
                <p className="text-primary">Drop the files here...</p>
              ) : (
                <div>
                  <p className="text-foreground font-medium mb-1">
                    Drag & drop images here, or click to select
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports PNG, JPG, JPEG, GIF, BMP, WebP
                  </p>
                </div>
              )}
            </div>

            {/* File Input Fallback */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">Or select files traditionally:</p>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={handleSingleFileUpload}
                disabled={uploading}
                className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              Upload Queue ({uploadQueue.length} files)
              <Button 
                onClick={handleBulkUpload} 
                disabled={uploading}
                size="sm"
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload All
                  </>
                )}
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {uploadQueue.map((file, index) => (
                <div key={`${file.name}-${index}`} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Image className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {uploadProgress[file.name] !== undefined && (
                      <div className="flex items-center space-x-2">
                        {uploadProgress[file.name] === 100 ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        )}
                        <span className="text-xs font-medium">{uploadProgress[file.name]}%</span>
                      </div>
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromQueue(index)}
                      disabled={uploading}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};