import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Trash2, Database, Loader2, CheckCircle } from 'lucide-react';
import { useMockDataGenerator } from '@/hooks/useMockDataGenerator';
import { useToast } from '@/hooks/use-toast';

interface EntityConfig {
  id: string;
  name: string;
  description: string;
  defaultCount: number;
  maxCount: number;
  enabled: boolean;
}

const defaultEntityConfigs: EntityConfig[] = [
  {
    id: 'kumiai',
    name: 'Kumiai (組合)',
    description: 'Koperasi/Organisasi Jepang',
    defaultCount: 5,
    maxCount: 20,
    enabled: true
  },
  {
    id: 'perusahaan',
    name: 'Perusahaan',
    description: 'Perusahaan Mitra Jepang',
    defaultCount: 15,
    maxCount: 50,
    enabled: true
  },
  {
    id: 'program',
    name: 'Program',
    description: 'Program Pelatihan',
    defaultCount: 8,
    maxCount: 30,
    enabled: true
  },
  {
    id: 'jenis_kerja',
    name: 'Jenis Kerja',
    description: 'Kategori Pekerjaan',
    defaultCount: 12,
    maxCount: 40,
    enabled: true
  },
  {
    id: 'posisi_kerja',
    name: 'Posisi Kerja',
    description: 'Posisi/Lowongan Kerja',
    defaultCount: 25,
    maxCount: 100,
    enabled: true
  }
];

export function MockDataGenerator() {
  const [entityConfigs, setEntityConfigs] = useState<EntityConfig[]>(defaultEntityConfigs);
  const [clearExisting, setClearExisting] = useState(false);
  const { generateMockData, isGenerating, progress, lastGenerated } = useMockDataGenerator();
  const { toast } = useToast();

  const updateEntityConfig = (id: string, field: keyof EntityConfig, value: any) => {
    setEntityConfigs(prev => prev.map(config => 
      config.id === id ? { ...config, [field]: value } : config
    ));
  };

  const handleGenerate = async () => {
    const enabledConfigs = entityConfigs.filter(config => config.enabled);
    
    if (enabledConfigs.length === 0) {
      toast({
        title: "Error",
        description: "Pilih minimal satu entitas untuk di-generate",
        variant: "destructive"
      });
      return;
    }

    const generationConfig = enabledConfigs.reduce((acc, config) => ({
      ...acc,
      [config.id]: config.defaultCount
    }), {});

    try {
      await generateMockData({
        entities: generationConfig,
        clearExisting
      });
      
      toast({
        title: "Mock Data Generated",
        description: `Successfully generated mock data for ${enabledConfigs.length} entities`
      });
    } catch (error) {
      toast({
        title: "Generation Failed", 
        description: error instanceof Error ? error.message : "Failed to generate mock data",
        variant: "destructive"
      });
    }
  };

  const totalEntities = entityConfigs.filter(c => c.enabled).length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5" />
          Mock Data Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertDescription>
            Generate realistic mock data untuk development dan testing. 
            Data akan dibuat dengan relasi yang konsisten dan nilai yang realistis.
          </AlertDescription>
        </Alert>

        {/* Entity Configuration */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Entitas yang akan di-generate:</Label>
            <Badge variant="outline">
              {entityConfigs.filter(c => c.enabled).length} selected
            </Badge>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {entityConfigs.map(config => (
              <Card key={config.id} className={`p-4 ${config.enabled ? 'ring-1 ring-primary' : ''}`}>
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Checkbox
                      checked={config.enabled}
                      onCheckedChange={(checked) => 
                        updateEntityConfig(config.id, 'enabled', checked)
                      }
                      className="mt-0.5"
                    />
                    <div className="flex-1 min-w-0">
                      <Label className="text-sm font-medium">{config.name}</Label>
                      <p className="text-xs text-muted-foreground mt-1">
                        {config.description}
                      </p>
                    </div>
                  </div>
                  
                  {config.enabled && (
                    <div className="space-y-2">
                      <Label className="text-xs">Jumlah:</Label>
                      <Input
                        type="number"
                        min={1}
                        max={config.maxCount}
                        value={config.defaultCount}
                        onChange={(e) => 
                          updateEntityConfig(config.id, 'defaultCount', parseInt(e.target.value) || 1)
                        }
                        className="h-8"
                      />
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Options */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="clearExisting"
              checked={clearExisting}
              onCheckedChange={(checked) => setClearExisting(checked === true)}
            />
            <Label htmlFor="clearExisting" className="text-sm">
              Clear existing data sebelum generate
            </Label>
          </div>
        </div>

        {/* Progress */}
        {isGenerating && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm">Progress:</Label>
              <Badge variant="secondary">
                {Math.round(progress)}%
              </Badge>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-muted-foreground">
              Generating mock data... ({progress.toFixed(1)}%)
            </p>
          </div>
        )}

        {/* Last Generated Info */}
        {lastGenerated && !isGenerating && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Last generated: {new Date(lastGenerated).toLocaleString('id-ID')} - 
              {totalEntities} entities created successfully
            </AlertDescription>
          </Alert>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button 
            onClick={handleGenerate}
            disabled={isGenerating || entityConfigs.filter(c => c.enabled).length === 0}
            className="flex-1"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Database className="mr-2 h-4 w-4" />
                Generate Mock Data
              </>
            )}
          </Button>
          
          {clearExisting && (
            <Button variant="destructive" size="icon" disabled={isGenerating}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}