
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useInvoice() {
  const [invoiceList, setInvoiceList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('invoice')
        .select(`
          *,
          kumiai:kumiai_id (
            id,
            nama
          ),
          invoice_items (
            id,
            siswa_magang_id,
            nominal_fee,
            keterangan,
            siswa_magang:siswa_magang_id (
              id,
              siswa:siswa_id (
                id,
                nama
              )
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvoiceList(data || []);
    } catch (error) {
      console.error('Error fetching invoice:', error);
      toast({
        title: "Error",
        description: "Gagal memuat data invoice",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createInvoice = async (invoiceData: any, invoiceItems: any[]) => {
    try {
      // Create invoice first
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoice')
        .insert([invoiceData])
        .select()
        .single();

      if (invoiceError) throw invoiceError;

      // Create invoice items
      if (invoiceItems && invoiceItems.length > 0) {
        const itemsData = invoiceItems.map(item => ({
          invoice_id: invoice.id,
          siswa_magang_id: item.siswa_magang_id,
          nominal_fee: item.nominal_fee,
          keterangan: item.keterangan || null
        }));

        const { error: itemsError } = await supabase
          .from('invoice_items')
          .insert(itemsData);

        if (itemsError) throw itemsError;
      }

      // Calculate and update total
      const { data: totalData } = await supabase
        .rpc('calculate_invoice_total', { invoice_uuid: invoice.id });

      if (totalData !== null) {
        await supabase
          .from('invoice')
          .update({ nominal: totalData })
          .eq('id', invoice.id);
      }
      
      toast({
        title: "Berhasil",
        description: "Invoice berhasil dibuat",
      });
      
      fetchInvoice();
    } catch (error) {
      console.error('Error creating invoice:', error);
      toast({
        title: "Error",
        description: "Gagal membuat invoice",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateInvoice = async (id: string, invoiceData: any, invoiceItems?: any[]) => {
    try {
      // Update invoice
      const { error: invoiceError } = await supabase
        .from('invoice')
        .update(invoiceData)
        .eq('id', id);

      if (invoiceError) throw invoiceError;

      // Update invoice items if provided
      if (invoiceItems) {
        // Delete existing items
        await supabase
          .from('invoice_items')
          .delete()
          .eq('invoice_id', id);

        // Insert new items
        if (invoiceItems.length > 0) {
          const itemsData = invoiceItems.map(item => ({
            invoice_id: id,
            siswa_magang_id: item.siswa_magang_id,
            nominal_fee: item.nominal_fee,
            keterangan: item.keterangan || null
          }));

          const { error: itemsError } = await supabase
            .from('invoice_items')
            .insert(itemsData);

          if (itemsError) throw itemsError;
        }

        // Calculate and update total
        const { data: totalData } = await supabase
          .rpc('calculate_invoice_total', { invoice_uuid: id });

        if (totalData !== null) {
          await supabase
            .from('invoice')
            .update({ nominal: totalData })
            .eq('id', id);
        }
      }
      
      toast({
        title: "Berhasil",
        description: "Invoice berhasil diperbarui",
      });
      
      fetchInvoice();
    } catch (error) {
      console.error('Error updating invoice:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui invoice",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteInvoice = async (id: string) => {
    try {
      const { error } = await supabase
        .from('invoice')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Invoice berhasil dihapus",
      });
      
      fetchInvoice();
    } catch (error) {
      console.error('Error deleting invoice:', error);
      toast({
        title: "Error",
        description: "Gagal menghapus invoice",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getInvoiceById = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('invoice')
        .select(`
          *,
          invoice_items (
            id,
            siswa_magang_id,
            nominal_fee,
            keterangan,
            siswa_magang:siswa_magang_id (
              id,
              siswa:siswa_id (
                id,
                nama
              )
            )
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting invoice by id:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchInvoice();
  }, []);

  return {
    invoiceList,
    loading,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    getInvoiceById,
    fetchInvoice,
  };
}
