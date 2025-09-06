
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useKewajibanPembayaran() {
  const [kewajibanList, setKewajibanList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchKewajiban = async () => {
    setLoading(true);
    try {
      console.log('Fetching kewajiban pembayaran data...');
      const { data, error } = await supabase
        .from('kewajiban_pembayaran')
        .select(`
          *,
          siswa:siswa_id (id, nama),
          item_pembayaran:item_pembayaran_id (id, nama_item, nominal_wajib)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      const processedData = data?.map(item => ({
        ...item,
        nominal_wajib: Number(item.nominal_wajib) || 0,
        nominal_terbayar: Number(item.nominal_terbayar) || 0,
        sisa_kewajiban: Number(item.sisa_kewajiban) || 0,
      })) || [];
      
      console.log('Kewajiban pembayaran fetched:', processedData.length, 'records');
      setKewajibanList(processedData);
    } catch (error) {
      console.error('Error fetching kewajiban pembayaran:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data kewajiban pembayaran",
        variant: "destructive",
      });
      setKewajibanList([]);
    } finally {
      setLoading(false);
    }
  };

  const getKewajibanBySiswa = async (siswaId: string) => {
    try {
      console.log('Fetching kewajiban for siswa:', siswaId);
      const { data, error } = await supabase
        .from('kewajiban_pembayaran')
        .select(`
          *,
          item_pembayaran:item_pembayaran_id (id, nama_item, nominal_wajib)
        `)
        .eq('siswa_id', siswaId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      const processedData = data?.map(item => ({
        ...item,
        nominal_wajib: Number(item.nominal_wajib) || 0,
        nominal_terbayar: Number(item.nominal_terbayar) || 0,
        sisa_kewajiban: Number(item.sisa_kewajiban) || 0,
      })) || [];
      
      console.log('Kewajiban for siswa fetched:', processedData.length, 'records');
      return processedData;
    } catch (error) {
      console.error('Error fetching kewajiban by siswa:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchKewajiban();
  }, []);

  return {
    kewajibanList,
    loading,
    fetchKewajiban,
    getKewajibanBySiswa,
  };
}
