import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Save, Download, Eye } from 'lucide-react';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { documentEngineService } from '@/services/documentEngineService';
import { TemplateBasedForm } from './TemplateBasedForm';
import { useToast } from '@/hooks/use-toast';

interface TemplateBasedFormWrapperProps {
  templateId: string;
  stepId: string;
  siswaId: string;
  title: string;
  onSave?: () => void;
  onGenerate?: (fileUrl: string) => void;
}

export const TemplateBasedFormWrapper: React.FC<TemplateBasedFormWrapperProps> = ({
  templateId,
  stepId,
  siswaId,
  title,
  onSave,
  onGenerate
}) => {
  const { toast } = useToast();
  const [template, setTemplate] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const templateData = await documentTemplatesService.getTemplateById(templateId);
      if (!templateData) {
        throw new Error('Template tidak ditemukan');
      }
      
      setTemplate(templateData);
    } catch (error: any) {
      console.error('Error loading template:', error);
      setError(error.message || 'Gagal memuat template');
      toast({
        title: "Error",
        description: "Gagal memuat template. Pastikan template sudah dikonfigurasi di Template Manager.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFormSave = (data: any) => {
    toast({
      title: "Success",
      description: "Data berhasil disimpan",
    });
    onSave?.();
  };

  const handleFormGenerate = (fileUrl: string) => {
    toast({
      title: "Success", 
      description: "Dokumen berhasil digenerate",
    });
    onGenerate?.(fileUrl);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Memuat template...</span>
      </div>
    );
  }

  if (error || !template) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-destructive">Template Tidak Tersedia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            {error || 'Template tidak ditemukan atau belum dikonfigurasi.'}
          </p>
          <div className="flex flex-col space-y-2 text-sm">
            <p><strong>Template ID:</strong> {templateId}</p>
            <p><strong>Step ID:</strong> {stepId}</p>
          </div>
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Untuk menggunakan form ini:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Buka Template Manager</li>
              <li>Upload gambar template untuk "{title}"</li>
              <li>Konfigurasi field positions pada template</li>
              <li>Aktifkan template</li>
            </ol>
          </div>
          <Button onClick={loadTemplate} variant="outline">
            Coba Lagi
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>Template: {template.title}</p>
            <p>Type: {template.template_type}</p>
            {template.description && <p>Deskripsi: {template.description}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Template-Based Form */}
      <TemplateBasedForm
        templateId={templateId}
        stepId={stepId}
        siswaId={siswaId}
        onSubmit={handleFormSave}
        onGenerate={handleFormGenerate}
      />
    </div>
  );
};