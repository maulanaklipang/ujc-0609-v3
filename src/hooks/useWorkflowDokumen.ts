
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useWorkflowDokumen = () => {
  const queryClient = useQueryClient();

  // Query for all siswa magang with workflow status
  const { data: siswaWorkflows, isLoading, error } = useQuery({
    queryKey: ['workflow-dokumen'],
    queryFn: async () => {
      const { WorkflowDokumenService } = await import('@/services/workflowDokumenService');
      return WorkflowDokumenService.getWorkflowSiswaList();
    }
  });

  // Query for detailed workflow of specific siswa
  const useWorkflowDetail = (siswaId: string) => {
    return useQuery({
      queryKey: ['workflow-detail', siswaId],
      queryFn: async () => {
        const { data: siswaData, error: siswaError } = await supabase
          .from('siswa_magang')
          .select(`
            id,
            status_magang,
            siswa!inner(
              id,
              nama,
              nik,
              email
            ),
            perusahaan(
              nama
            ),
            program(
              nama
            )
          `)
          .eq('id', siswaId)
          .maybeSingle();

        if (siswaError) {
          console.error('Error fetching siswa detail:', siswaError);
          throw siswaError;
        }
        if (!siswaData) {
          throw new Error('Siswa not found');
        }

        const { data: docs, error: docsError } = await (supabase as any)
          .from('workflow_document_status_details')
          .select('*')
          .eq('siswa_magang_id', siswaId)
          .order('order_index', { ascending: true });

        if (docsError) {
          console.error('Error fetching workflow details:', docsError);
          throw docsError;
        }

        const documents = (docs || []).map((d: any) => ({
          stepId: d.step_id as string,
          title: d.title as string,
          order: Number(d.order_index),
          is_required: !!d.is_required,
          status: String(d.status),
          fileUrl: d.file_url as string | null,
          documentInstanceId: d.document_instance_id as string | null,
          approvedAt: d.approved_at ? String(d.approved_at).split('T')[0] : undefined
        }));

        const total = documents.length;
        const completed = documents.filter((d: any) => d.status === 'completed').length;
        const progress = total ? Math.round((completed / total) * 100) : 0;

        const getNama = (rel: any): string =>
          Array.isArray(rel) ? (rel[0]?.nama ?? 'Unknown') : (rel?.nama ?? 'Unknown');

        return {
          siswa: {
            id: siswaData.id,
            nama: getNama(siswaData.siswa),
            perusahaan: getNama(siswaData.perusahaan),
            program: getNama(siswaData.program),
            progress
          },
          documents
        };
      },
      enabled: !!siswaId
    });
  };

  // Mutation for uploading document (real implementation)
  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ siswaId, stepId, file }: { siswaId: string; stepId: string; file: File }) => {
      console.log('Uploading document:', { siswaId, stepId, fileName: file.name });

      // 1) Upload file to storage via service (keeps path convention)
      const { WorkflowDokumenService } = await import('@/services/workflowDokumenService');
      const fileUrl = await WorkflowDokumenService.uploadDocument(file, siswaId, stepId);

      // 2) Create instance & link to workflow atomically using RPC
      const { data: instanceId, error: rpcError } = await (supabase as any)
        .rpc('create_document_instance_and_link_workflow', {
          _siswa_magang_id: siswaId,
          _step_id: stepId,
          _template_id: null,
          _status: 'in_review',
          _file_url: fileUrl,
          _generated_content: null
        });

      if (rpcError) {
        console.error('RPC create_document_instance_and_link_workflow error:', rpcError);
        throw rpcError;
      }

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
    }
  });

  // Mutation for deleting document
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
    }
  });

  // Mutation for updating document status (kept as mock for now)
  const updateDocumentStatusMutation = useMutation({
    mutationFn: async ({ documentId, status, notes }: { documentId: string; status: string; notes?: string }) => {
      console.log('Updating document status:', { documentId, status, notes });
      return { success: true };
    },
    onSuccess: () => {
      toast.success('Status dokumen berhasil diupdate');
      queryClient.invalidateQueries({ queryKey: ['workflow-dokumen'] });
    },
    onError: (error) => {
      toast.error('Gagal mengupdate status dokumen');
      console.error('Update status error:', error);
    }
  });

  return {
    siswaWorkflows,
    isLoading,
    error,
    useWorkflowDetail,
    uploadDocument: uploadDocumentMutation.mutate,
    deleteDocument: deleteDocumentMutation.mutate,
    updateDocumentStatus: updateDocumentStatusMutation.mutate,
    isUploading: uploadDocumentMutation.isPending,
    isDeleting: deleteDocumentMutation.isPending,
    isUpdating: updateDocumentStatusMutation.isPending
  };
};
