
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './useAuth';

export interface Pengeluaran {
  id: string;
  kategori_id?: string;
  nama_pengeluaran: string;
  nominal: number;
  tanggal_pengeluaran: string;
  keterangan?: string;
  created_at: string;
  updated_at: string;
  kategori_pengeluaran?: {
    id: string;
    nama_kategori: string;
  };
}

export function usePengeluaran() {
  const [expenses, setExpenses] = useState<Pengeluaran[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchExpenses = async () => {
    if (!user) {
      setExpenses([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('pengeluaran')
        .select(`
          *,
          kategori_pengeluaran:kategori_id (id, nama_kategori)
        `)
        .order('tanggal_pengeluaran', { ascending: false });

      if (error) throw error;
      
      const processedData = data?.map(item => ({
        ...item,
        nominal: Number(item.nominal) || 0
      })) || [];
      
      setExpenses(processedData);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      toast({
        title: "Error",
        description: "Failed to load expenses",
        variant: "destructive",
      });
      setExpenses([]);
    } finally {
      setLoading(false);
    }
  };

  const createExpense = async (data: Omit<Pengeluaran, 'id' | 'created_at' | 'updated_at' | 'kategori_pengeluaran'>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: insertedData, error } = await supabase
        .from('pengeluaran')
        .insert([{
          ...data,
          nominal: Number(data.nominal)
        }])
        .select(`
          *,
          kategori_pengeluaran:kategori_id (id, nama_kategori)
        `)
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Expense created successfully",
      });
      
      await fetchExpenses();
      return insertedData;
    } catch (error) {
      console.error('Error creating expense:', error);
      toast({
        title: "Error",
        description: "Failed to create expense",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateExpense = async (id: string, data: Partial<Pengeluaran>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const updateData: any = { ...data };
      if (data.nominal !== undefined) {
        updateData.nominal = Number(data.nominal);
      }

      const { data: updatedData, error } = await supabase
        .from('pengeluaran')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          kategori_pengeluaran:kategori_id (id, nama_kategori)
        `)
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Expense updated successfully",
      });
      
      await fetchExpenses();
      return updatedData;
    } catch (error) {
      console.error('Error updating expense:', error);
      toast({
        title: "Error",
        description: "Failed to update expense",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteExpense = async (id: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('pengeluaran')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Expense deleted successfully",
      });
      
      await fetchExpenses();
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    if (user) {
      fetchExpenses();
    }
  }, [user]);

  return {
    expenses,
    loading,
    createExpense,
    updateExpense,
    deleteExpense,
    fetchExpenses,
    isAuthenticated: !!user,
  };
}
