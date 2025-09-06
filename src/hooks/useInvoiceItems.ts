
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  siswa_magang_id: string;
  nominal_fee: number;
  keterangan?: string;
  created_at: string;
  updated_at: string;
  siswa_magang?: {
    id: string;
    siswa?: {
      id: string;
      nama: string;
    };
  };
}

export function useInvoiceItems() {
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchInvoiceItems = async (invoiceId?: string) => {
    setLoading(true);
    try {
      let query = supabase
        .from('invoice_items')
        .select(`
          *,
          siswa_magang (
            id,
            siswa (id, nama)
          )
        `);

      if (invoiceId) {
        query = query.eq('invoice_id', invoiceId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setInvoiceItems((data || []).map(item => ({
        ...item,
        siswa_magang: item.siswa_magang || { id: '', siswa: { id: '', nama: 'Data tidak ditemukan' } }
      })) as InvoiceItem[]);
    } catch (error) {
      console.error('Error fetching invoice items:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data invoice items",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createInvoiceItems = async (invoiceId: string, items: { siswa_magang_id: string; nominal_fee: number; keterangan?: string }[]) => {
    try {
      const itemsData = items.map(item => ({
        invoice_id: invoiceId,
        siswa_magang_id: item.siswa_magang_id,
        nominal_fee: item.nominal_fee,
        keterangan: item.keterangan || null
      }));

      const { error } = await supabase
        .from('invoice_items')
        .insert(itemsData);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Invoice items berhasil ditambahkan",
      });
      
      await fetchInvoiceItems(invoiceId);
    } catch (error) {
      console.error('Error creating invoice items:', error);
      toast({
        title: "Error",
        description: "Gagal menambahkan invoice items",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateInvoiceItem = async (id: string, data: Partial<InvoiceItem>) => {
    try {
      const { error } = await supabase
        .from('invoice_items')
        .update(data)
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Invoice item berhasil diperbarui",
      });
      
      await fetchInvoiceItems();
    } catch (error) {
      console.error('Error updating invoice item:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui invoice item",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteInvoiceItem = async (id: string) => {
    try {
      const { error } = await supabase
        .from('invoice_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Invoice item berhasil dihapus",
      });
      
      await fetchInvoiceItems();
    } catch (error) {
      console.error('Error deleting invoice item:', error);
      toast({
        title: "Error",
        description: "Gagal menghapus invoice item",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteInvoiceItemsByInvoice = async (invoiceId: string) => {
    try {
      const { error } = await supabase
        .from('invoice_items')
        .delete()
        .eq('invoice_id', invoiceId);

      if (error) throw error;
    } catch (error) {
      console.error('Error deleting invoice items by invoice:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchInvoiceItems();
  }, []);

  return {
    invoiceItems,
    loading,
    createInvoiceItems,
    updateInvoiceItem,
    deleteInvoiceItem,
    deleteInvoiceItemsByInvoice,
    fetchInvoiceItems,
  };
}
