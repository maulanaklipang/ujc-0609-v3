
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './useAuth';

export interface KategoriPengeluaran {
  id: string;
  nama_kategori: string;
  deskripsi?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function useKategoriPengeluaran() {
  const [categories, setCategories] = useState<KategoriPengeluaran[]>([]);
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
        .from('kategori_pengeluaran')
        .select('*')
        .order('nama_kategori', { ascending: true });

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Error",
        description: "Failed to load expense categories",
        variant: "destructive",
      });
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (data: Omit<KategoriPengeluaran, 'id' | 'created_at' | 'updated_at'>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: insertedData, error } = await supabase
        .from('kategori_pengeluaran')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Category created successfully",
      });
      
      await fetchCategories();
      return insertedData;
    } catch (error) {
      console.error('Error creating category:', error);
      toast({
        title: "Error",
        description: "Failed to create category",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateCategory = async (id: string, data: Partial<KategoriPengeluaran>) => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    try {
      const { data: updatedData, error } = await supabase
        .from('kategori_pengeluaran')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Category updated successfully",
      });
      
      await fetchCategories();
      return updatedData;
    } catch (error) {
      console.error('Error updating category:', error);
      toast({
        title: "Error",
        description: "Failed to update category",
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
        .from('kategori_pengeluaran')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Category deleted successfully",
      });
      
      await fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast({
        title: "Error",
        description: "Failed to delete category",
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
