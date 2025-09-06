import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type HubunganKeluarga = Database['public']['Enums']['hubungan_keluarga'];

export interface SiswaKeluargaIndonesia {
  id: string;
  siswa_id: string;
  nama: string;
  hubungan?: HubunganKeluarga | null;
  umur?: number | null;
  pekerjaan?: string | null;
  created_at: string;
  updated_at: string;
}

export function useSiswaKeluargaIndonesia(siswaId: string) {
  const [keluargaIndonesia, setKeluargaIndonesia] = useState<SiswaKeluargaIndonesia[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const fetchKeluargaIndonesia = async () => {
    try {
      const { data, error } = await supabase
        .from('siswa_keluarga_indonesia')
        .select('*')
        .eq('siswa_id', siswaId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setKeluargaIndonesia(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memuat data keluarga Indonesia"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (siswaId) {
      fetchKeluargaIndonesia();
    }
  }, [siswaId]);

  const create = async (data: Omit<SiswaKeluargaIndonesia, 'id' | 'created_at' | 'updated_at'>) => {
    setIsCreating(true);
    try {
      const { error } = await supabase
        .from('siswa_keluarga_indonesia')
        .insert(data);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data keluarga Indonesia berhasil ditambahkan"
      });
      
      fetchKeluargaIndonesia();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menambahkan data keluarga Indonesia"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const update = async (data: Partial<SiswaKeluargaIndonesia> & { id: string }) => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('siswa_keluarga_indonesia')
        .update(data)
        .eq('id', data.id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data keluarga Indonesia berhasil diperbarui"
      });
      
      fetchKeluargaIndonesia();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui data keluarga Indonesia"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteKeluargaIndonesia = async (id: string) => {
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('siswa_keluarga_indonesia')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data keluarga Indonesia berhasil dihapus"
      });
      
      fetchKeluargaIndonesia();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus data keluarga Indonesia"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    keluargaIndonesia,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    create,
    update,
    delete: deleteKeluargaIndonesia,
    refetch: fetchKeluargaIndonesia
  };
}