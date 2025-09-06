import React, { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { toast } from 'sonner';

interface TemplateFieldDesignerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: any | null;
}

type FieldPayload = {
  page_number: number;
  field_key: string;
  label?: string;
  x: number;
  y: number;
  width?: number | null;
  height?: number | null;
  font_size?: number | null;
  align?: 'left' | 'center' | 'right';
  data_path?: string | null;
};

const SUGGESTED_PATHS = [
  'siswa.nama',
  'siswa.nik',
  'siswa.tempat_lahir',
  'siswa.tanggal_lahir',
  'perusahaan.nama',
  'program.nama',
  'kumiai.nama',
  'posisi_kerja.posisi',
  'lokasi',
  'status_magang',
];

export function TemplateFieldDesignerDialog({ open, onOpenChange, template }: TemplateFieldDesignerDialogProps) {
  const [pages, setPages] = useState<any[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<FieldPayload>({
    page_number: 1,
    field_key: '',
    label: '',
    x: 0,
    y: 0,
    width: null,
    height: null,
    font_size: 12,
    align: 'left',
    data_path: '',
  });

  const templateId = template?.id as string | undefined;

  const load = async () => {
    if (!templateId) return;
    setLoading(true);
    try {
      const [p, f] = await Promise.all([
        documentTemplatesService.listTemplatePages(templateId),
        documentTemplatesService.listTemplateFields(templateId),
      ]);
      const pSorted = (p || []).sort((a: any, b: any) => (a.page_number || 0) - (b.page_number || 0));
      setPages(pSorted);
      setFields(f || []);
      setForm((prev) => ({ ...prev, page_number: pSorted[0]?.page_number || 1 }));
    } catch (e) {
      console.error(e);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && templateId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, templateId]);

  const handleAdd = async () => {
    if (!templateId || !form.field_key) return;
    try {
      setLoading(true);
      await documentTemplatesService.addTemplateField(templateId, form);
      await load();
      toast.success('Field ditambahkan');
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || 'Gagal menambah field');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setLoading(true);
      await documentTemplatesService.deleteTemplateField(id);
      await load();
      toast.success('Field dihapus');
    } catch (e) {
      console.error(e);
      toast.error('Gagal menghapus field');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Desain Field — {template?.title}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Form */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Halaman</Label>
                <Select
                  value={String(form.page_number)}
                  onValueChange={(v) => setForm((s) => ({ ...s, page_number: Number(v) }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Pilih halaman" />
                  </SelectTrigger>
                  <SelectContent>
                    {pages.map((p) => (
                      <SelectItem key={p.id} value={String(p.page_number)}>
                        Halaman {p.page_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Field Key</Label>
                <Input value={form.field_key} onChange={(e) => setForm((s) => ({ ...s, field_key: e.target.value }))} />
              </div>
              <div>
                <Label>Label</Label>
                <Input value={form.label || ''} onChange={(e) => setForm((s) => ({ ...s, label: e.target.value }))} />
              </div>
              <div>
                <Label>Data Path</Label>
                <Select
                  value={form.data_path || ''}
                  onValueChange={(v) => setForm((s) => ({ ...s, data_path: v }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Pilih data" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUGGESTED_PATHS.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>X</Label>
                <Input type="number" value={form.x} onChange={(e) => setForm((s) => ({ ...s, x: Number(e.target.value) }))} />
              </div>
              <div>
                <Label>Y</Label>
                <Input type="number" value={form.y} onChange={(e) => setForm((s) => ({ ...s, y: Number(e.target.value) }))} />
              </div>
              <div>
                <Label>Width</Label>
                <Input type="number" value={form.width ?? ''} onChange={(e) => setForm((s) => ({ ...s, width: e.target.value === '' ? null : Number(e.target.value) }))} />
              </div>
              <div>
                <Label>Height</Label>
                <Input type="number" value={form.height ?? ''} onChange={(e) => setForm((s) => ({ ...s, height: e.target.value === '' ? null : Number(e.target.value) }))} />
              </div>
              <div>
                <Label>Font Size</Label>
                <Input type="number" value={form.font_size ?? 12} onChange={(e) => setForm((s) => ({ ...s, font_size: Number(e.target.value) }))} />
              </div>
              <div>
                <Label>Align</Label>
                <Select
                  value={form.align || 'left'}
                  onValueChange={(v) => setForm((s) => ({ ...s, align: v as any }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Pilih align" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="center">Center</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleAdd} disabled={loading || !form.field_key}>Tambah Field</Button>
            </div>
          </div>

          {/* Right: Preview simple list */}
          <div>
            <ScrollArea className="h-[60vh] w-full rounded-md border p-3">
              {pages.map((p) => (
                <div key={p.id} className="mb-6">
                  <div className="mb-2 text-sm font-medium">Halaman {p.page_number}</div>
                  <div className="relative border rounded">
                    <img src={p.image_url} alt={`Halaman ${p.page_number}`} className="max-w-full h-auto" />
                    {/* Render markers for fields on this page */}
                    {fields
                      .filter((f: any) => Number(f.page_number) === Number(p.page_number))
                      .map((f: any) => (
                        <div
                          key={f.id}
                          className="absolute border border-primary/50 bg-primary/10 text-xs px-1 rounded"
                          style={{ left: f.x, top: f.y, width: f.width || undefined, height: f.height || undefined }}
                          title={`${f.field_key} @(${f.x},${f.y})`}
                        >
                          {f.label || f.field_key}
                          <Button size="sm" variant="destructive" className="ml-2" onClick={() => handleDelete(f.id)}>
                            Hapus
                          </Button>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
