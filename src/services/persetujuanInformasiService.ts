import { supabase } from '@/integrations/supabase/client';
import { PersetujuanInformasiPribadi, PersetujuanInformasiFormData } from '@/types/persetujuanInformasi';

export class PersetujuanInformasiService {
  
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
  
  static async getBySiswaMagangId(siswaMagangId: string): Promise<PersetujuanInformasiFormData | null> {
    try {
      const { data, error } = await supabase
        .from('persetujuan_informasi_pribadi')
        .select('*')
        .eq('siswa_magang_id', siswaMagangId)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) return null;

      return {
        persetujuan_informasi_pribadi: data
      };
    } catch (error) {
      console.error('Error fetching Persetujuan Informasi data:', error);
      throw error;
    }
  }

  static async save(siswaMagangId: string, formData: PersetujuanInformasiFormData): Promise<PersetujuanInformasiPribadi> {
    try {
      const data = {
        ...this.sanitizePayload(formData.persetujuan_informasi_pribadi as any),
        siswa_magang_id: siswaMagangId
      };

      const { data: savedData, error } = await supabase
        .from('persetujuan_informasi_pribadi')
        .upsert(data)
        .select()
        .single();

      if (error) throw error;
      return savedData;
    } catch (error) {
      console.error('Error saving Persetujuan Informasi:', error);
      throw error;
    }
  }

  static async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('persetujuan_informasi_pribadi')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}