
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { SiswaAttachment, CreateAttachmentData, UpdateAttachmentData } from '@/types/attachment';

const ATTACHMENTS_QUERY_KEY = 'siswa-attachments';

export function useSiswaAttachments(siswaId?: string) {
  const queryClient = useQueryClient();

  const { data: attachments, isLoading, error, refetch } = useQuery({
    queryKey: [ATTACHMENTS_QUERY_KEY, siswaId],
    queryFn: async () => {
      if (!siswaId) return [];
      
      console.log('Fetching attachments for siswa:', siswaId);
      
      const { data, error } = await supabase
        .from('siswa_attachments')
        .select('*')
        .eq('siswa_id', siswaId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching attachments:', error);
        throw error;
      }

      console.log('Attachments fetched successfully:', data?.length || 0);
      return data as SiswaAttachment[];
    },
    enabled: !!siswaId,
  });

  const createAttachment = useMutation({
    mutationFn: async (data: CreateAttachmentData) => {
      console.log('Creating attachment:', data);
      
      const { data: result, error } = await supabase
        .from('siswa_attachments')
        .insert([data])
        .select()
        .single();

      if (error) {
        console.error('Error creating attachment:', error);
        throw error;
      }

      console.log('Attachment created successfully:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ATTACHMENTS_QUERY_KEY] });
      toast.success('File berhasil diunggah');
    },
    onError: (error) => {
      console.error('Error creating attachment:', error);
      toast.error('Gagal mengunggah file');
    },
  });

  const updateAttachment = useMutation({
    mutationFn: async ({ id, ...data }: UpdateAttachmentData) => {
      console.log('Updating attachment:', id, data);
      
      const { data: result, error } = await supabase
        .from('siswa_attachments')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Error updating attachment:', error);
        throw error;
      }

      console.log('Attachment updated successfully:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ATTACHMENTS_QUERY_KEY] });
      toast.success('File berhasil diperbarui');
    },
    onError: (error) => {
      console.error('Error updating attachment:', error);
      toast.error('Gagal memperbarui file');
    },
  });

  const deleteAttachment = useMutation({
    mutationFn: async (id: string) => {
      console.log('Deleting attachment:', id);
      
      // First get the file info to delete from storage
      const { data: attachment } = await supabase
        .from('siswa_attachments')
        .select('file_url')
        .eq('id', id)
        .single();

      if (attachment?.file_url) {
        // Extract file path from URL
        const filePath = attachment.file_url.split('/siswa-attachments/')[1];
        if (filePath) {
          await supabase.storage
            .from('siswa-attachments')
            .remove([filePath]);
        }
      }

      const { error } = await supabase
        .from('siswa_attachments')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting attachment:', error);
        throw error;
      }

      console.log('Attachment deleted successfully');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ATTACHMENTS_QUERY_KEY] });
      toast.success('File berhasil dihapus');
    },
    onError: (error) => {
      console.error('Error deleting attachment:', error);
      toast.error('Gagal menghapus file');
    },
  });

  return {
    attachments: attachments || [],
    isLoading,
    error,
    refetch,
    createAttachment: createAttachment.mutate,
    updateAttachment: updateAttachment.mutate,
    deleteAttachment: deleteAttachment.mutate,
    isCreating: createAttachment.isPending,
    isUpdating: updateAttachment.isPending,
    isDeleting: deleteAttachment.isPending,
  };
}

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);

  const uploadFile = async (file: File, siswaId: string): Promise<string> => {
    setUploading(true);
    
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${siswaId}_${Date.now()}.${fileExt}`;
      const filePath = `${siswaId}/${fileName}`;

      console.log('Uploading file:', { fileName, filePath, size: file.size });

      const { data, error } = await supabase.storage
        .from('siswa-attachments')
        .upload(filePath, file);

      if (error) {
        console.error('Upload error:', error);
        throw error;
      }

      console.log('File uploaded successfully:', data);

      const { data: { publicUrl } } = supabase.storage
        .from('siswa-attachments')
        .getPublicUrl(filePath);

      return publicUrl;
    } finally {
      setUploading(false);
    }
  };

  return {
    uploadFile,
    uploading,
  };
}
