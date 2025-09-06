import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export interface Kumiai {
  id: string;
  nama: string;
  kode: string;
  alamat: string | null;
  telepon: string | null;
  email: string | null;
  pic_nama: string | null;
  pic_telepon: string | null;
  jumlah_perusahaan: number | null;
  tanggal_kerjasama: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  perusahaan?: Array<{
    id: string;
    nama: string;
    kode: string;
    alamat: string | null;
    telepon: string | null;
    email: string | null;
    bidang_usaha: string | null;
    kapasitas: number | null;
    tanggal_kerjasama: string | null;
    status: string;
  }>;
}

export function useKumiai() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { session } = useAuth();

  const { data: kumiai = [], isLoading, error, refetch } = useQuery({
    queryKey: ['kumiai', session?.user?.id],
    queryFn: async () => {
      try {
        console.log('Starting kumiai query with authentication...');
        const { data, error } = await supabase
          .from('kumiai')
          .select(`
            id,
            nama,
            kode,
            alamat,
            telepon,
            email,
            pic_nama,
            pic_telepon,
            jumlah_perusahaan,
            tanggal_kerjasama,
            status,
            created_at,
            updated_at
          `)
          .order('created_at', { ascending: false });
        
        if (error) {
          console.error('Supabase kumiai query error:', error);
          if (error.message?.includes('JWT') || error.message?.includes('not authenticated') || error.message?.includes('row-level security')) {
            throw new Error('Authentication required. Please log in to view data.');
          }
          throw error;
        }

        console.log('Kumiai query successful:', data?.length || 0, 'records');
        return data as Kumiai[];
      } catch (err) {
        console.error('Kumiai query failed:', err);
        throw err;
      }
    },
    enabled: !!session,
    staleTime: 1000 * 30,
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('Authentication required') || 
          error?.message?.includes('JWT') || 
          error?.message?.includes('not authenticated')) {
        return false; // Don't retry auth errors
      }
      console.log('Kumiai query retry attempt:', failureCount, error);
      return failureCount < 2; // Reduce retry attempts
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
  });

  const createMutation = useMutation({
    mutationFn: async (newKumiai: Omit<Kumiai, 'id' | 'created_at' | 'updated_at' | 'perusahaan'>) => {
      console.log('Creating kumiai:', newKumiai);
      
      const kumiaiData = {
        ...newKumiai,
        jumlah_perusahaan: 0,
      };

      const { data, error } = await supabase
        .from('kumiai')
        .insert([kumiaiData])
        .select(`
          *,
          perusahaan (
            id,
            nama,
            kode,
            alamat,
            telepon,
            email,
            bidang_usaha,
            kapasitas,
            tanggal_kerjasama
          )
        `)
        .single();
      
      if (error) {
        console.error('Error creating kumiai:', error);
        throw error;
      }
      console.log('Kumiai created:', data);
      return { 
        ...data, 
        perusahaan: data.perusahaan || [],
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString()
      };
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['kumiai', session?.user?.id], (oldData: Kumiai[] | undefined) => {
        return oldData ? [data, ...oldData] : [data];
      });
      queryClient.invalidateQueries({ queryKey: ['kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
      toast({ title: "Kumiai berhasil ditambahkan" });
      console.log('Kumiai creation successful:', data);
    },
    onError: (error: any) => {
      console.error('Kumiai creation failed:', error);
      toast({ 
        title: "Error", 
        description: error.message || "Gagal menambah kumiai", 
        variant: "destructive" 
      });
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Kumiai> & { id: string }) => {
      console.log('Updating kumiai:', id, updates);
      
      const { created_at, updated_at, perusahaan, ...updateData } = updates;
      
      const { data, error } = await supabase
        .from('kumiai')
        .update(updateData)
        .eq('id', id)
        .select(`
          *,
          perusahaan (
            id,
            nama,
            kode,
            alamat,
            telepon,
            email,
            bidang_usaha,
            kapasitas,
            tanggal_kerjasama
          )
        `)
        .single();
      
      if (error) {
        console.error('Error updating kumiai:', error);
        throw error;
      }
      console.log('Kumiai updated:', data);
      return { 
        ...data, 
        perusahaan: data.perusahaan || [],
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString()
      };
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['kumiai', session?.user?.id], (oldData: Kumiai[] | undefined) => {
        return oldData?.map(item => item.id === data.id ? data : item) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
      toast({ title: "Kumiai berhasil diperbarui" });
      console.log('Kumiai update successful:', data);
    },
    onError: (error: any) => {
      console.error('Kumiai update failed:', error);
      toast({ 
        title: "Error", 
        description: error.message || "Gagal memperbarui kumiai", 
        variant: "destructive" 
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      console.log('Deleting kumiai:', id);
      const { error } = await supabase
        .from('kumiai')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting kumiai:', error);
        throw error;
      }
      console.log('Kumiai deleted:', id);
      return id;
    },
    onSuccess: (deletedId) => {
      queryClient.setQueryData(['kumiai', session?.user?.id], (oldData: Kumiai[] | undefined) => {
        return oldData?.filter(item => item.id !== deletedId) || [];
      });
      queryClient.invalidateQueries({ queryKey: ['kumiai'] });
      queryClient.invalidateQueries({ queryKey: ['perusahaan'] });
      toast({ title: "Kumiai berhasil dihapus" });
      console.log('Kumiai deletion successful');
    },
    onError: (error: any) => {
      console.error('Kumiai deletion failed:', error);
      toast({ 
        title: "Error", 
        description: error.message || "Gagal menghapus kumiai", 
        variant: "destructive" 
      });
    }
  });

  return {
    kumiai,
    isLoading,
    error,
    refetch,
    createKumiai: createMutation.mutate,
    updateKumiai: updateMutation.mutate,
    deleteKumiai: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
