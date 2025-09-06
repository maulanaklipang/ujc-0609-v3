import React, { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { useWorkflowDokumen } from '@/hooks/useWorkflowDokumen';
import { documentEngineService } from '@/services/documentEngineService';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

interface TemplateGenerateBulkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TemplateGenerateBulkDialog({ open, onOpenChange }: TemplateGenerateBulkDialogProps) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [steps, setSteps] = useState<any[]>([]);
  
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
      }
    };
    loadData();
  }, []);
  const { siswaWorkflows, isLoading } = useWorkflowDokumen();
  const [templateId, setTemplateId] = useState<string>('');
  const [stepId, setStepId] = useState<string>('');
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const qc = useQueryClient();

  const allSiswa = useMemo(() => siswaWorkflows || [], [siswaWorkflows]);
  const selectedIds = useMemo(() => Object.keys(selected).filter((k) => selected[k]), [selected]);

  const handleSubmit = async () => {
    if (!templateId || !stepId || selectedIds.length === 0) {
      toast.error('Pilih Template, Step, dan minimal satu siswa.');
      return;
    }
    try {
      setSubmitting(true);
      const results = await documentEngineService.bulkGenerate({ templateId, stepId, siswaIds: selectedIds });
      const ok = results.filter((r) => r.success).length;
      const fail = results.length - ok;
      toast.success(`Selesai: ${ok} berhasil, ${fail} gagal.`);
      qc.invalidateQueries({ queryKey: ['workflow-dokumen'] });
      onOpenChange(false);
      setSelected({});
    } catch (e) {
      console.error(e);
      toast.error('Gagal generate bulk dokumen');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Generate Bulk Dokumen</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground">Template</label>
              <Select value={templateId} onValueChange={setTemplateId}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Pilih template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((t: any) => (
                    <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Workflow Step</label>
              <Select value={stepId} onValueChange={setStepId}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Pilih step" />
                </SelectTrigger>
                <SelectContent>
                  {steps.map((s: any) => (
                    <SelectItem key={s.id} value={s.id}>{s.order_index}. {s.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="border rounded-md p-3">
            <div className="mb-2 text-sm font-medium">Pilih Siswa Magang</div>
            <div className="max-h-64 overflow-auto space-y-2">
              {isLoading && <div className="text-muted-foreground">Memuat data siswa...</div>}
              {!isLoading && allSiswa.map((s: any) => (
                <label key={s.id} className="flex items-center gap-3 text-sm">
                  <Checkbox
                    checked={!!selected[s.id]}
                    onCheckedChange={(v) => setSelected((prev) => ({ ...prev, [s.id]: Boolean(v) }))}
                  />
                  <span className="flex-1">{s.nama} — {s.perusahaan} — {s.program}</span>
                  <span className="text-muted-foreground">{s.progress}%</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Batal</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Memproses...' : 'Generate'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
