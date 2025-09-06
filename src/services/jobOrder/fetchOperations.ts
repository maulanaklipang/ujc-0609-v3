
import { supabase } from '@/integrations/supabase/client';
import { JobOrder } from '@/types/jobOrder';

export const fetchOperations = {
  async fetchJobOrders(): Promise<JobOrder[]> {
    try {
      console.log('fetchJobOrders - Starting fetch...');
      
      const { data: jobOrdersData, error: jobOrdersError } = await supabase
        .from('job_orders')
        .select(`
          *,
          kumiai:kumiai_id (
            id,
            nama,
            kode
          ),
          jenis_kerja:jenis_kerja_id (
            id,
            nama,
            kode
          )
        `)
        .order('created_at', { ascending: false });

      if (jobOrdersError) {
        console.error('fetchJobOrders - Supabase error:', jobOrdersError);
        throw jobOrdersError;
      }

      console.log('fetchJobOrders - Raw data:', jobOrdersData?.length || 0, 'records');

      if (!jobOrdersData) {
        console.log('fetchJobOrders - No data returned');
        return [];
      }

      // Fetch peserta count for each job order
      const jobOrdersWithPeserta = await Promise.all(
        jobOrdersData.map(async (jobOrder) => {
          try {
            const { count, error: countError } = await supabase
              .from('job_order_peserta')
              .select('*', { count: 'exact', head: true })
              .eq('job_order_id', jobOrder.id);

            if (countError) {
              console.error('Error fetching peserta count for job order:', jobOrder.id, countError);
            }

            return {
              ...jobOrder,
              peserta_count: count || 0
            } as JobOrder;
          } catch (error) {
            console.error('Error processing job order:', jobOrder.id, error);
            return {
              ...jobOrder,
              peserta_count: 0
            } as JobOrder;
          }
        })
      );

      console.log('fetchJobOrders - Processed job orders with peserta count:', jobOrdersWithPeserta.length);
      return jobOrdersWithPeserta;

    } catch (error) {
      console.error('fetchJobOrders - Unexpected error:', error);
      throw error;
    }
  }
};
