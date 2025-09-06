import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Upload, Loader2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { removeBackground, loadImage } from '@/lib/backgroundRemoval';

interface AdvancedPhotoUploadProps {
  value: string;
  onChange: (url: string) => void;
  name?: string;
}

export function AdvancedPhotoUpload({ value, onChange, name }: AdvancedPhotoUploadProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      
      // Load image
      const imageElement = await loadImage(file);
      
      // Remove background
      const processedBlob = await removeBackground(imageElement);
      
      // Create URL for preview
      const processedUrl = URL.createObjectURL(processedBlob);
      setProcessedImage(processedUrl);
      
      // Here you would upload to Supabase storage
      // For now, just call onChange with the processed URL
      onChange(processedUrl);
      
      toast.success('Background berhasil dihapus');
    } catch (error) {
      console.error('Error processing image:', error);
      toast.error('Gagal memproses gambar');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="text-center">
          <Avatar className="h-32 w-32 mx-auto">
            <AvatarImage src={processedImage || value} alt={name} />
            <AvatarFallback className="text-2xl">
              {name?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
        </div>

        <div className="space-y-2">
          <Button
            onClick={handleClick}
            disabled={isProcessing}
            className="w-full"
            variant="outline"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <Camera className="mr-2 h-4 w-4" />
                Upload & Hapus Background
              </>
            )}
          </Button>

          {processedImage && (
            <Button
              onClick={() => {
                const link = document.createElement('a');
                link.href = processedImage;
                link.download = `${name || 'photo'}_no_bg.png`;
                link.click();
              }}
              variant="secondary"
              className="w-full"
            >
              <Download className="mr-2 h-4 w-4" />
              Download Hasil
            </Button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />

        <p className="text-sm text-muted-foreground text-center">
          Upload foto untuk otomatis menghapus background menggunakan AI
        </p>
      </div>
    </Card>
  );
}