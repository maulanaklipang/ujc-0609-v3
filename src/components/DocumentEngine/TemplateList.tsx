import React, { useMemo, useState } from 'react';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TemplatePreviewDialog } from './TemplatePreviewDialog';
import { TemplatePageManagerDialog } from './TemplatePageManagerDialog';
import { TemplateFieldDesignerDialog } from './TemplateFieldDesignerDialog';
import { TemplateHtmlDesignerDialog } from './TemplateHtmlDesignerDialog';
import { FileText, Eye, Settings, Code, Layout } from 'lucide-react';
export function TemplateList() {
  const [templates, setTemplates] = React.useState<any[]>([]);
  const [steps, setSteps] = React.useState<any[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = React.useState(true);
  const [isLoadingSteps, setIsLoadingSteps] = React.useState(true);
  
  React.useEffect(() => {
    const loadData = async () => {
      try {
        const [templatesData, stepsData] = await Promise.all([
          documentTemplatesService.listTemplates(),
          documentTemplatesService.listWorkflowSteps()
        ]);
        setTemplates(templatesData);
        setSteps(stepsData);
      } catch (error) {
        console.error('Error loading template data:', error);
      } finally {
        setIsLoadingTemplates(false);
        setIsLoadingSteps(false);
      }
    };
    loadData();
  }, []);
  const [openPreview, setOpenPreview] = useState(false);
  const [openPageManager, setOpenPageManager] = useState(false);
  const [openFieldDesigner, setOpenFieldDesigner] = useState(false);
  const [openHtmlDesigner, setOpenHtmlDesigner] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any | null>(null);
  if (isLoadingTemplates || isLoadingSteps) {
    return <div className="text-muted-foreground">Memuat template & langkah workflow...</div>;
  }

  // Gabungkan berdasarkan workflow steps agar jumlah baris mengikuti jumlah langkah workflow
  const rows = useMemo(() => {
    return (steps || []).map((step: any) => {
      const template = (templates || []).find((t: any) => t.id === step.template_id) || null;
      return { step, template };
    });
  }, [steps, templates]);

  if (rows.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">Belum ada template dokumen</h3>
        <p className="text-muted-foreground">Silakan buat workflow steps terlebih dahulu</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rows.map(({ step, template }: any) => (
          <Card key={step.id} className="group hover:shadow-lg transition-all duration-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <CardTitle className="text-lg">{step.title}</CardTitle>
                </div>
                <Badge className="text-xs">{step.order_index}</Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Layout className="w-4 h-4" />
                <span className="capitalize">{template?.template_type || 'Belum ada template'}</span>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status:</span>
                {template ? (
                  <Badge variant={template.is_active ? 'default' : 'secondary'}>
                    {template.is_active ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                ) : (
                  <Badge variant="secondary">Belum ada template</Badge>
                )}
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Diperbarui:</span>
                <span className="text-muted-foreground">
                  {template?.updated_at ? new Date(template.updated_at).toLocaleDateString() : '-'}
                </span>
              </div>

              <div className="pt-2 border-t border-border">
                <p className="text-sm font-medium mb-3">Aksi yang tersedia:</p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 text-xs"
                    onClick={() => {
                      if (!template) return;
                      setSelectedTemplate(template);
                      setOpenPreview(true);
                    }}
                    disabled={!template}
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    Lihat
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-9 text-xs"
                    onClick={() => {
                      if (!template) return;
                      setSelectedTemplate(template);
                      setOpenPageManager(true);
                    }}
                    disabled={!template}
                  >
                    <Layout className="w-3 h-3 mr-1" />
                    Halaman
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-9 text-xs"
                    onClick={() => {
                      if (!template) return;
                      setSelectedTemplate(template);
                      setOpenFieldDesigner(true);
                    }}
                    disabled={!template}
                  >
                    <Settings className="w-3 h-3 mr-1" />
                    Field
                  </Button>
                  
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-9 text-xs"
                    onClick={() => {
                      if (!template) return;
                      setSelectedTemplate(template);
                      setOpenHtmlDesigner(true);
                    }}
                    disabled={!template}
                  >
                    <Code className="w-3 h-3 mr-1" />
                    HTML
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Preview & Managers */}
      {selectedTemplate && (
        <>
          <TemplatePreviewDialog
            open={openPreview}
            onOpenChange={(o) => {
              setOpenPreview(o);
              if (!o) setSelectedTemplate(null);
            }}
            template={selectedTemplate}
          />
          <TemplatePageManagerDialog
            open={openPageManager}
            onOpenChange={(o) => {
              setOpenPageManager(o);
              if (!o) setSelectedTemplate(null);
            }}
            template={selectedTemplate}
          />
          <TemplateFieldDesignerDialog
            open={openFieldDesigner}
            onOpenChange={(o) => {
              setOpenFieldDesigner(o);
              if (!o) setSelectedTemplate(null);
            }}
            template={selectedTemplate}
          />
          <TemplateHtmlDesignerDialog
            open={openHtmlDesigner}
            onOpenChange={(o) => {
              setOpenHtmlDesigner(o);
              if (!o) setSelectedTemplate(null);
            }}
            template={selectedTemplate}
          />
        </>
      )}
    </div>
  );
}
