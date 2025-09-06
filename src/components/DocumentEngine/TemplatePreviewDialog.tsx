import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { TemplateFieldManagerDialog } from './TemplateFieldManagerDialog';
import { TemplateHTMLEditorDialog } from './TemplateHTMLEditorDialog';
import { Eye, Edit, Settings, Download, FileText, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';

interface TemplatePreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: any | null;
}

export function TemplatePreviewDialog({ open, onOpenChange, template }: TemplatePreviewDialogProps) {
  const [pages, setPages] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFieldManager, setShowFieldManager] = useState(false);
  const [showHTMLEditor, setShowHTMLEditor] = useState(false);
  const [selectedPage, setSelectedPage] = useState<any>(null);

  const loadTemplateData = async () => {
    if (!template?.id) return;
    
    setLoading(true);
    try {
      const [pagesData, fieldsData] = await Promise.all([
        documentTemplatesService.listTemplatePages(template.id),
        documentTemplatesService.listTemplateFields(template.id)
      ]);
      
      setPages((pagesData || []).sort((a: any, b: any) => (a.page_number || 0) - (b.page_number || 0)));
      setFields(fieldsData || []);
    } catch (error) {
      console.error('Failed to load template data:', error);
      toast.error('Gagal memuat data template');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && template) {
      loadTemplateData();
    }
  }, [open, template]);

  const handleFieldManagerClose = () => {
    setShowFieldManager(false);
    setSelectedPage(null);
    loadTemplateData(); // Refresh data after field management
  };

  const handleHTMLEditorClose = () => {
    setShowHTMLEditor(false);
    loadTemplateData(); // Refresh data after HTML editing
  };

  const getPageFields = (pageNumber: number) => {
    return fields.filter(field => field.page_number === pageNumber);
  };

  if (!template) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl">Template Preview</DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">{template.title}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={template.is_active ? 'default' : 'secondary'}>
                  {template.is_active ? 'Active' : 'Inactive'}
                </Badge>
                <Badge variant="outline">
                  {template.template_type?.toUpperCase()}
                </Badge>
              </div>
            </div>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            {/* Template Actions */}
            <div className="flex gap-2 flex-wrap">
              {template.template_type === 'html' ? (
                <Button 
                  onClick={() => setShowHTMLEditor(true)}
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit HTML Template
                </Button>
              ) : (
                <>
                  <Button 
                    onClick={() => setShowFieldManager(true)}
                    size="sm"
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Manage Fields
                  </Button>
                  {pages.length > 0 && (
                    <Button 
                      onClick={() => {
                        setSelectedPage(pages[0]);
                        setShowFieldManager(true);
                      }}
                      size="sm"
                      className="flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      Edit Fields
                    </Button>
                  )}
                </>
              )}
            </div>

            <Separator />

            {/* Template Content */}
            <ScrollArea className="h-96 w-full">
              {loading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="space-y-6">
                  {template.template_type === 'html' ? (
                    /* HTML Template Preview */
                    <div className="border rounded-lg p-4 bg-background">
                      <div className="flex items-center gap-2 mb-3">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">HTML Content</span>
                      </div>
                      <div 
                        className="prose max-w-none border rounded p-4 bg-muted/30 min-h-[200px]"
                        dangerouslySetInnerHTML={{ 
                          __html: template.template_content || '<p class="text-muted-foreground">No content available</p>' 
                        }}
                      />
                    </div>
                  ) : (
                    /* Image Template Preview */
                    <div className="space-y-4">
                      {pages.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                          <p>No template pages uploaded yet</p>
                          <p className="text-sm">Upload images to create your template</p>
                        </div>
                      ) : (
                        pages.map((page, index) => {
                          const pageFields = getPageFields(page.page_number);
                          return (
                            <div key={page.id} className="border rounded-lg overflow-hidden">
                              <div className="bg-muted/30 px-4 py-2 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">Page {page.page_number}</span>
                                  <Badge variant="outline" className="text-xs">
                                    {page.width_px} × {page.height_px}px
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    {pageFields.length} field{pageFields.length !== 1 ? 's' : ''}
                                  </Badge>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setSelectedPage(page);
                                    setShowFieldManager(true);
                                  }}
                                >
                                  <Edit className="w-3 h-3 mr-1" />
                                  Edit
                                </Button>
                              </div>
                              
                              <div className="relative p-4 bg-white">
                                <img 
                                  src={page.image_url} 
                                  alt={`Template page ${page.page_number}`}
                                  className="w-full h-auto border rounded shadow-sm"
                                  style={{ maxHeight: '400px', objectFit: 'contain' }}
                                />
                                
                                {/* Field Overlay Preview */}
                                {pageFields.map((field) => (
                                  <div
                                    key={field.id}
                                    className="absolute border-2 border-primary/60 bg-primary/10 rounded"
                                    style={{
                                      left: `${(field.x / page.width_px) * 100}%`,
                                      top: `${(field.y / page.height_px) * 100}%`,
                                      minWidth: '80px',
                                      minHeight: '20px',
                                    }}
                                  >
                                    <div className="text-xs font-medium text-primary bg-primary/20 px-1 rounded-t">
                                      {field.field_key || field.label || 'Field'}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>

            {/* Template Info */}
            <Separator />
            <div className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Template Type:</span>
                <span className="font-medium">{template.template_type?.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Index:</span>
                <span className="font-medium">{template.order_index}</span>
              </div>
              {template.template_type !== 'html' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pages:</span>
                    <span className="font-medium">{pages.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Fields:</span>
                    <span className="font-medium">{fields.length}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-medium">{template.is_active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Field Manager Dialog */}
      <TemplateFieldManagerDialog
        open={showFieldManager}
        onOpenChange={setShowFieldManager}
        template={template}
        selectedPage={selectedPage}
        onClose={handleFieldManagerClose}
      />

      {/* HTML Editor Dialog */}
      <TemplateHTMLEditorDialog
        open={showHTMLEditor}
        onOpenChange={setShowHTMLEditor}
        template={template}
        onClose={handleHTMLEditorClose}
      />
    </>
  );
}