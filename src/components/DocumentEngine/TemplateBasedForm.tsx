import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Loader2, Download, Save } from 'lucide-react';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { documentEngineService } from '@/services/documentEngineService';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface TemplateField {
  id: string;
  field_key: string;
  label?: string;
  data_path?: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  font_size?: number;
  page_number: number;
  field_type?: 'text' | 'textarea' | 'date' | 'number' | 'checkbox' | 'currency';
  type?: string;
}

interface TemplatePage {
  id: string;
  page_number: number;
  image_url: string;
  width_px: number;
  height_px: number;
}

interface TemplateBasedFormProps {
  templateId: string;
  stepId: string;
  siswaId: string;
  onSubmit?: (data: any) => void;
  onGenerate?: (fileUrl: string) => void;
}

export const TemplateBasedForm: React.FC<TemplateBasedFormProps> = ({
  templateId,
  stepId,
  siswaId,
  onSubmit,
  onGenerate
}) => {
  const [pages, setPages] = useState<TemplatePage[]>([]);
  const [fields, setFields] = useState<TemplateField[]>([]);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [siswaData, setSiswaData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadTemplate();
  }, [templateId]);

  const loadTemplate = async () => {
    try {
      setLoading(true);
      
      // Load template and siswa data in parallel
      const [pagesData, fieldsData, siswaResponse] = await Promise.all([
        documentTemplatesService.listTemplatePages(templateId),
        documentTemplatesService.listTemplateFields(templateId),
        supabase.rpc('get_siswa_magang_document_data', { _siswa_magang_id: siswaId })
      ]);
      
      if (siswaResponse.error) throw siswaResponse.error;
      
      setPages(pagesData);
      setFields(fieldsData);
      setSiswaData(siswaResponse.data);

      // Initialize form data with siswa data auto-population using service helper
      const initialData = documentTemplatesService.mapSiswaDataToFields(siswaResponse.data, fieldsData);
      setFormData(initialData);
    } catch (error) {
      console.error('Failed to load template:', error);
      toast({
        title: "Error",
        description: "Gagal memuat template",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get nested values from object path
  const getValueFromPath = (obj: any, path: string): any => {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
  };

  // Helper function to format currency
  const formatCurrency = (value: string | number): string => {
    if (!value) return '';
    const num = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.-]+/g, '')) : value;
    return new Intl.NumberFormat('id-ID').format(num);
  };

  const handleFieldChange = (fieldKey: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldKey]: value
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      // Save form data to document instances or custom storage if needed
      // For now, we'll just show success message as data is auto-saved in state
      toast({
        title: "Success",
        description: "Data berhasil disimpan",
      });
      
      onSubmit?.(formData);
    } catch (error) {
      console.error('Save error:', error);
      toast({
        title: "Error", 
        description: "Gagal menyimpan data",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      
      // Call the document engine to generate PDF
      const results = await documentEngineService.bulkGenerate({
        templateId,
        stepId,
        siswaIds: [siswaId]
      });

      const result = results.find(r => r.siswaId === siswaId);
      if (result?.success && result.fileUrl) {
        toast({
          title: "Success",
          description: "Dokumen berhasil digenerate",
        });
        onGenerate?.(result.fileUrl);
      } else {
        throw new Error(result?.error || 'Generate failed');
      }
    } catch (error) {
      console.error('Generate error:', error);
      toast({
        title: "Error",
        description: "Gagal generate dokumen",
        variant: "destructive"
      });
    } finally {
      setGenerating(false);
    }
  };

  const renderFieldInput = (field: TemplateField) => {
    const value = formData[field.field_key] || '';
    const fieldType = field.type || field.field_type || 'text';
    
    switch (fieldType) {
      case 'textarea':
        return (
          <Textarea
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            placeholder={field.label}
            className="min-h-[80px]"
          />
        );
      case 'date':
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
          />
        );
      case 'number':
        return (
          <Input
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            placeholder={field.label}
            className="text-center"
          />
        );
      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={!!value}
              onChange={(e) => handleFieldChange(field.field_key, e.target.checked)}
              className="rounded border border-input"
            />
            <span className="text-sm">{field.label}</span>
          </div>
        );
      case 'currency':
        return (
          <Input
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            placeholder={field.label}
            type="text"
            className="text-right"
            onBlur={(e) => {
              const formatted = formatCurrency(e.target.value);
              handleFieldChange(field.field_key, formatted);
            }}
          />
        );
      default:
        return (
          <Input
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.field_key, e.target.value)}
            placeholder={field.label}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Memuat template...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Siswa Info Header */}
      {siswaData && (
        <Card className="p-4 bg-muted/30">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <Label className="font-medium">Nama Peserta</Label>
              <p className="text-muted-foreground">{siswaData.siswa?.nama || '-'}</p>
            </div>
            <div>
              <Label className="font-medium">Perusahaan</Label>
              <p className="text-muted-foreground">{siswaData.perusahaan?.nama || '-'}</p>
            </div>
            <div>
              <Label className="font-medium">Program</Label>
              <p className="text-muted-foreground">{siswaData.program?.nama || '-'}</p>
            </div>
            <div>
              <Label className="font-medium">Status</Label>
              <p className="text-muted-foreground">{siswaData.status_magang || '-'}</p>
            </div>
          </div>
        </Card>
      )}

      {pages.map((page) => {
        const pageFields = fields.filter(f => f.page_number === page.page_number);
        const scale = 0.6; // Scale down for display

        return (
          <Card key={page.id} className="p-4">
            <h3 className="text-lg font-semibold mb-4">
              Halaman {page.page_number}
            </h3>
            
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Template Preview */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Preview Template</Label>
                <div 
                  className="relative border rounded-lg overflow-hidden bg-white"
                  style={{ 
                    width: page.width_px * scale,
                    height: page.height_px * scale 
                  }}
                >
                  <img
                    src={page.image_url}
                    alt={`Template page ${page.page_number}`}
                    className="w-full h-full object-fill"
                  />
                  
                  {/* Field markers overlay */}
                  {pageFields.map((field) => (
                    <div
                      key={field.id}
                      className="absolute border-2 border-primary/50 bg-primary/10 rounded"
                      style={{
                        left: field.x * scale,
                        top: field.y * scale,
                        width: (field.width || 100) * scale,
                        height: (field.height || 20) * scale,
                      }}
                      title={field.label || field.field_key}
                    />
                  ))}
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Data Entry</Label>
                <div className="space-y-3">
                  {pageFields.map((field) => (
                    <div key={field.id} className="space-y-1">
                      <Label className="text-sm">
                        {field.label || field.field_key}
                      </Label>
                      {renderFieldInput(field)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        );
      })}

      <div className="flex justify-end space-x-3">
        <Button
          onClick={handleSave}
          disabled={saving}
          variant="outline"
          className="flex items-center gap-2"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {saving ? 'Menyimpan...' : 'Simpan Data'}
        </Button>
        
        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {generating ? 'Generating...' : 'Generate PDF'}
        </Button>
      </div>
    </div>
  );
};