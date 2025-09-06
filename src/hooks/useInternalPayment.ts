
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './useAuth';

export interface InternalPayment {
  id: string;
  siswa_id: string;
  item_pembayaran_id: string;
  nominal: number;
  tanggal_pembayaran: string;
  metode_pembayaran: string;
  status: string;
  keterangan?: string;
  created_at: string;
  updated_at: string;
  siswa?: {
    id: string;
    nama: string;
  };
  item_pembayaran?: {
    id: string;
    nama_item: string;
    nominal_wajib: number;
  };
}

export function useInternalPayment() {
  const [payments, setPayments] = useState<InternalPayment[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchPayments = async () => {
    if (!user) {
      setPayments([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('internal_payments')
        .select(`
          *,
          siswa:siswa_id (id, nama),
          item_pembayaran:item_pembayaran_id (id, nama_item, nominal_wajib)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const processedData = data?.map(item => ({
        ...item,
        nominal: Number(item.nominal) || 0,
        item_pembayaran: item.item_pembayaran ? {
          ...item.item_pembayaran,
          nominal_wajib: Number(item.item_pembayaran.nominal_wajib) || 0
        } : null
      })) || [];
      
      setPayments(processedData);
    } catch (error) {
      console.error('Error fetching payments:', error);
      toast({
        title: "Error",
        description: "Failed to load payment data",
        variant: "destructive",
      });
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const createPayment = async (data: Omit<InternalPayment, 'id' | 'created_at' | 'updated_at' | 'siswa' | 'item_pembayaran' | 'status'>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: insertedData, error } = await supabase
        .from('internal_payments')
        .insert([{
          siswa_id: data.siswa_id,
          item_pembayaran_id: data.item_pembayaran_id,
          nominal: Number(data.nominal),
          tanggal_pembayaran: data.tanggal_pembayaran,
          metode_pembayaran: data.metode_pembayaran || 'Tunai',
          keterangan: data.keterangan || null
        }])
        .select(`
          *,
          siswa:siswa_id (id, nama),
          item_pembayaran:item_pembayaran_id (id, nama_item, nominal_wajib)
        `)
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Payment created successfully",
      });
      
      await fetchPayments();
      return insertedData;
    } catch (error) {
      console.error('Error creating payment:', error);
      toast({
        title: "Error",
        description: "Failed to create payment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updatePayment = async (id: string, data: Partial<InternalPayment>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const updateData: any = {};
      if (data.siswa_id) updateData.siswa_id = data.siswa_id;
      if (data.item_pembayaran_id) updateData.item_pembayaran_id = data.item_pembayaran_id;
      if (data.nominal !== undefined) updateData.nominal = Number(data.nominal);
      if (data.tanggal_pembayaran) updateData.tanggal_pembayaran = data.tanggal_pembayaran;
      if (data.metode_pembayaran) updateData.metode_pembayaran = data.metode_pembayaran;
      if (data.keterangan !== undefined) updateData.keterangan = data.keterangan;

      const { data: updatedData, error } = await supabase
        .from('internal_payments')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          siswa:siswa_id (id, nama),
          item_pembayaran:item_pembayaran_id (id, nama_item, nominal_wajib)
        `)
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Payment updated successfully",
      });
      
      await fetchPayments();
      return updatedData;
    } catch (error) {
      console.error('Error updating payment:', error);
      toast({
        title: "Error",
        description: "Failed to update payment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deletePayment = async (id: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('internal_payments')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Payment deleted successfully",
      });
      
      await fetchPayments();
    } catch (error) {
      console.error('Error deleting payment:', error);
      toast({
        title: "Error",
        description: "Failed to delete payment",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getPaymentById = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from('internal_payments')
        .select(`
          *,
          siswa:siswa_id (id, nama),
          item_pembayaran:item_pembayaran_id (id, nama_item, nominal_wajib)
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error getting payment by id:', error);
      return null;
    }
  };

  useEffect(() => {
    if (user) {
      fetchPayments();
    }
  }, [user]);

  return {
    payments,
    loading,
    createPayment,
    updatePayment,
    deletePayment,
    getPaymentById,
    fetchPayments,
    isAuthenticated: !!user,
  };
}
