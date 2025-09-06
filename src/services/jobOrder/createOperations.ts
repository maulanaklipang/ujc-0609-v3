
import { supabase } from '@/integrations/supabase/client';
import { JobOrder, JobOrderInsert } from '@/types/jobOrder';
import { connectionUtils } from './connectionUtils';
import { dataMappers } from './dataMappers';

export const createOperations = {
  async createJobOrder(data: JobOrderInsert): Promise<JobOrder> {
    try {
      console.log('Creating job order with data:', data);

      // Validate required fields
      if (!data.nama_job_order?.trim()) {
        throw new Error('Nama job order harus diisi');
      }

      // Test connection first
      const connectionOk = await connectionUtils.testConnection();
      if (!connectionOk) {
        throw new Error('Tidak dapat terhubung ke database. Periksa koneksi Supabase Anda.');
      }

      // Prepare data for insertion
      const insertData = {
        nama_job_order: data.nama_job_order.trim(),
        kumiai_id: data.kumiai_id || null,
        jenis_kerja_id: data.jenis_kerja_id || null,
        catatan: data.catatan?.trim() || null,
        status: data.status || 'Aktif'
      };

      const { data: result, error } = await (supabase as any)
        .from('job_orders')
        .insert(insertData)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating job order:', error);
        
        if (error.message.includes('does not exist')) {
          throw new Error('Tabel job_orders belum tersedia. Silakan jalankan migrasi database.');
        }
        
        throw new Error(`Gagal membuat job order: ${error.message}`);
      }

      if (!result) {
        throw new Error('Tidak ada data yang dikembalikan setelah membuat job order');
      }

      console.log('Job order created successfully:', result);
      return dataMappers.mapJobOrderData(result);
    } catch (err) {
      console.error('Error in createJobOrder:', err);
      throw err instanceof Error ? err : new Error('Terjadi kesalahan tidak dikenal saat membuat job order');
    }
  }
};
