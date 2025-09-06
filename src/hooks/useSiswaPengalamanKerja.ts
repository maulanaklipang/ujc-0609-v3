import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SiswaPengalamanKerja {
  id: string;
  siswa_id: string;
  nama_perusahaan: string;
  jenis_pekerjaan?: string | null;
  tahun_masuk?: number | null;
  tahun_keluar?: number | null;
  created_at: string;
  updated_at: string;
}

export function useSiswaPengalamanKerja(siswaId: string) {
  const [pengalamanKerja, setPengalamanKerja] = useState<SiswaPengalamanKerja[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const fetchPengalamanKerja = async () => {
    try {
      const { data, error } = await supabase
        .from('siswa_pengalaman_kerja')
        .select('*')
        .eq('siswa_id', siswaId)
        .order('tahun_masuk', { ascending: false });

      if (error) throw error;
      setPengalamanKerja(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memuat data pengalaman kerja"
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (siswaId) {
      fetchPengalamanKerja();
    }
  }, [siswaId]);

  const create = async (data: Omit<SiswaPengalamanKerja, 'id' | 'created_at' | 'updated_at'>) => {
    setIsCreating(true);
    try {
      const { error } = await supabase
        .from('siswa_pengalaman_kerja')
        .insert(data);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data pengalaman kerja berhasil ditambahkan"
      });
      
      fetchPengalamanKerja();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menambahkan data pengalaman kerja"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const update = async (data: Partial<SiswaPengalamanKerja> & { id: string }) => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from('siswa_pengalaman_kerja')
        .update(data)
        .eq('id', data.id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data pengalaman kerja berhasil diperbarui"
      });
      
      fetchPengalamanKerja();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal memperbarui data pengalaman kerja"
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const deletePengalamanKerja = async (id: string) => {
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('siswa_pengalaman_kerja')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: "Data pengalaman kerja berhasil dihapus"
      });
      
      fetchPengalamanKerja();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Gagal menghapus data pengalaman kerja"
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    pengalamanKerja,
    isLoading,
    isCreating,
    isUpdating,
    isDeleting,
    create,
    update,
    delete: deletePengalamanKerja,
    refetch: fetchPengalamanKerja
  };
}