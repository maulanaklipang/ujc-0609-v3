import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { TemplateManagerCard } from './TemplateManagerCard';

import { documentTemplatesService } from '@/services/documentTemplatesService';
import { Upload, Search, Filter, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TemplateStats {
  total: number;
  configured: number;
  needsImages: number;
  needsFields: number;
  htmlTemplates: number;
  imageTemplates: number;
}

export function TemplateManagerDashboard() {
  const [templates, setTemplates] = useState<any[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  
  const refetch = async () => {
    try {
      const templatesData = await documentTemplatesService.listTemplates();
      setTemplates(templatesData);
    } catch (error) {
      console.error('Error refetching templates:', error);
    }
  };
  
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const templatesData = await documentTemplatesService.listTemplates();
        setTemplates(templatesData);
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setIsLoadingTemplates(false);
      }
    };
    loadTemplates();
  }, []);
  const [templatePages, setTemplatePages] = useState<Record<string, any[]>>({});
  const [templateFields, setTemplateFields] = useState<Record<string, any[]>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const { toast } = useToast();

  const loadTemplateData = async () => {
    if (!templates.length) return;

    try {
      // Load pages and fields for each template
      const pagesMap: Record<string, any[]> = {};
      const fieldsMap: Record<string, any[]> = {};

      await Promise.all(
        templates.map(async (template) => {
          try {
            const [pages, fields] = await Promise.all([
              documentTemplatesService.listTemplatePages(template.id),
              documentTemplatesService.listTemplateFields(template.id)
            ]);
            pagesMap[template.id] = pages || [];
            fieldsMap[template.id] = fields || [];
          } catch (error) {
            console.warn(`Failed to load data for template ${template.id}:`, error);
            pagesMap[template.id] = [];
            fieldsMap[template.id] = [];
          }
        })
      );

      setTemplatePages(pagesMap);
      setTemplateFields(fieldsMap);
    } catch (error) {
      console.error('Error loading template data:', error);
      toast({
        title: "Error",
        description: "Failed to load template data",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    loadTemplateData();
  }, [templates]);

  const handleTemplateUpdate = () => {
    refetch();
    loadTemplateData();
  };

  const getTemplateStats = (): TemplateStats => {
    const stats: TemplateStats = {
      total: templates.length,
      configured: 0,
      needsImages: 0,
      needsFields: 0,
      htmlTemplates: 0,
      imageTemplates: 0
    };

    templates.forEach(template => {
      const pages = templatePages[template.id] || [];
      const fields = templateFields[template.id] || [];
      const hasImages = pages.length > 0;

      if (template.template_type === 'html') {
        stats.htmlTemplates++;
        stats.configured++;
      } else {
        stats.imageTemplates++;
        if (!hasImages) {
          stats.needsImages++;
        } else if (fields.length === 0) {
          stats.needsFields++;
        } else {
          stats.configured++;
        }
      }
    });

    return stats;
  };

  const getFilteredTemplates = () => {
    let filtered = templates.filter(template =>
      template.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filterStatus !== 'all') {
      filtered = filtered.filter(template => {
        const pages = templatePages[template.id] || [];
        const fields = templateFields[template.id] || [];
        const hasImages = pages.length > 0;

        switch (filterStatus) {
          case 'configured':
            return template.template_type === 'html' || (hasImages && fields.length > 0);
          case 'needs-images':
            return template.template_type === 'image' && !hasImages;
          case 'needs-fields':
            return template.template_type === 'image' && hasImages && fields.length === 0;
          default:
            return true;
        }
      });
    }

    return filtered.sort((a, b) => a.order_index - b.order_index);
  };

  const stats = getTemplateStats();
  const configurationProgress = stats.total > 0 ? Math.round((stats.configured / stats.total) * 100) : 0;
  const filteredTemplates = getFilteredTemplates();

  if (isLoadingTemplates) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-8 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Templates</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                <Upload className="h-4 w-4 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Configured</p>
                <p className="text-2xl font-bold text-green-600">{stats.configured}</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Need Images</p>
                <p className="text-2xl font-bold text-red-600">{stats.needsImages}</p>
              </div>
              <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Need Fields</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.needsFields}</p>
              </div>
              <div className="h-8 w-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="h-4 w-4 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Configuration Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Configuration Progress</span>
            <Badge variant={configurationProgress === 100 ? "default" : "secondary"}>
              {configurationProgress}% Complete
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={configurationProgress} className="h-3" />
          <p className="text-sm text-muted-foreground mt-2">
            {stats.configured} of {stats.total} templates configured and ready to use
          </p>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant={filterStatus === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('all')}
          >
            All ({stats.total})
          </Button>
          <Button
            variant={filterStatus === 'needs-images' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('needs-images')}
          >
            Need Images ({stats.needsImages})
          </Button>
          <Button
            variant={filterStatus === 'needs-fields' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('needs-fields')}
          >
            Need Fields ({stats.needsFields})
          </Button>
          <Button
            variant={filterStatus === 'configured' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterStatus('configured')}
          >
            Ready ({stats.configured})
          </Button>
        </div>
      </div>

      {/* Template Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <TemplateManagerCard
            key={template.id}
            template={template}
            pageCount={templatePages[template.id]?.length || 0}
            fieldCount={templateFields[template.id]?.length || 0}
            hasImages={(templatePages[template.id]?.length || 0) > 0}
            onUpload={handleTemplateUpdate}
          />
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <div className="text-muted-foreground">
              <Filter className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No templates found</p>
              <p className="text-sm">Try adjusting your search or filter criteria</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}