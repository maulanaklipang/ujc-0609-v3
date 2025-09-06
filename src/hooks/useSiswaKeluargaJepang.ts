import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Database } from '@/integrations/supabase/types';

type HubunganKeluarga = Database['public']['Enums']['hubungan_keluarga'];

export interface SiswaKeluargaJepang {
  id: string;
  siswa_id: string;
  nama: string;
  hubungan?: HubunganKeluarga | null;
  umur?: number | null;
  pekerjaan?: string | null;
  created_at: string;
  updated_at: string;
}

export function useSiswaKeluargaJepang(siswaId: string) {
  const [keluargaJepang, setKeluargaJepang] = useState<SiswaKeluargaJepang[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const fetchKeluargaJepang = async () => {
    try {
      const { data, error } = await supabase
        .from('siswa_keluarga_jepang')
        .select('*')
        .eq('siswa_id', siswaId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setKeluargaJepang(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memuat data keluarga Jepang"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (siswaId) {
      fetchKeluargaJepang();
    }
  }, [siswaId]);

  const create = async (data: Omit<SiswaKeluargaJepang, 'id' | 'created_at' | 'updated_at'>) => {
    setIsCreating(true);
    try {
      const { error } = await supabase
        .from('siswa_keluarga_jepang')
        .insert(data);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data keluarga Jepang berhasil ditambahkan"
      });
      
      fetchKeluargaJepang();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menambahkan data keluarga Jepang"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const update = async (data: Partial<SiswaKeluargaJepang> & { id: string }) => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('siswa_keluarga_jepang')
        .update(data)
        .eq('id', data.id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data keluarga Jepang berhasil diperbarui"
      });
      
      fetchKeluargaJepang();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui data keluarga Jepang"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteKeluargaJepang = async (id: string) => {
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('siswa_keluarga_jepang')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data keluarga Jepang berhasil dihapus"
      });
      
      fetchKeluargaJepang();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus data keluarga Jepang"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    keluargaJepang,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    create,
    update,
    delete: deleteKeluargaJepang,
    refetch: fetchKeluargaJepang
  };
}