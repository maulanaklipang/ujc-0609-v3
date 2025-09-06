import React, { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { documentTemplatesService } from '@/services/documentTemplatesService';
import { toast } from 'sonner';

interface TemplatePageManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: any | null;
}

export function TemplatePageManagerDialog({ open, onOpenChange, template }: TemplatePageManagerDialogProps) {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const templateId = template?.id as string | undefined;

  const load = async () => {
    if (!templateId) return;
    setLoading(true);
    try {
      const data = await documentTemplatesService.listTemplatePages(templateId);
      setPages((data || []).sort((a: any, b: any) => (a.page_number || 0) - (b.page_number || 0)));
    } catch (e) {
      console.error(e);
      toast.error('Gagal memuat halaman');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && templateId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, templateId]);

  const handleAdd = async () => {
    if (!templateId || !file) return;
    try {
      setLoading(true);
      await documentTemplatesService.addTemplatePage(templateId, file);
      setFile(null);
      await load();
      toast.success('Halaman ditambahkan');
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || 'Gagal menambah halaman');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (page: any) => {
    try {
      setLoading(true);
      await documentTemplatesService.deleteTemplatePage(page.id, page.image_url);
      await load();
      toast.success('Halaman dihapus');
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || 'Gagal menghapus');
    } finally {
      setLoading(false);
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= pages.length) return;
    const a = pages[index];
    const b = pages[newIndex];
    try {
      setLoading(true);
      await Promise.all([
        documentTemplatesService.updateTemplatePage(a.id, { page_number: b.page_number }),
        documentTemplatesService.updateTemplatePage(b.id, { page_number: a.page_number }),
      ]);
      await load();
    } catch (e) {
      console.error(e);
      toast.error('Gagal mengubah urutan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Kelola Halaman — {template?.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            <Button onClick={handleAdd} disabled={!file || loading}>Tambah Halaman</Button>
          </div>

          <ScrollArea className="h-80 w-full rounded-md border">
            {loading ? (
              <div className="p-4 text-sm text-muted-foreground">Memuat...</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>#</TableHead>
                    <TableHead>Preview</TableHead>
                    <TableHead>Dimensi</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.map((p: any, idx: number) => (
                    <TableRow key={p.id}>
                      <TableCell>{p.page_number}</TableCell>
                      <TableCell>
                        <img src={p.image_url} alt={`Halaman ${p.page_number}`} className="h-24 w-auto rounded border" loading="lazy" />
                      </TableCell>
                      <TableCell>
                        {p.width_px || '-'} × {p.height_px || '-'} px
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button size="sm" variant="outline" onClick={() => move(idx, -1)} disabled={idx === 0 || loading}>Naik</Button>
                        <Button size="sm" variant="outline" onClick={() => move(idx, 1)} disabled={idx === pages.length - 1 || loading}>Turun</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(p)} disabled={loading}>Hapus</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
