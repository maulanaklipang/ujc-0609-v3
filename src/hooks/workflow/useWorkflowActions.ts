import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useWorkflowActions = () => {
  const queryClient = useQueryClient();

  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ siswaId, stepId, file }: { siswaId: string; stepId: string; file: File }) => {
      const { WorkflowDokumenService } = await import('@/services/workflowDokumenService');
      const fileUrl = await WorkflowDokumenService.uploadDocument(file, siswaId, stepId);

      const { data: instanceId, error: rpcError } = await (supabase as any)
        .rpc('create_document_instance_and_link_workflow', {
          _siswa_magang_id: siswaId,
          _step_id: stepId,
          _template_id: null,
          _status: 'in_review',
          _file_url: fileUrl,
          _generated_content: null,
        });

      if (rpcError) throw rpcError;
      return { success: true, fileUrl, documentInstanceId: instanceId };
    },
    onSuccess: (_data, variables) => {
      toast.success('Dokumen berhasil diupload');
      queryClient.invalidateQueries({ queryKey: ['workflow-dokumen'] });
      if (variables?.siswaId) {
        queryClient.invalidateQueries({ queryKey: ['workflow-detail', variables.siswaId] });
      }
    },
    onError: (error) => {
      toast.error('Gagal mengupload dokumen');
      console.error('Upload error:', error);
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async ({ documentInstanceId }: { documentInstanceId: string; siswaId?: string }) => {
      const { WorkflowDokumenService } = await import('@/services/workflowDokumenService');
      return WorkflowDokumenService.deleteDocument(documentInstanceId);
    },
    onSuccess: (_res, variables) => {
      toast.success('Dokumen berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['workflow-dokumen'] });
      if ((variables as any)?.siswaId) {
        queryClient.invalidateQueries({ queryKey: ['workflow-detail', (variables as any).siswaId] });
      }
    },
    onError: (error) => {
      toast.error('Gagal menghapus dokumen');
      console.error('Delete document error:', error);
    },
  });

  const updateDocumentStatusMutation = useMutation({
    mutationFn: async ({ documentId, status, notes, siswaId, approvedBy }: { documentId: string; status: string; notes?: string; siswaId?: string; approvedBy?: string }) => {
      const { WorkflowDokumenService } = await import('@/services/workflowDokumenService');
      return WorkflowDokumenService.updateDocumentStatus(documentId, status, notes, approvedBy);
    },
    onSuccess: (_data, variables) => {
      toast.success('Status dokumen berhasil diupdate');
      queryClient.invalidateQueries({ queryKey: ['workflow-dokumen'] });
      if ((variables as any)?.siswaId) {
        queryClient.invalidateQueries({ queryKey: ['workflow-detail', (variables as any).siswaId] });
      }
    },
    onError: (error) => {
      toast.error('Gagal mengupdate status dokumen');
      console.error('Update status error:', error);
    },
  });

  return {
    uploadDocument: uploadDocumentMutation.mutate,
    isUploading: uploadDocumentMutation.isPending,
    deleteDocument: deleteDocumentMutation.mutate,
    isDeleting: deleteDocumentMutation.isPending,
    updateDocumentStatus: updateDocumentStatusMutation.mutate,
    isUpdating: updateDocumentStatusMutation.isPending,
  };
};
