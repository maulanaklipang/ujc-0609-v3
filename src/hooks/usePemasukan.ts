
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './useAuth';

export interface Pemasukan {
  id: string;
  kategori_id?: string;
  nama_pemasukan: string;
  nominal: number;
  tanggal_pemasukan: string;
  keterangan?: string;
  created_at: string;
  updated_at: string;
  kategori_pemasukan?: {
    id: string;
    nama_kategori: string;
  };
}

export function usePemasukan() {
  const [incomes, setIncomes] = useState<Pemasukan[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchIncomes = async () => {
    if (!user) {
      setIncomes([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pemasukan')
        .select(`
          *,
          kategori_pemasukan:kategori_id (id, nama_kategori)
        `)
        .order('tanggal_pemasukan', { ascending: false });

      if (error) throw error;
      
      const processedData = data?.map(item => ({
        ...item,
        nominal: Number(item.nominal) || 0
      })) || [];
      
      setIncomes(processedData);
    } catch (error) {
      console.error('Error fetching income data:', error);
      toast({
        title: "Error",
        description: "Failed to load income data",
        variant: "destructive",
      });
      setIncomes([]);
    } finally {
      setLoading(false);
    }
  };

  const createIncome = async (data: Omit<Pemasukan, 'id' | 'created_at' | 'updated_at' | 'kategori_pemasukan'>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: insertedData, error } = await supabase
        .from('pemasukan')
        .insert([{
          kategori_id: data.kategori_id || null,
          nama_pemasukan: data.nama_pemasukan,
          nominal: Number(data.nominal),
          tanggal_pemasukan: data.tanggal_pemasukan,
          keterangan: data.keterangan || null
        }])
        .select(`
          *,
          kategori_pemasukan:kategori_id (id, nama_kategori)
        `)
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Income record created successfully",
      });
      
      await fetchIncomes();
      return insertedData;
    } catch (error) {
      console.error('Error creating income:', error);
      toast({
        title: "Error",
        description: "Failed to create income record",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateIncome = async (id: string, data: Partial<Pemasukan>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const updateData: any = {};
      if (data.kategori_id !== undefined) updateData.kategori_id = data.kategori_id;
      if (data.nama_pemasukan) updateData.nama_pemasukan = data.nama_pemasukan;
      if (data.nominal !== undefined) updateData.nominal = Number(data.nominal);
      if (data.tanggal_pemasukan) updateData.tanggal_pemasukan = data.tanggal_pemasukan;
      if (data.keterangan !== undefined) updateData.keterangan = data.keterangan;

      const { data: updatedData, error } = await supabase
        .from('pemasukan')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          kategori_pemasukan:kategori_id (id, nama_kategori)
        `)
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Income record updated successfully",
      });
      
      await fetchIncomes();
      return updatedData;
    } catch (error) {
      console.error('Error updating income:', error);
      toast({
        title: "Error",
        description: "Failed to update income record",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteIncome = async (id: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('pemasukan')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Income record deleted successfully",
      });
      
      await fetchIncomes();
    } catch (error) {
      console.error('Error deleting income:', error);
      toast({
        title: "Error",
        description: "Failed to delete income record",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    if (user) {
      fetchIncomes();
    }
  }, [user]);

  return {
    incomes,
    loading,
    createIncome,
    updateIncome,
    deleteIncome,
    fetchIncomes,
    isAuthenticated: !!user,
  };
}
