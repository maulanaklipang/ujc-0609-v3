import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { useQueryClient } from '@tanstack/react-query';

interface TemplateHtmlDesignerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: any | null;
}

// Suggested variable paths based on get_siswa_magang_document_data()
const VARIABLE_SUGGESTIONS = [
  'siswa.nama',
  'siswa.nik',
  'siswa.email',
  'siswa.telepon',
  'siswa.alamat',
  'siswa.tanggal_lahir',
  'siswa.tempat_lahir',
  'perusahaan.nama',
  'program.nama',
  'kumiai.nama',
  'posisi_kerja.posisi',
  'status_magang',
  'lokasi',
];

export function TemplateHtmlDesignerDialog({ open, onOpenChange, template }: TemplateHtmlDesignerDialogProps) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [pages, setPages] = useState<any[]>([]);

  const [html, setHtml] = useState<string>('');
  const [variables, setVariables] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);

  const templateId = template?.id as string | undefined;

  useEffect(() => {
    if (!open || !templateId) return;
    let active = true;
    // Load latest template and pages (reference images)
    Promise.all([
      documentTemplatesService.getTemplateById(templateId),
      documentTemplatesService.listTemplatePages(templateId),
    ])
      .then(([t, p]) => {
        if (!active) return;
        setHtml(String(t?.template_content || ''));
        setVariables((t?.variables as any) || {});
        setPages(p || []);
      })
      .catch((e) => console.error('Gagal memuat template:', e));
    return () => { active = false; };
  }, [open, templateId]);

  const onCommand = (cmd: string, value?: string) => {
    // Use document.execCommand for basic formatting
    try {
      document.execCommand(cmd, false, value);
      // Sync back to state
      if (editorRef.current) setHtml(editorRef.current.innerHTML);
    } catch {}
  };

  const insertVariable = (path: string) => {
    const token = `{{ ${path} }}`;
    try {
      document.execCommand('insertText', false, token);
    } catch {
      // Fallback: append
      setHtml((prev) => prev + token);
    }
    if (editorRef.current) setHtml(editorRef.current.innerHTML);
  };

  const handleSave = async () => {
    if (!templateId) return;
    try {
      setSaving(true);
      await documentTemplatesService.updateTemplate(templateId, {
        template_content: html,
        template_type: 'html',
        variables,
      });
      await qc.invalidateQueries({ queryKey: ['document-templates'] });
      toast({ title: 'Berhasil', description: 'Template HTML disimpan.' });
      onOpenChange(false);
    } catch (e: any) {
      console.error(e);
      toast({ title: 'Gagal menyimpan', description: e?.message || 'Terjadi kesalahan', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const updateVariable = (key: string, value: string) => {
    setVariables((v) => ({ ...v, [key]: value }));
  };

  const removeVariable = (key: string) => {
    setVariables((v) => {
      const n = { ...v } as any; delete n[key]; return n;
    });
  };

  const variableEntries = useMemo(() => Object.entries(variables || {}), [variables]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle>Desain Template HTML — {template?.title}</DialogTitle>
          <DialogDescription>
            Gunakan gambar yang pernah diunggah sebagai acuan, dan susun HTML yang dapat diisi variabel menggunakan format <code>{"{{ path }}"}</code>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Editor area */}
          <div className="lg:col-span-2">
            <div className="rounded-md border">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-2 border-b p-2">
                <Button size="sm" variant="outline" onClick={() => onCommand('bold')}>B</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('italic')}>I</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('underline')}>U</Button>
                <Separator orientation="vertical" className="mx-1 h-5" />
                <Button size="sm" variant="outline" onClick={() => onCommand('formatBlock', 'H1')}>H1</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('formatBlock', 'H2')}>H2</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('insertUnorderedList')}>• List</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('insertOrderedList')}>1. List</Button>
                <Separator orientation="vertical" className="mx-1 h-5" />
                <Button size="sm" variant="outline" onClick={() => onCommand('justifyLeft')}>Left</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('justifyCenter')}>Center</Button>
                <Button size="sm" variant="outline" onClick={() => onCommand('justifyRight')}>Right</Button>
              </div>
              {/* Contenteditable editor */}
              <div
                ref={editorRef}
                className="prose max-w-none min-h-[420px] p-4 focus:outline-none"
                contentEditable
                suppressContentEditableWarning
                onInput={(e) => setHtml((e.target as HTMLDivElement).innerHTML)}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>

            <div className="mt-3 flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
              <Button onClick={handleSave} disabled={saving}>Simpan</Button>
            </div>
          </div>

          {/* Sidebar: Variables + Reference images */}
          <div className="space-y-4">
            <div className="rounded-md border p-3">
              <div className="mb-2 font-medium">Variabel Tersedia</div>
              <div className="grid grid-cols-2 gap-2">
                {VARIABLE_SUGGESTIONS.map((v) => (
                  <Button key={v} size="sm" variant="secondary" onClick={() => insertVariable(v)}>
                    {'{{ ' + v + ' }}'}
                  </Button>
                ))}
              </div>
            </div>

            <div className="rounded-md border p-3">
              <div className="mb-2 font-medium">Konfigurasi Variabel</div>
              <ScrollArea className="h-48 rounded-md border">
                <div className="p-3 space-y-3">
                  {variableEntries.length === 0 && (
                    <div className="text-sm text-muted-foreground">Belum ada variabel tersimpan.</div>
                  )}
                  {variableEntries.map(([k, val]) => (
                    <div key={k} className="grid grid-cols-5 items-center gap-2">
                      <div className="col-span-2 text-sm font-medium truncate">{k}</div>
                      <Input
                        className="col-span-3"
                        value={String(val ?? '')}
                        onChange={(e) => updateVariable(k, e.target.value)}
                        placeholder="Nilai default (opsional)"
                      />
                      <div className="col-span-5 flex justify-end">
                        <Button size="sm" variant="destructive" onClick={() => removeVariable(k)}>Hapus</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
              <div className="mt-2 flex items-center gap-2">
                <Input placeholder="nama.variabel" onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const name = (e.target as HTMLInputElement).value.trim();
                    if (name) {
                      updateVariable(name, variables?.[name] ?? '');
                      (e.target as HTMLInputElement).value = '';
                    }
                  }
                }} />
                <Button
                  onClick={() => {
                    const input = (document.activeElement as HTMLInputElement);
                    const name = input?.value?.trim();
                    if (name) {
                      updateVariable(name, variables?.[name] ?? '');
                      input.value = '';
                    }
                  }}
                  variant="secondary"
                >Tambah</Button>
              </div>
            </div>

            <div className="rounded-md border p-3">
              <div className="mb-2 font-medium">Gambar Referensi (Upload Halaman)</div>
              <ScrollArea className="h-64 rounded-md border">
                <div className="grid grid-cols-2 gap-2 p-3">
                  {pages.length === 0 && (
                    <div className="col-span-2 text-sm text-muted-foreground">Belum ada gambar referensi. Tambahkan dari "Kelola Halaman".</div>
                  )}
                  {pages.map((p) => (
                    <div key={p.id} className="space-y-1">
                      <img src={p.image_url} alt={`Halaman ${p.page_number}`} className="w-full rounded border" loading="lazy" />
                      <div className="text-xs text-muted-foreground">Halaman {p.page_number}</div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
