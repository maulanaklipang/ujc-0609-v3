
import { supabase } from '@/integrations/supabase/client';
import { connectionUtils } from './connectionUtils';

export const deleteOperations = {
  async deleteJobOrder(id: string): Promise<void> {
    try {
      console.log('Deleting job order:', id);

      if (!id?.trim()) {
        throw new Error('ID job order tidak valid');
      }

      // Test connection first
      const connectionOk = await connectionUtils.testConnection();
      if (!connectionOk) {
        throw new Error('Tidak dapat terhubung ke database. Periksa koneksi Supabase Anda.');
      }

      const { error } = await (supabase as any)
        .from('job_orders')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting job order:', error);
        
        if (error.message.includes('does not exist')) {
          throw new Error('Tabel job_orders belum tersedia. Silakan jalankan migrasi database.');
        }
        
        throw new Error(`Gagal menghapus job order: ${error.message}`);
      }

      console.log('Job order deleted successfully:', id);
    } catch (err) {
      console.error('Error in deleteJobOrder:', err);
      throw err instanceof Error ? err : new Error('Terjadi kesalahan tidak dikenal saat menghapus job order');
    }
  }
};
