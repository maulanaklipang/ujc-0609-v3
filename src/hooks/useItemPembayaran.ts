
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useItemPembayaran() {
  const [itemPembayaranList, setItemPembayaranList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchItemPembayaran = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('item_pembayaran')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const processedData = data?.map(item => ({
        ...item,
        nominal_wajib: Number(item.nominal_wajib) || 0
      })) || [];
      
      setItemPembayaranList(processedData);
    } catch (error) {
      console.error('Error fetching item pembayaran:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data item pembayaran",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createItemPembayaran = async (data: any) => {
    try {
      const processedData = {
        ...data,
        nominal_wajib: Number(data.nominal_wajib) || 0
      };
      
      const { error } = await supabase
        .from('item_pembayaran')
        .insert([processedData]);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Item pembayaran berhasil ditambahkan",
      });
      
      fetchItemPembayaran();
    } catch (error) {
      console.error('Error creating item pembayaran:', error);
      toast({
        title: "Error",
        description: "Gagal menambahkan item pembayaran",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateItemPembayaran = async (id: string, data: any) => {
    try {
      const processedData = {
        ...data,
        nominal_wajib: Number(data.nominal_wajib) || 0
      };
      
      const { error } = await supabase
        .from('item_pembayaran')
        .update(processedData)
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Item pembayaran berhasil diperbarui",
      });
      
      fetchItemPembayaran();
    } catch (error) {
      console.error('Error updating item pembayaran:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui item pembayaran",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteItemPembayaran = async (id: string) => {
    try {
      const { error } = await supabase
        .from('item_pembayaran')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Item pembayaran berhasil dihapus",
      });
      
      fetchItemPembayaran();
    } catch (error) {
      console.error('Error deleting item pembayaran:', error);
      toast({
        title: "Error",
        description: "Gagal menghapus item pembayaran",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    fetchItemPembayaran();
  }, []);

  return {
    itemPembayaranList,
    loading,
    createItemPembayaran,
    updateItemPembayaran,
    deleteItemPembayaran,
    fetchItemPembayaran,
  };
}
