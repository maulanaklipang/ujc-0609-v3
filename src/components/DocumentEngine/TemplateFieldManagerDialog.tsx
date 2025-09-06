import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { Plus, Trash2, Move, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface TemplateFieldManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: any | null;
  selectedPage?: any | null;
  onClose: () => void;
}

export function TemplateFieldManagerDialog({ 
  open, 
  onOpenChange, 
  template, 
  selectedPage, 
  onClose 
}: TemplateFieldManagerDialogProps) {
  const [pages, setPages] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<any>(null);
  const [selectedField, setSelectedField] = useState<any>(null);
  const [isEditingField, setIsEditingField] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dragField, setDragField] = useState<any>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Field form state
  const [fieldForm, setFieldForm] = useState({
    field_key: '',
    label: '',
    data_path: '',
    x: 0,
    y: 0,
    font_size: 12,
    font_style: 'normal',
    align: 'left',
    color: '#000000'
  });

  const loadData = async () => {
    if (!template?.id) return;
    
    setLoading(true);
    try {
      const [pagesData, fieldsData] = await Promise.all([
        documentTemplatesService.listTemplatePages(template.id),
        documentTemplatesService.listTemplateFields(template.id)
      ]);
      
      const sortedPages = (pagesData || []).sort((a: any, b: any) => (a.page_number || 0) - (b.page_number || 0));
      setPages(sortedPages);
      setFields(fieldsData || []);
      
      // Set initial page
      if (selectedPage) {
        setCurrentPage(selectedPage);
      } else if (sortedPages.length > 0) {
        setCurrentPage(sortedPages[0]);
      }
    } catch (error) {
      console.error('Failed to load template data:', error);
      toast.error('Gagal memuat data template');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && template) {
      loadData();
    }
  }, [open, template, selectedPage]);

  const getCurrentPageFields = () => {
    if (!currentPage) return [];
    return fields.filter(field => field.page_number === currentPage.page_number);
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!currentPage || isEditingField) return;
    
    const rect = event.currentTarget.getBoundingClientRect();
    const img = event.currentTarget.querySelector('img');
    if (!img) return;
    
    const imgRect = img.getBoundingClientRect();
    const x = event.clientX - imgRect.left;
    const y = event.clientY - imgRect.top;
    
    // Convert to actual image coordinates
    const scaleX = currentPage.width_px / img.clientWidth;
    const scaleY = currentPage.height_px / img.clientHeight;
    
    const actualX = x * scaleX;
    const actualY = y * scaleY;
    
    setFieldForm({
      field_key: '',
      label: '',
      data_path: '',
      x: Math.round(actualX),
      y: Math.round(actualY),
      font_size: 12,
      font_style: 'normal',
      align: 'left',
      color: '#000000'
    });
    
    setSelectedField(null);
    setIsEditingField(true);
  };

  const handleFieldClick = (field: any, event: React.MouseEvent) => {
    event.stopPropagation();
    setSelectedField(field);
    setFieldForm({
      field_key: field.field_key || '',
      label: field.label || '',
      data_path: field.data_path || '',
      x: field.x || 0,
      y: field.y || 0,
      font_size: field.font_size || 12,
      font_style: field.font_style || 'normal',
      align: field.align || 'left',
      color: field.color || '#000000'
    });
    setIsEditingField(true);
  };

  const handleSaveField = async () => {
    if (!currentPage || !fieldForm.field_key) {
      toast.error('Field key is required');
      return;
    }

    try {
      const fieldData = {
        ...fieldForm,
        page_number: currentPage.page_number,
        template_id: template.id
      };

      if (selectedField) {
        await documentTemplatesService.updateTemplateField(selectedField.id, fieldData);
        toast.success('Field updated successfully');
      } else {
        await documentTemplatesService.addTemplateField(template.id, fieldData);
        toast.success('Field added successfully');
      }

      await loadData();
      setIsEditingField(false);
      setSelectedField(null);
    } catch (error) {
      console.error('Failed to save field:', error);
      toast.error('Failed to save field');
    }
  };

  const handleDeleteField = async (field: any) => {
    try {
      await documentTemplatesService.deleteTemplateField(field.id);
      toast.success('Field deleted successfully');
      await loadData();
      if (selectedField?.id === field.id) {
        setSelectedField(null);
        setIsEditingField(false);
      }
    } catch (error) {
      console.error('Failed to delete field:', error);
      toast.error('Failed to delete field');
    }
  };

  const handleFieldDrag = (field: any, event: React.MouseEvent) => {
    event.preventDefault();
    setDragField(field);
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!currentPage || !canvasRef.current) return;
      
      const rect = canvasRef.current.getBoundingClientRect();
      const img = canvasRef.current.querySelector('img');
      if (!img) return;
      
      const imgRect = img.getBoundingClientRect();
      const x = e.clientX - imgRect.left;
      const y = e.clientY - imgRect.top;
      
      const scaleX = currentPage.width_px / img.clientWidth;
      const scaleY = currentPage.height_px / img.clientHeight;
      
      const newField = {
        ...field,
        x: Math.max(0, Math.min(currentPage.width_px - 50, x * scaleX)),
        y: Math.max(0, Math.min(currentPage.height_px - 20, y * scaleY))
      };
      
      setFields(prev => prev.map(f => f.id === field.id ? newField : f));
    };
    
    const handleMouseUp = async () => {
      if (dragField) {
        try {
          await documentTemplatesService.updateTemplateField(dragField.id, {
            x: dragField.x,
            y: dragField.y
          });
        } catch (error) {
          console.error('Failed to update field position:', error);
          toast.error('Failed to update field position');
        }
      }
      setDragField(null);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  if (!template) return null;

  const currentPageFields = getCurrentPageFields();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Field Manager - {template.title}</DialogTitle>
        </DialogHeader>

        <div className="flex gap-4 h-[70vh]">
          {/* Left Panel - Page Selection & Field List */}
          <div className="w-80 flex flex-col gap-4">
            {/* Page Selection */}
            <div className="space-y-2">
              <Label>Select Page</Label>
              <Select 
                value={currentPage?.id || ''} 
                onValueChange={(value) => {
                  const page = pages.find(p => p.id === value);
                  setCurrentPage(page);
                  setSelectedField(null);
                  setIsEditingField(false);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a page" />
                </SelectTrigger>
                <SelectContent>
                  {pages.map((page) => (
                    <SelectItem key={page.id} value={page.id}>
                      Page {page.page_number} ({page.width_px}×{page.height_px})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Fields List */}
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <Label>Fields on Page</Label>
                <Badge variant="secondary">{currentPageFields.length}</Badge>
              </div>
              
              <ScrollArea className="flex-1 border rounded p-2">
                <div className="space-y-2">
                  {currentPageFields.map((field) => (
                    <div
                      key={field.id}
                      className={`p-2 border rounded cursor-pointer transition-colors ${
                        selectedField?.id === field.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                      }`}
                      onClick={() => handleFieldClick(field, {} as any)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-sm">{field.field_key || 'Unnamed'}</div>
                          <div className="text-xs text-muted-foreground">
                            {field.data_path || 'No data path'}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Position: {field.x}, {field.y}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteField(field);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {currentPageFields.length === 0 && (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No fields on this page.
                      <br />
                      Click on the image to add fields.
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>

            {/* Field Form */}
            {isEditingField && (
              <>
                <Separator />
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="font-medium">
                      {selectedField ? 'Edit Field' : 'New Field'}
                    </Label>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setIsEditingField(false);
                        setSelectedField(null);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs">Field Key *</Label>
                    <Input
                      value={fieldForm.field_key}
                      onChange={(e) => setFieldForm(prev => ({ ...prev, field_key: e.target.value }))}
                      placeholder="e.g., student_name"
                      className="text-sm"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs">Label</Label>
                    <Input
                      value={fieldForm.label}
                      onChange={(e) => setFieldForm(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="Display label"
                      className="text-sm"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs">Data Path</Label>
                    <Input
                      value={fieldForm.data_path}
                      onChange={(e) => setFieldForm(prev => ({ ...prev, data_path: e.target.value }))}
                      placeholder="e.g., siswa.nama"
                      className="text-sm"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label className="text-xs">X Position</Label>
                      <Input
                        type="number"
                        value={fieldForm.x}
                        onChange={(e) => setFieldForm(prev => ({ ...prev, x: parseInt(e.target.value) || 0 }))}
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Y Position</Label>
                      <Input
                        type="number"
                        value={fieldForm.y}
                        onChange={(e) => setFieldForm(prev => ({ ...prev, y: parseInt(e.target.value) || 0 }))}
                        className="text-sm"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label className="text-xs">Font Size</Label>
                      <Input
                        type="number"
                        value={fieldForm.font_size}
                        onChange={(e) => setFieldForm(prev => ({ ...prev, font_size: parseInt(e.target.value) || 12 }))}
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Font Style</Label>
                      <Select 
                        value={fieldForm.font_style} 
                        onValueChange={(value) => setFieldForm(prev => ({ ...prev, font_style: value }))}
                      >
                        <SelectTrigger className="text-sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="bold">Bold</SelectItem>
                          <SelectItem value="italic">Italic</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs">Alignment</Label>
                    <Select 
                      value={fieldForm.align} 
                      onValueChange={(value) => setFieldForm(prev => ({ ...prev, align: value }))}
                    >
                      <SelectTrigger className="text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Left</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="right">Right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button onClick={handleSaveField} className="w-full" size="sm">
                    <Save className="w-4 h-4 mr-2" />
                    {selectedField ? 'Update Field' : 'Add Field'}
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Right Panel - Canvas */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>Template Canvas</Label>
              {currentPage && (
                <Badge variant="outline">
                  {currentPage.width_px} × {currentPage.height_px}px
                </Badge>
              )}
            </div>
            
            <div className="flex-1 border rounded overflow-hidden bg-white">
              {loading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : currentPage ? (
                <div 
                  ref={canvasRef}
                  className="relative h-full overflow-auto cursor-crosshair"
                  onClick={handleCanvasClick}
                >
                  <img 
                    src={currentPage.image_url} 
                    alt={`Page ${currentPage.page_number}`}
                    className="w-full h-auto block"
                    draggable={false}
                  />
                  
                  {/* Field Overlays */}
                  {currentPageFields.map((field) => (
                    <div
                      key={field.id}
                      className={`absolute border-2 rounded cursor-move ${
                        selectedField?.id === field.id 
                          ? 'border-primary bg-primary/20' 
                          : 'border-blue-400 bg-blue-400/10 hover:border-blue-500'
                      }`}
                      style={{
                        left: `${(field.x / currentPage.width_px) * 100}%`,
                        top: `${(field.y / currentPage.height_px) * 100}%`,
                        minWidth: '60px',
                        minHeight: '20px',
                      }}
                      onClick={(e) => handleFieldClick(field, e)}
                      onMouseDown={(e) => handleFieldDrag(field, e)}
                    >
                      <div className="text-xs font-medium text-primary bg-white/90 px-1 rounded-t border-b border-primary/20">
                        {field.field_key || field.label || 'Field'}
                      </div>
                      {field.data_path && (
                        <div className="text-xs text-blue-600 bg-white/70 px-1">
                          {field.data_path}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Select a page to start editing fields
                </div>
              )}
            </div>
            
            {currentPage && (
              <div className="mt-2 text-xs text-muted-foreground">
                Click on the image to add new fields. Drag existing fields to reposition them.
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onClose()}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}