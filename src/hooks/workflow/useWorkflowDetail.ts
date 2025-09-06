import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const useWorkflowDetail = (siswaId: string) => {
  const queryClient = useQueryClient();

  const query = useQuery({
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

      if (siswaError) throw siswaError;
      if (!siswaData) throw new Error('Siswa not found');

      const { data: docs, error: docsError } = await (supabase as any)
        .from('workflow_document_status_details')
        .select('*')
        .eq('siswa_magang_id', siswaId)
        .order('order_index', { ascending: true });

      if (docsError) throw docsError;

      const documents = (docs || []).map((d: any) => ({
        stepId: d.step_id as string,
        title: d.title as string,
        order: Number(d.order_index),
        is_required: !!d.is_required,
        status: String(d.status),
        fileUrl: d.file_url as string | null,
        documentInstanceId: d.document_instance_id as string | null,
        approvedAt: d.approved_at ? String(d.approved_at).split('T')[0] : undefined,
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
          progress,
        },
        documents,
      };
    },
    enabled: !!siswaId,
  });

  useEffect(() => {
    if (!siswaId) return;

    const channel = supabase
      .channel(`workflow-detail-${siswaId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'document_workflows', filter: `siswa_magang_id=eq.${siswaId}` },
        () => queryClient.invalidateQueries({ queryKey: ['workflow-detail', siswaId] })
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'document_instances', filter: `siswa_magang_id=eq.${siswaId}` },
        () => queryClient.invalidateQueries({ queryKey: ['workflow-detail', siswaId] })
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [siswaId, queryClient]);

  return query;
};
