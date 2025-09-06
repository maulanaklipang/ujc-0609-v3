import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  siswaPendidikanService,
  siswaPengalamanKerjaService,
  siswaKeluargaIndonesiaService,
  siswaKeluargaJepangService,
  siswaKontakKeluargaService,
  siswaAttachmentService
} from '@/services/siswaRelatedServices';
import { useSiswaActions } from './siswa/useSiswaActions';

export function useSiswaRelatedCRUD(siswaId: string) {
  const queryClient = useQueryClient();
  const { handleDeleteSiswa, handleVerifySiswa, handlePrintCV } = useSiswaActions();

  // Invalidate all related queries for this siswa
  const invalidateAllQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['siswa-pendidikan', siswaId] });
    queryClient.invalidateQueries({ queryKey: ['siswa-pengalaman-kerja', siswaId] });
    queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-indonesia', siswaId] });
    queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-jepang', siswaId] });
    queryClient.invalidateQueries({ queryKey: ['siswa-kontak-keluarga', siswaId] });
    queryClient.invalidateQueries({ queryKey: ['siswa-attachments', siswaId] });
  };

  // Pendidikan mutations
  const createPendidikan = useMutation({
    mutationFn: siswaPendidikanService.create,
    onSuccess: () => {
      toast.success('Data pendidikan berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['siswa-pendidikan', siswaId] });
    },
    onError: (error) => {
      console.error('Error creating pendidikan:', error);
      toast.error('Gagal menambahkan data pendidikan');
    }
  });

  const updatePendidikan = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) =>
      siswaPendidikanService.update(id, data),
    onSuccess: () => {
      toast.success('Data pendidikan berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['siswa-pendidikan', siswaId] });
    },
    onError: (error) => {
      console.error('Error updating pendidikan:', error);
      toast.error('Gagal memperbarui data pendidikan');
    }
  });

  const deletePendidikan = useMutation({
    mutationFn: siswaPendidikanService.delete,
    onSuccess: () => {
      toast.success('Data pendidikan berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['siswa-pendidikan', siswaId] });
    },
    onError: (error) => {
      console.error('Error deleting pendidikan:', error);
      toast.error('Gagal menghapus data pendidikan');
    }
  });

  // Pengalaman Kerja mutations
  const createPengalamanKerja = useMutation({
    mutationFn: siswaPengalamanKerjaService.create,
    onSuccess: () => {
      toast.success('Data pengalaman kerja berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['siswa-pengalaman-kerja', siswaId] });
    },
    onError: (error) => {
      console.error('Error creating pengalaman kerja:', error);
      toast.error('Gagal menambahkan data pengalaman kerja');
    }
  });

  const updatePengalamanKerja = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) =>
      siswaPengalamanKerjaService.update(id, data),
    onSuccess: () => {
      toast.success('Data pengalaman kerja berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['siswa-pengalaman-kerja', siswaId] });
    },
    onError: (error) => {
      console.error('Error updating pengalaman kerja:', error);
      toast.error('Gagal memperbarui data pengalaman kerja');
    }
  });

  const deletePengalamanKerja = useMutation({
    mutationFn: siswaPengalamanKerjaService.delete,
    onSuccess: () => {
      toast.success('Data pengalaman kerja berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['siswa-pengalaman-kerja', siswaId] });
    },
    onError: (error) => {
      console.error('Error deleting pengalaman kerja:', error);
      toast.error('Gagal menghapus data pengalaman kerja');
    }
  });

  // Keluarga Indonesia mutations
  const createKeluargaIndonesia = useMutation({
    mutationFn: siswaKeluargaIndonesiaService.create,
    onSuccess: () => {
      toast.success('Data keluarga Indonesia berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-indonesia', siswaId] });
    },
    onError: (error) => {
      console.error('Error creating keluarga indonesia:', error);
      toast.error('Gagal menambahkan data keluarga Indonesia');
    }
  });

  const updateKeluargaIndonesia = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) =>
      siswaKeluargaIndonesiaService.update(id, data),
    onSuccess: () => {
      toast.success('Data keluarga Indonesia berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-indonesia', siswaId] });
    },
    onError: (error) => {
      console.error('Error updating keluarga indonesia:', error);
      toast.error('Gagal memperbarui data keluarga Indonesia');
    }
  });

  const deleteKeluargaIndonesia = useMutation({
    mutationFn: siswaKeluargaIndonesiaService.delete,
    onSuccess: () => {
      toast.success('Data keluarga Indonesia berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-indonesia', siswaId] });
    },
    onError: (error) => {
      console.error('Error deleting keluarga indonesia:', error);
      toast.error('Gagal menghapus data keluarga Indonesia');
    }
  });

  // Keluarga Jepang mutations
  const createKeluargaJepang = useMutation({
    mutationFn: siswaKeluargaJepangService.create,
    onSuccess: () => {
      toast.success('Data keluarga Jepang berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-jepang', siswaId] });
    },
    onError: (error) => {
      console.error('Error creating keluarga jepang:', error);
      toast.error('Gagal menambahkan data keluarga Jepang');
    }
  });

  const updateKeluargaJepang = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) =>
      siswaKeluargaJepangService.update(id, data),
    onSuccess: () => {
      toast.success('Data keluarga Jepang berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-jepang', siswaId] });
    },
    onError: (error) => {
      console.error('Error updating keluarga jepang:', error);
      toast.error('Gagal memperbarui data keluarga Jepang');
    }
  });

  const deleteKeluargaJepang = useMutation({
    mutationFn: siswaKeluargaJepangService.delete,
    onSuccess: () => {
      toast.success('Data keluarga Jepang berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['siswa-keluarga-jepang', siswaId] });
    },
    onError: (error) => {
      console.error('Error deleting keluarga jepang:', error);
      toast.error('Gagal menghapus data keluarga Jepang');
    }
  });

  // Kontak Keluarga mutations
  const createKontakKeluarga = useMutation({
    mutationFn: siswaKontakKeluargaService.create,
    onSuccess: () => {
      toast.success('Data kontak keluarga berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['siswa-kontak-keluarga', siswaId] });
    },
    onError: (error) => {
      console.error('Error creating kontak keluarga:', error);
      toast.error('Gagal menambahkan data kontak keluarga');
    }
  });

  const updateKontakKeluarga = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) =>
      siswaKontakKeluargaService.update(id, data),
    onSuccess: () => {
      toast.success('Data kontak keluarga berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['siswa-kontak-keluarga', siswaId] });
    },
    onError: (error) => {
      console.error('Error updating kontak keluarga:', error);
      toast.error('Gagal memperbarui data kontak keluarga');
    }
  });

  const deleteKontakKeluarga = useMutation({
    mutationFn: siswaKontakKeluargaService.delete,
    onSuccess: () => {
      toast.success('Data kontak keluarga berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['siswa-kontak-keluarga', siswaId] });
    },
    onError: (error) => {
      console.error('Error deleting kontak keluarga:', error);
      toast.error('Gagal menghapus data kontak keluarga');
    }
  });

  // Attachment mutations
  const createAttachment = useMutation({
    mutationFn: siswaAttachmentService.create,
    onSuccess: () => {
      toast.success('Attachment berhasil ditambahkan');
      queryClient.invalidateQueries({ queryKey: ['siswa-attachments', siswaId] });
    },
    onError: (error) => {
      console.error('Error creating attachment:', error);
      toast.error('Gagal menambahkan attachment');
    }
  });

  const updateAttachment = useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) =>
      siswaAttachmentService.update(id, data),
    onSuccess: () => {
      toast.success('Attachment berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['siswa-attachments', siswaId] });
    },
    onError: (error) => {
      console.error('Error updating attachment:', error);
      toast.error('Gagal memperbarui attachment');
    }
  });

  const deleteAttachment = useMutation({
    mutationFn: siswaAttachmentService.delete,
    onSuccess: () => {
      toast.success('Attachment berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['siswa-attachments', siswaId] });
    },
    onError: (error) => {
      console.error('Error deleting attachment:', error);
      toast.error('Gagal menghapus attachment');
    }
  });

  return {
    // Pendidikan
    createPendidikan,
    updatePendidikan,
    deletePendidikan,
    
    // Pengalaman Kerja
    createPengalamanKerja,
    updatePengalamanKerja,
    deletePengalamanKerja,
    
    // Keluarga Indonesia
    createKeluargaIndonesia,
    updateKeluargaIndonesia,
    deleteKeluargaIndonesia,
    
    // Keluarga Jepang
    createKeluargaJepang,
    updateKeluargaJepang,
    deleteKeluargaJepang,
    
    // Kontak Keluarga
    createKontakKeluarga,
    updateKontakKeluarga,
    deleteKontakKeluarga,
    
    // Attachments
    createAttachment,
    updateAttachment,
    deleteAttachment,
    
    // Siswa actions
    handleDeleteSiswa,
    handleVerifySiswa,
    handlePrintCV,
    
    // Utility
    invalidateAllQueries,
    
    // Loading states
    isLoading: createPendidikan.isPending || 
               updatePendidikan.isPending || 
               deletePendidikan.isPending ||
               createPengalamanKerja.isPending ||
               updatePengalamanKerja.isPending ||
               deletePengalamanKerja.isPending ||
               createKeluargaIndonesia.isPending ||
               updateKeluargaIndonesia.isPending ||
               deleteKeluargaIndonesia.isPending ||
               createKeluargaJepang.isPending ||
               updateKeluargaJepang.isPending ||
               deleteKeluargaJepang.isPending ||
               createKontakKeluarga.isPending ||
               updateKontakKeluarga.isPending ||
               deleteKontakKeluarga.isPending ||
               createAttachment.isPending ||
               updateAttachment.isPending ||
               deleteAttachment.isPending
  };
}