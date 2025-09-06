import { supabase } from '@/integrations/supabase/client';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
export type BulkGenerateParams = {
  templateId: string;
  stepId: string;
  siswaIds: string[];
};

export const documentEngineService = {
  async bulkGenerate({ templateId, stepId, siswaIds }: BulkGenerateParams) {
    const results: { siswaId: string; success: boolean; fileUrl?: string; error?: any }[] = [];

    // Fetch template core to decide generation path
    const { data: template, error: templateErr } = await (supabase as any)
      .from('document_templates')
      .select('*')
      .eq('id', templateId)
      .maybeSingle();
    if (templateErr) throw templateErr;

    // Helper: get value by path
    const getByPath = (obj: any, path?: string | null) => {
      if (!path) return '';
      return path.split('.').reduce((acc: any, k: string) => (acc ? acc[k] : undefined), obj) ?? '';
    };

    // HTML template path (rich text)
    if (template?.template_type === 'html' && template?.template_content) {
      // Prepare an offscreen container used for html2canvas rendering
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-10000px';
      container.style.top = '0';
      container.style.width = '794px'; // ~A4 px width
      container.style.background = '#ffffff';
      container.style.padding = '24px';
      document.body.appendChild(container);

      const replaceVariables = (html: string, data: any) =>
        html.replace(/{{\s*([^}]+)\s*}}/g, (_m, p1) => String(getByPath(data, String(p1).trim()) ?? ''));

      for (const siswaId of siswaIds) {
        try {
          const { data: siswaData, error: siswaErr } = await (supabase as any)
            .rpc('get_siswa_magang_document_data', { _siswa_magang_id: siswaId });
          if (siswaErr) throw siswaErr;

          // Inject HTML with variables
          container.innerHTML = replaceVariables(String(template.template_content || ''), siswaData || {});

          // Render to canvas
          const canvas = await html2canvas(container, { scale: 2, backgroundColor: '#ffffff' });

          // Create single-page A4 PDF
          const doc = new jsPDF({ unit: 'pt', format: 'a4' });
          const pageWidthPt = 595.28;
          const pageHeightPt = 841.89;
          const imgData = canvas.toDataURL('image/png');
          doc.addImage(imgData, 'PNG', 0, 0, pageWidthPt, pageHeightPt);

          const blob = doc.output('blob');
          const filePath = `workflow-documents/${siswaId}/${templateId}/${Date.now()}.pdf`;
          const { error: uploadError } = await supabase.storage
            .from('siswa-attachments')
            .upload(filePath, blob, { contentType: 'application/pdf', upsert: false });
          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('siswa-attachments')
            .getPublicUrl(filePath);

          const { error: rpcError } = await (supabase as any)
            .rpc('create_document_instance_and_link_workflow', {
              _siswa_magang_id: siswaId,
              _step_id: stepId,
              _template_id: templateId,
              _status: 'in_review',
              _file_url: publicUrl,
              _generated_content: null
            });
          if (rpcError) throw rpcError;

          results.push({ siswaId, success: true, fileUrl: publicUrl });
        } catch (error) {
          console.error('Bulk generate (HTML) failed for siswa:', siswaId, error);
          results.push({ siswaId, success: false, error });
        }
      }

      // Cleanup
      document.body.removeChild(container);
      return results;
    }

    // Image+field based path (existing)
    // Preload template assets (pages + fields)
    const [pages, fields] = await Promise.all([
      (supabase as any)
        .from('document_template_pages')
        .select('*')
        .eq('template_id', templateId)
        .order('page_number', { ascending: true })
        .then((r: any) => {
          if (r.error) throw r.error; return r.data || [];
        }),
      (supabase as any)
        .from('document_template_fields')
        .select('*')
        .eq('template_id', templateId)
        .order('page_number', { ascending: true })
        .then((r: any) => {
          if (r.error) throw r.error; return r.data || [];
        }),
    ]);

    // Helper: load image URL to dataURL
    const toDataUrl = async (url: string) => {
      const res = await fetch(url);
      const blob = await res.blob();
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(String(reader.result));
        reader.readAsDataURL(blob);
      });
    };

    // Preload backgrounds as data URLs
    const bgMap: Record<number, string> = {};
    for (const p of pages) {
      if (p?.image_url) {
        try { bgMap[p.page_number] = await toDataUrl(p.image_url); } catch {}
      }
    }

    for (const siswaId of siswaIds) {
      try {
        // Fetch siswa data via RPC
        const { data: siswaData, error: siswaErr } = await (supabase as any)
          .rpc('get_siswa_magang_document_data', { _siswa_magang_id: siswaId });
        if (siswaErr) throw siswaErr;

        // Start a PDF doc (A4 default); we'll add pages with backgrounds
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        let firstPage = true;

        for (const p of pages) {
          const widthPx = Number(p.width_px) || 794; // approx A4 px
          const heightPx = Number(p.height_px) || 1123;
          const pageWidthPt = 595.28; // A4 width pt
          const pageHeightPt = 841.89; // A4 height pt
          const scaleX = pageWidthPt / widthPx;
          const scaleY = pageHeightPt / heightPx;

          if (!firstPage) doc.addPage('a4', 'portrait');
          firstPage = false;

          // Background
          const bg = bgMap[p.page_number];
          if (bg) {
            try { doc.addImage(bg, 'JPEG', 0, 0, pageWidthPt, pageHeightPt); } catch {}
          }

          // Fields on this page
          const pageFields = fields.filter((f: any) => Number(f.page_number) === Number(p.page_number));
          for (const f of pageFields) {
            const fontSize = Number(f.font_size) || 10;
            doc.setFont('helvetica', (f.font_style as any) || 'normal');
            doc.setFontSize(fontSize * scaleX);
            const x = Number(f.x) * scaleX;
            const y = Number(f.y) * scaleY;
            const text = String((getByPath(siswaData, f.data_path) ?? (f.label || f.field_key)) || '');
            let align: any = (f.align || 'left');
            doc.text(text, x, y, { align });
          }
        }

        const blob = doc.output('blob');

        const filePath = `workflow-documents/${siswaId}/${templateId}/${Date.now()}.pdf`;
        const { error: uploadError } = await supabase.storage
          .from('siswa-attachments')
          .upload(filePath, blob, { contentType: 'application/pdf', upsert: false });
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('siswa-attachments')
          .getPublicUrl(filePath);

        const { error: rpcError } = await (supabase as any)
          .rpc('create_document_instance_and_link_workflow', {
            _siswa_magang_id: siswaId,
            _step_id: stepId,
            _template_id: templateId,
            _status: 'in_review',
            _file_url: publicUrl,
            _generated_content: null
          });
        if (rpcError) throw rpcError;

        results.push({ siswaId, success: true, fileUrl: publicUrl });
      } catch (error) {
        console.error('Bulk generate failed for siswa:', siswaId, error);
        results.push({ siswaId, success: false, error });
      }
    }

    return results;
  }
};
