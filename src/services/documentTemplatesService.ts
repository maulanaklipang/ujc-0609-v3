import { supabase } from '@/integrations/supabase/client';

export const documentTemplatesService = {
  async listTemplates() {
    const { data, error } = await supabase
      .from('document_templates')
      .select('*')
      .order('order_index', { ascending: true });
    if (error) throw error;
    return data || [];
  },
  async listWorkflowSteps() {
    const { data, error } = await supabase
      .from('workflow_steps')
      .select('id, title, order_index, template_id, is_active')
      .order('order_index', { ascending: true });
    if (error) throw error;
    return data || [];
  },
  async listTemplatePages(templateId: string) {
    const { data, error } = await (supabase as any)
      .from('document_template_pages')
      .select('*')
      .eq('template_id', templateId)
      .order('page_number', { ascending: true });
    if (error) throw error;
    return data || [];
  },
  async listTemplateFields(templateId: string) {
    const { data, error } = await (supabase as any)
      .from('document_template_fields')
      .select('*')
      .eq('template_id', templateId)
      .order('page_number', { ascending: true });
    if (error) throw error;
    return data || [];
  },
  // Add page to template: upload to storage then insert row
  async addTemplatePage(templateId: string, file: File) {
    // Read image dimensions
    const imgDims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
        URL.revokeObjectURL(url);
      };
      img.onerror = reject;
      img.src = url;
    });

    // Determine next page number
    const { data: last, error: lastErr } = await (supabase as any)
      .from('document_template_pages')
      .select('page_number')
      .eq('template_id', templateId)
      .order('page_number', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lastErr) throw lastErr;
    const nextPage = (last?.page_number || 0) + 1;

    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const path = `${templateId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from('document-templates')
      .upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type });
    if (upErr) throw upErr;

    const { data: { publicUrl } } = supabase.storage
      .from('document-templates')
      .getPublicUrl(path);

    const { data, error } = await (supabase as any)
      .from('document_template_pages')
      .insert({
        template_id: templateId,
        page_number: nextPage,
        image_url: publicUrl,
        width_px: imgDims.width,
        height_px: imgDims.height,
      })
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  async updateTemplatePage(id: string, patch: Partial<any>) {
    const { data, error } = await (supabase as any)
      .from('document_template_pages')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  async deleteTemplatePage(id: string, imageUrl?: string) {
    // Try delete storage file if provided
    if (imageUrl) {
      try {
        const idx = imageUrl.indexOf('/document-templates/');
        const path = idx >= 0 ? imageUrl.substring(idx + '/document-templates/'.length) : '';
        if (path) {
          await supabase.storage.from('document-templates').remove([path]);
        }
      } catch (e) {
        console.warn('Gagal hapus file storage:', e);
      }
    }
    const { error } = await (supabase as any)
      .from('document_template_pages')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },
  async addTemplateField(templateId: string, payload: any) {
    const { data, error } = await (supabase as any)
      .from('document_template_fields')
      .insert({ ...payload, template_id: templateId })
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  async updateTemplateField(id: string, patch: any) {
    const { data, error } = await (supabase as any)
      .from('document_template_fields')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  async deleteTemplateField(id: string) {
    const { error } = await (supabase as any)
      .from('document_template_fields')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  },
  // Fetch single template by id
  async getTemplateById(id: string) {
    const { data, error } = await supabase
      .from('document_templates')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  // Update template core fields (content, variables, status, etc.)
  async updateTemplate(id: string, patch: Partial<any>) {
    const { data, error } = await (supabase as any)
      .from('document_templates')
      .update(patch)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return data;
  },
  
  // Helper function to map siswa data to form fields
  mapSiswaDataToFields(siswaData: any, fields: any[]) {
    const mappedData: Record<string, any> = {};
    
    // Common mappings based on field data_path
    const getNestedValue = (obj: any, path: string) => {
      return path.split('.').reduce((acc, key) => acc?.[key], obj);
    };

    fields.forEach(field => {
      const { field_key, data_path } = field;
      
      if (data_path && siswaData) {
        const value = getNestedValue(siswaData, data_path);
        mappedData[field_key] = value || '';
      } else {
        // Default field mappings for common form fields
        switch (field_key) {
          case 'nama_romawi':
            mappedData[field_key] = siswaData?.siswa?.nama?.toUpperCase() || '';
            break;
          case 'nama_kanji':
            mappedData[field_key] = siswaData?.siswa?.nama || '';
            break;
          case 'jenis_kelamin':
            // Convert Indonesian gender to Japanese
            const gender = siswaData?.siswa?.jenis_kelamin;
            mappedData[field_key] = gender === 'Laki-laki' ? '男' : gender === 'Perempuan' ? '女' : '';
            break;
          case 'tanggal_lahir':
            mappedData[field_key] = siswaData?.siswa?.tanggal_lahir || '';
            break;
          case 'kewarganegaraan':
            mappedData[field_key] = 'インドネシア';
            break;
          case 'bahasa_ibu':
            mappedData[field_key] = 'Bahasa Indonesia';
            break;
          case 'alamat_sekarang':
            mappedData[field_key] = siswaData?.siswa?.alamat || '';
            break;
          case 'tahun':
            mappedData[field_key] = new Date().getFullYear();
            break;
          case 'bulan':
            mappedData[field_key] = new Date().getMonth() + 1;
            break;
          case 'hari':
            mappedData[field_key] = new Date().getDate();
            break;
          default:
            mappedData[field_key] = '';
        }
      }
    });

    return mappedData;
  },
};
