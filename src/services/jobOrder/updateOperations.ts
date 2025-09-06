
import { supabase } from '@/integrations/supabase/client';
import { JobOrder, JobOrderUpdate } from '@/types/jobOrder';
import { connectionUtils } from './connectionUtils';
import { dataMappers } from './dataMappers';

export const updateOperations = {
  async updateJobOrder(id: string, data: JobOrderUpdate): Promise<JobOrder> {
    try {
      console.log('Updating job order:', id, 'with data:', data);

      if (!id?.trim()) {
        throw new Error('ID job order tidak valid');
      }

      // Test connection first
      const connectionOk = await connectionUtils.testConnection();
      if (!connectionOk) {
        throw new Error('Tidak dapat terhubung ke database. Periksa koneksi Supabase Anda.');
      }

      // Prepare data for update (only include defined fields)
      const updateData: Record<string, any> = {};
      
      if (data.nama_job_order !== undefined) {
        if (!data.nama_job_order?.trim()) {
          throw new Error('Nama job order harus diisi');
        }
        updateData.nama_job_order = data.nama_job_order.trim();
      }
      
      if (data.kumiai_id !== undefined) {
        updateData.kumiai_id = data.kumiai_id || null;
      }
      
      if (data.jenis_kerja_id !== undefined) {
        updateData.jenis_kerja_id = data.jenis_kerja_id || null;
      }
      
      if (data.catatan !== undefined) {
        updateData.catatan = data.catatan?.trim() || null;
      }
      
      if (data.status !== undefined) {
        updateData.status = data.status || 'Aktif';
      }

      const { data: result, error } = await (supabase as any)
        .from('job_orders')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error('Error updating job order:', error);
        
        if (error.message.includes('does not exist')) {
          throw new Error('Tabel job_orders belum tersedia. Silakan jalankan migrasi database.');
        }
        
        throw new Error(`Gagal memperbarui job order: ${error.message}`);
      }

      if (!result) {
        throw new Error('Tidak ada data yang dikembalikan setelah memperbarui job order');
      }

      console.log('Job order updated successfully:', result);
      return dataMappers.mapJobOrderData(result);
    } catch (err) {
      console.error('Error in updateJobOrder:', err);
      throw err instanceof Error ? err : new Error('Terjadi kesalahan tidak dikenal saat memperbarui job order');
    }
  }
};
