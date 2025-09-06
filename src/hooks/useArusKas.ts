
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useArusKas() {
  const [arusKasList, setArusKasList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchArusKas = async () => {
    setLoading(true);
    try {
      console.log('Fetching arus kas data from Supabase...');
      const { data, error } = await supabase
        .from('arus_kas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      // Process data to ensure proper number formatting
      const processedData = data?.map(item => ({
        ...item,
        nominal: Number(item.nominal) || 0
      })) || [];
      
      console.log('Arus kas data fetched successfully:', processedData.length, 'records');
      setArusKasList(processedData);
    } catch (error) {
      console.error('Error fetching arus kas:', error);
      toast({
        title: "Error",
        description: `Gagal memuat data arus kas: ${error.message || 'Unknown error'}`,
        variant: "destructive",
      });
      setArusKasList([]);
    } finally {
      setLoading(false);
    }
  };

  const createArusKas = async (data: any) => {
    try {
      console.log('Creating arus kas with data:', data);
      
      // Validate required fields
      if (!data.jenis || !data.kategori || !data.nominal || !data.tanggal) {
        throw new Error('Semua field wajib harus diisi');
      }
      
      // Ensure nominal is a number
      const nominalValue = typeof data.nominal === 'string' ? parseFloat(data.nominal) : data.nominal;
      if (isNaN(nominalValue) || nominalValue <= 0) {
        throw new Error('Nominal harus berupa angka yang valid dan lebih dari 0');
      }
      
      const processedData = {
        jenis: data.jenis,
        kategori: data.kategori,
        nominal: nominalValue,
        tanggal: data.tanggal,
        keterangan: data.keterangan || null
      };

      console.log('Processed data for insert:', processedData);

      const { data: insertedData, error } = await supabase
        .from('arus_kas')
        .insert([processedData])
        .select()
        .single();

      if (error) {
        console.error('Supabase insert error:', error);
        throw error;
      }
      
      console.log('Arus kas created successfully:', insertedData);
      toast({
        title: "Berhasil",
        description: "Transaksi berhasil ditambahkan",
      });
      
      await fetchArusKas();
      return insertedData;
    } catch (error) {
      console.error('Error creating arus kas:', error);
      const errorMessage = error.message || 'Unknown error';
      toast({
        title: "Error",
        description: `Gagal menambahkan transaksi: ${errorMessage}`,
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateArusKas = async (id: string, data: any) => {
    try {
      console.log('Updating arus kas:', id, data);
      
      // Validate required fields
      if (!data.jenis || !data.kategori || !data.nominal || !data.tanggal) {
        throw new Error('Semua field wajib harus diisi');
      }
      
      // Ensure nominal is a number
      const nominalValue = typeof data.nominal === 'string' ? parseFloat(data.nominal) : data.nominal;
      if (isNaN(nominalValue) || nominalValue <= 0) {
        throw new Error('Nominal harus berupa angka yang valid dan lebih dari 0');
      }
      
      const processedData = {
        jenis: data.jenis,
        kategori: data.kategori,
        nominal: nominalValue,
        tanggal: data.tanggal,
        keterangan: data.keterangan || null
      };

      console.log('Processed data for update:', processedData);

      const { data: updatedData, error } = await supabase
        .from('arus_kas')
        .update(processedData)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Supabase update error:', error);
        throw error;
      }
      
      console.log('Arus kas updated successfully:', updatedData);
      toast({
        title: "Berhasil",
        description: "Transaksi berhasil diperbarui",
      });
      
      await fetchArusKas();
      return updatedData;
    } catch (error) {
      console.error('Error updating arus kas:', error);
      const errorMessage = error.message || 'Unknown error';
      toast({
        title: "Error",
        description: `Gagal memperbarui transaksi: ${errorMessage}`,
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteArusKas = async (id: string) => {
    try {
      console.log('Deleting arus kas:', id);
      
      const { error } = await supabase
        .from('arus_kas')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Supabase delete error:', error);
        throw error;
      }
      
      console.log('Arus kas deleted successfully');
      toast({
        title: "Berhasil",
        description: "Transaksi berhasil dihapus",
      });
      
      await fetchArusKas();
    } catch (error) {
      console.error('Error deleting arus kas:', error);
      const errorMessage = error.message || 'Unknown error';
      toast({
        title: "Error",
        description: `Gagal menghapus transaksi: ${errorMessage}`,
        variant: "destructive",
      });
      throw error;
    }
  };

  const getArusKasById = async (id: string) => {
    try {
      console.log('Fetching arus kas by id:', id);
      
      const { data, error } = await supabase
        .from('arus_kas')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          console.log('No arus kas found with ID:', id);
          return null;
        }
        console.error('Supabase get by id error:', error);
        throw error;
      }
      
      // Process data to ensure proper number formatting
      const processedData = {
        ...data,
        nominal: Number(data.nominal) || 0
      };
      
      console.log('Arus kas fetched by id:', processedData);
      return processedData;
    } catch (error) {
      console.error('Error getting arus kas by id:', error);
      return null;
    }
  };

  useEffect(() => {
    fetchArusKas();
  }, []);

  return {
    arusKasList,
    loading,
    createArusKas,
    updateArusKas,
    deleteArusKas,
    getArusKasById,
    fetchArusKas,
  };
}
