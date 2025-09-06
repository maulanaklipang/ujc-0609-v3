import { supabase } from '@/integrations/supabase/client';

export interface DataQualityMetrics {
  total_records: number;
  records_with_siswa: number;
  records_with_kumiai: number;
  records_with_perusahaan: number;
  records_with_province: number;
  records_with_regency: number;
  data_quality_score: number;
}

export const dataQualityService = {
  async getDataQualityMetrics(): Promise<DataQualityMetrics | null> {
    try {
      const { data, error } = await supabase
        .from('siswa_magang_data_quality')
        .select('*')
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching data quality metrics:', error);
        throw new Error(`Failed to fetch data quality metrics: ${error.message}`);
      }
      
      return data as DataQualityMetrics;
    } catch (error) {
      console.error('Data quality service error:', error);
      return null;
    }
  },

  async identifyIncompleteRecords() {
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          id,
          siswa_id,
          demografi_province_id,
          lokasi,
          siswa!siswa_magang_siswa_id_fkey (nama),
          provinsi:demografi_provinces!siswa_magang_demografi_province_id_fkey (nama)
        `)
        .or('siswa_id.is.null,demografi_province_id.is.null,lokasi.is.null');
      
      if (error) {
        console.error('Error identifying incomplete records:', error);
        throw new Error(`Failed to identify incomplete records: ${error.message}`);
      }
      
      return data || [];
    } catch (error) {
      console.error('Error in identifyIncompleteRecords:', error);
      return [];
    }
  }
};