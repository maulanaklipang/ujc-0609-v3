import { supabase } from '@/integrations/supabase/client';
import { SuratPernyataanPemagang, SuratPernyataanFormData } from '@/types/suratPernyataan';

export class SuratPernyataanService {
  
  private static sanitizePayload<T extends Record<string, any>>(obj: T | null | undefined): any {
    if (!obj) return obj as any;
    const copy: Record<string, any> = { ...obj };
    delete copy.created_at;
    delete copy.updated_at;
    Object.keys(copy).forEach((key) => {
      const val = copy[key];
      if (val === '') {
        copy[key] = null;
      }
    });
    return copy as T;
  }
  
  static async getBySiswaMagangId(siswaMagangId: string): Promise<SuratPernyataanFormData | null> {
    try {
      const { data, error } = await supabase
        .from('surat_pernyataan_pemagang')
        .select('*')
        .eq('siswa_magang_id', siswaMagangId)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) return null;

      return {
        surat_pernyataan_pemagang: data
      };
    } catch (error) {
      console.error('Error fetching Surat Pernyataan data:', error);
      throw error;
    }
  }

  static async save(siswaMagangId: string, formData: SuratPernyataanFormData): Promise<SuratPernyataanPemagang> {
    try {
      const data = {
        ...this.sanitizePayload(formData.surat_pernyataan_pemagang as any),
        siswa_magang_id: siswaMagangId
      };

      const { data: savedData, error } = await supabase
        .from('surat_pernyataan_pemagang')
        .upsert(data)
        .select()
        .single();

      if (error) throw error;
      return savedData;
    } catch (error) {
      console.error('Error saving Surat Pernyataan:', error);
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('surat_pernyataan_pemagang')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}
