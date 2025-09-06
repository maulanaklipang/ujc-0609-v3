import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Upload, Image, Settings, Eye, AlertTriangle, CheckCircle } from 'lucide-react';
import { TemplatePageManagerDialog } from './TemplatePageManagerDialog';
import { TemplateImageUploader } from './TemplateImageUploader';
import { TemplatePreviewDialog } from './TemplatePreviewDialog';

interface TemplateManagerCardProps {
  template: {
    id: string;
    title: string;
    template_type: string;
    order_index: number;
    is_active: boolean;
    description?: string;
  };
  pageCount?: number;
  fieldCount?: number;
  hasImages?: boolean;
  onUpload?: () => void;
}

export function TemplateManagerCard({ 
  template, 
  pageCount = 0, 
  fieldCount = 0, 
  hasImages = false,
  onUpload 
}: TemplateManagerCardProps) {
  const [showPageManager, setShowPageManager] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const getStatusInfo = () => {
    if (template.template_type === 'html') {
      return {
        status: 'configured',
        color: 'bg-green-500',
        icon: CheckCircle,
        label: 'HTML Template'
      };
    }

    if (!hasImages) {
      return {
        status: 'needs-images',
        color: 'bg-red-500',
        icon: AlertTriangle,
        label: 'No Images'
      };
    }

    if (pageCount > 0 && fieldCount === 0) {
      return {
        status: 'needs-fields',
        color: 'bg-yellow-500',
        icon: AlertTriangle,
        label: 'Needs Fields'
      };
    }

    if (pageCount > 0 && fieldCount > 0) {
      return {
        status: 'configured',
        color: 'bg-green-500',
        icon: CheckCircle,
        label: 'Ready'
      };
    }

    return {
      status: 'incomplete',
      color: 'bg-gray-500',
      icon: AlertTriangle,
      label: 'Not Configured'
    };
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;
  const completion = template.template_type === 'html' ? 100 : 
    (hasImages ? 50 : 0) + (fieldCount > 0 ? 50 : 0);

  return (
    <>
      <Card className="relative overflow-hidden border border-border/50 hover:border-border transition-colors">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg font-semibold text-foreground line-clamp-2">
                {template.order_index}. {template.title}
              </CardTitle>
              {template.description && (
                <p className="text-sm text-muted-foreground mt-1">{template.description}</p>
              )}
            </div>
            <Badge variant={statusInfo.status === 'configured' ? 'default' : 'secondary'} 
                   className={`ml-2 ${statusInfo.color} text-white`}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusInfo.label}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Progress and Stats */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Completion</span>
              <span>{completion}%</span>
            </div>
            <Progress value={completion} className="h-2" />
          </div>

          {/* Template Info */}
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-medium text-foreground">{template.template_type.toUpperCase()}</div>
              <div className="text-muted-foreground">Type</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-foreground">{pageCount}</div>
              <div className="text-muted-foreground">Pages</div>
            </div>
            <div className="text-center">
              <div className="font-medium text-foreground">{fieldCount}</div>
              <div className="text-muted-foreground">Fields</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            {template.template_type === 'image' && (
              <>
                {!hasImages ? (
                  <Button 
                    onClick={() => setShowUploader(true)}
                    size="sm" 
                    className="flex-1"
                    variant="default"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Images
                  </Button>
                ) : (
                  <Button 
                    onClick={() => setShowPageManager(true)}
                    size="sm" 
                    variant="outline"
                    className="flex-1"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Manage
                  </Button>
                )}
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => setShowPreview(true)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </>
            )}
            
            {template.template_type === 'html' && (
              <>
                <Button 
                  onClick={() => setShowPreview(true)}
                  size="sm" 
                  variant="outline"
                  className="flex-1"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configure HTML
                </Button>
                <Button 
                  size="sm" 
                  variant="ghost"
                  onClick={() => setShowPreview(true)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>

          {/* Status Messages */}
          {!hasImages && template.template_type === 'image' && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                Template membutuhkan gambar acuan untuk layout dan field positioning
              </p>
            </div>
          )}

          {hasImages && fieldCount === 0 && template.template_type === 'image' && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-blue-800">
                Silakan atur field positioning untuk data siswa pada template
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <TemplatePageManagerDialog
        open={showPageManager}
        onOpenChange={setShowPageManager}
        template={template}
      />

      <TemplatePreviewDialog
        open={showPreview}
        onOpenChange={setShowPreview}
        template={template}
      />

      {showUploader && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Upload Template Images</h3>
              <Button variant="ghost" size="sm" onClick={() => setShowUploader(false)}>
                ×
              </Button>
            </div>
            <TemplateImageUploader 
              templateId={template.id} 
              onUploadComplete={() => {
                setShowUploader(false);
                onUpload?.();
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}