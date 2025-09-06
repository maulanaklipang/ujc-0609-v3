import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { WorkflowDokumenService } from '@/services/workflowDokumenService';

export const useWorkflowOverview = () => {
  const queryClient = useQueryClient();

  const { data: siswaWorkflows, isLoading, error } = useQuery({
    queryKey: ['workflow-dokumen'],
    queryFn: () => WorkflowDokumenService.getWorkflowSiswaList(),
  });

  useEffect(() => {
    const channel = supabase
      .channel('workflow-overview-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'document_workflows' }, () => {
        queryClient.invalidateQueries({ queryKey: ['workflow-dokumen'] });
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'document_instances' }, () => {
        queryClient.invalidateQueries({ queryKey: ['workflow-dokumen'] });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return { siswaWorkflows, isLoading, error };
};
