import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { Save, Eye, Code, FileText, Variable, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface TemplateHTMLEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: any | null;
  onClose: () => void;
}

export function TemplateHTMLEditorDialog({ 
  open, 
  onOpenChange, 
  template, 
  onClose 
}: TemplateHTMLEditorDialogProps) {
  const [htmlContent, setHtmlContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [variables, setVariables] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Common variables that can be used in templates
  const commonVariables = [
    { key: 'siswa.nama', description: 'Student name' },
    { key: 'siswa.nik', description: 'Student ID number' },
    { key: 'siswa.email', description: 'Student email' },
    { key: 'siswa.telepon', description: 'Student phone' },
    { key: 'siswa.alamat', description: 'Student address' },
    { key: 'siswa.tanggal_lahir', description: 'Student birth date' },
    { key: 'siswa.tempat_lahir', description: 'Student birth place' },
    { key: 'perusahaan.nama', description: 'Company name' },
    { key: 'perusahaan.kode', description: 'Company code' },
    { key: 'program.nama', description: 'Program name' },
    { key: 'program.kode', description: 'Program code' },
    { key: 'kumiai.nama', description: 'Kumiai name' },
    { key: 'posisi_kerja.posisi', description: 'Job position' },
    { key: 'siswa_magang.status_magang', description: 'Internship status' },
    { key: 'siswa_magang.lokasi', description: 'Internship location' },
  ];

  useEffect(() => {
    if (open && template) {
      const content = template.template_content || '';
      setHtmlContent(content);
      setOriginalContent(content);
      setVariables(template.variables || {});
      setHasChanges(false);
    }
  }, [open, template]);

  useEffect(() => {
    setHasChanges(htmlContent !== originalContent);
  }, [htmlContent, originalContent]);

  const handleSave = async () => {
    if (!template?.id) return;
    
    setSaving(true);
    try {
      await documentTemplatesService.updateTemplate(template.id, {
        template_content: htmlContent,
        variables: variables,
        updated_at: new Date().toISOString()
      });
      
      setOriginalContent(htmlContent);
      setHasChanges(false);
      toast.success('Template saved successfully');
    } catch (error) {
      console.error('Failed to save template:', error);
      toast.error('Failed to save template');
    } finally {
      setSaving(false);
    }
  };

  const insertVariable = (variable: string) => {
    const textarea = document.getElementById('html-editor') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const variableTag = `{{ ${variable} }}`;
      const newContent = htmlContent.substring(0, start) + variableTag + htmlContent.substring(end);
      setHtmlContent(newContent);
      
      // Set cursor position after the inserted variable
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + variableTag.length, start + variableTag.length);
      }, 0);
    }
  };

  const copyVariable = (variable: string) => {
    navigator.clipboard.writeText(`{{ ${variable} }}`);
    toast.success('Variable copied to clipboard');
  };

  // Generate preview with sample data
  const generatePreview = () => {
    let preview = htmlContent;
    
    // Replace variables with sample data
    commonVariables.forEach(({ key }) => {
      const regex = new RegExp(`{{\\s*${key.replace('.', '\\.')}\\s*}}`, 'g');
      let sampleValue = '';
      
      switch (key) {
        case 'siswa.nama':
          sampleValue = 'John Doe';
          break;
        case 'siswa.nik':
          sampleValue = '1234567890123456';
          break;
        case 'siswa.email':
          sampleValue = 'john.doe@example.com';
          break;
        case 'siswa.telepon':
          sampleValue = '+62 123 456 7890';
          break;
        case 'siswa.alamat':
          sampleValue = 'Jl. Contoh No. 123, Jakarta';
          break;
        case 'siswa.tanggal_lahir':
          sampleValue = '1995-01-15';
          break;
        case 'siswa.tempat_lahir':
          sampleValue = 'Jakarta';
          break;
        case 'perusahaan.nama':
          sampleValue = 'PT Contoh Perusahaan';
          break;
        case 'perusahaan.kode':
          sampleValue = 'CP001';
          break;
        case 'program.nama':
          sampleValue = 'Technical Intern Training Program';
          break;
        case 'kumiai.nama':
          sampleValue = 'Tokyo Kumiai';
          break;
        case 'posisi_kerja.posisi':
          sampleValue = 'Machine Operator';
          break;
        case 'siswa_magang.status_magang':
          sampleValue = 'Active';
          break;
        case 'siswa_magang.lokasi':
          sampleValue = 'Tokyo, Japan';
          break;
        default:
          sampleValue = `[${key}]`;
      }
      
      preview = preview.replace(regex, sampleValue);
    });
    
    return preview;
  };

  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>HTML Template Editor</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">{template.title}</p>
            </div>
            <div className="flex items-center gap-2">
              {hasChanges && <Badge variant="destructive">Unsaved Changes</Badge>}
              <Badge variant="outline">HTML Template</Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-4 h-[70vh]">
          <Tabs defaultValue="editor" className="flex-1 flex flex-col">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="editor" className="flex items-center gap-2">
                <Code className="w-4 h-4" />
                Editor
              </TabsTrigger>
              <TabsTrigger value="preview" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Preview
              </TabsTrigger>
              <TabsTrigger value="variables" className="flex items-center gap-2">
                <Variable className="w-4 h-4" />
                Variables
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 flex gap-4 mt-4">
              <TabsContent value="editor" className="flex-1 m-0">
                <div className="h-full flex flex-col gap-2">
                  <Label>HTML Content</Label>
                  <Textarea
                    id="html-editor"
                    value={htmlContent}
                    onChange={(e) => setHtmlContent(e.target.value)}
                    placeholder="Enter your HTML template content here..."
                    className="flex-1 font-mono text-sm resize-none"
                    style={{ minHeight: '400px' }}
                  />
                  <div className="text-xs text-muted-foreground">
                    Use double curly braces for variables: {`{{ variable.name }}`}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="preview" className="flex-1 m-0">
                <div className="h-full flex flex-col gap-2">
                  <Label>Preview (with sample data)</Label>
                  <div 
                    className="flex-1 border rounded p-4 bg-white overflow-auto"
                    style={{ minHeight: '400px' }}
                    dangerouslySetInnerHTML={{ __html: generatePreview() }}
                  />
                  <div className="text-xs text-muted-foreground">
                    This preview uses sample data. Actual values will be populated when generating documents.
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="variables" className="flex-1 m-0">
                <div className="h-full flex flex-col gap-2">
                  <Label>Available Variables</Label>
                  <div className="flex-1 border rounded p-4 overflow-auto">
                    <div className="space-y-3">
                      {commonVariables.map((variable) => (
                        <div key={variable.key} className="flex items-center justify-between p-2 border rounded hover:bg-muted/50">
                          <div className="flex-1">
                            <div className="font-mono text-sm font-medium">{`{{ ${variable.key} }}`}</div>
                            <div className="text-xs text-muted-foreground">{variable.description}</div>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => insertVariable(variable.key)}
                              title="Insert into editor"
                            >
                              <FileText className="w-3 h-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => copyVariable(variable.key)}
                              title="Copy to clipboard"
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Click the insert button to add variables to your template, or copy them to clipboard.
                  </div>
                </div>
              </TabsContent>

              {/* Variables Panel - Always visible on the right */}
              <div className="w-80 border-l pl-4">
                <Label className="font-medium">Quick Variables</Label>
                <div className="mt-2 space-y-2 max-h-96 overflow-y-auto">
                  {commonVariables.slice(0, 8).map((variable) => (
                    <Button
                      key={variable.key}
                      size="sm"
                      variant="outline"
                      className="w-full justify-start text-xs"
                      onClick={() => insertVariable(variable.key)}
                    >
                      <span className="font-mono">{`{{ ${variable.key} }}`}</span>
                    </Button>
                  ))}
                </div>
                
                <Separator className="my-4" />
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Template Info</Label>
                  <div className="text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type:</span>
                      <span>HTML</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Order:</span>
                      <span>{template.order_index}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status:</span>
                      <span>{template.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Tabs>
        </div>

        <Separator />

        <div className="flex justify-between items-center">
          <div className="text-sm text-muted-foreground">
            {hasChanges ? 'You have unsaved changes' : 'All changes saved'}
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onClose()}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving || !hasChanges}
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Template
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}