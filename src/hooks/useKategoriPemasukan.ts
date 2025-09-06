
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './useAuth';

export interface KategoriPemasukan {
  id: string;
  nama_kategori: string;
  deskripsi?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function useKategoriPemasukan() {
  const [categories, setCategories] = useState<KategoriPemasukan[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const fetchCategories = async () => {
    if (!user) {
      setCategories([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('kategori_pemasukan')
        .select('*')
        .order('nama_kategori', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching income categories:', error);
      toast({
        title: "Error",
        description: "Failed to load income categories",
        variant: "destructive",
      });
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (data: Omit<KategoriPemasukan, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: insertedData, error } = await supabase
        .from('kategori_pemasukan')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Income category created successfully",
      });
      
      await fetchCategories();
      return insertedData;
    } catch (error) {
      console.error('Error creating income category:', error);
      toast({
        title: "Error",
        description: "Failed to create income category",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateCategory = async (id: string, data: Partial<KategoriPemasukan>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: updatedData, error } = await supabase
        .from('kategori_pemasukan')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Income category updated successfully",
      });
      
      await fetchCategories();
      return updatedData;
    } catch (error) {
      console.error('Error updating income category:', error);
      toast({
        title: "Error",
        description: "Failed to update income category",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteCategory = async (id: string) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { error } = await supabase
        .from('kategori_pemasukan')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Income category deleted successfully",
      });
      
      await fetchCategories();
    } catch (error) {
      console.error('Error deleting income category:', error);
      toast({
        title: "Error",
        description: "Failed to delete income category",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    if (user) {
      fetchCategories();
    }
  }, [user]);

  return {
    categories,
    loading,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchCategories,
    isAuthenticated: !!user,
  };
}
