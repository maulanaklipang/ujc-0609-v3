
import { supabase } from '@/integrations/supabase/client';
import { DocumentTemplate, DocumentInstance, WorkflowStep, DocumentWorkflow } from '@/types/workflowDocument';

export class WorkflowDokumenService {
  // Template operations - Mock implementation for now
  static async getTemplates(): Promise<DocumentTemplate[]> {
    try {
      // Mock data - will be replaced when database tables are created
      return [
        {
          id: '1',
          title: 'Riwayat Hidup Peserta Magang',
          description: 'Template CV untuk peserta magang',
          template_content: '<html>CV Template</html>',
          template_type: 'html',
          variables: { nama: '', tanggal_lahir: '', alamat: '' },
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          order_index: 1
        }
      ];
    } catch (error) {
      console.error('Error fetching templates:', error);
      throw error;
    }
  }

  static async createTemplate(template: Omit<DocumentTemplate, 'id' | 'created_at' | 'updated_at'>): Promise<DocumentTemplate> {
    try {
      // Mock implementation
      const newTemplate: DocumentTemplate = {
        ...template,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      return newTemplate;
    } catch (error) {
      console.error('Error creating template:', error);
      throw error;
    }
  }

  // Document instance operations - Mock implementation
  static async getDocumentInstances(siswaId: string): Promise<DocumentInstance[]> {
    try {
      // Mock data
      return [
        {
          id: '1',
          siswa_magang_id: siswaId,
          template_id: '1',
          status: 'completed',
          generated_content: 'CV Content',
          file_url: '/document1.pdf',
          approved_at: '2024-01-10',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
    } catch (error) {
      console.error('Error fetching document instances:', error);
      throw error;
    }
  }

  static async createDocumentInstance(instance: Omit<DocumentInstance, 'id' | 'created_at' | 'updated_at'>): Promise<DocumentInstance> {
    try {
      // Mock implementation
      const newInstance: DocumentInstance = {
        ...instance,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      return newInstance;
    } catch (error) {
      console.error('Error creating document instance:', error);
      throw error;
    }
  }

  static async updateDocumentStatus(
    instanceId: string,
    status: string,
    notes?: string,
    approvedBy?: string
  ): Promise<DocumentInstance> {
    try {
      // Call RPC to update instance status and sync workflow
      const { data: rpcRes, error: rpcError } = await (supabase as any)
        .rpc('update_document_instance_status_and_workflow', {
          _document_instance_id: instanceId,
          _status: status,
          _notes: notes ?? null,
          _approved_by: approvedBy ?? null,
        });

      if (rpcError) throw rpcError;

      // Fetch the updated instance to return complete data
      const { data: di, error: fetchError } = await supabase
        .from('document_instances')
        .select('*')
        .eq('id', instanceId)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (!di) throw new Error('Updated document instance not found');

      return di as unknown as DocumentInstance;
    } catch (error) {
      console.error('Error updating document status:', error);
      throw error;
    }
  }

  // Workflow operations - Mock implementation
  static async getWorkflowProgress(siswaId: string): Promise<DocumentWorkflow[]> {
    try {
      // Mock data
      return [
        {
          id: '1',
          siswa_magang_id: siswaId,
          step_id: '1',
          status: 'completed',
          document_instance_id: '1',
          completed_at: '2024-01-10',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
    } catch (error) {
      console.error('Error fetching workflow progress:', error);
      throw error;
    }
  }

  static async initializeWorkflow(siswaId: string): Promise<void> {
    try {
      const { error } = await (supabase as any)
        .rpc('initialize_workflow_for_siswa', { _siswa_id: siswaId });
      if (error) throw error;
    } catch (error) {
      console.error('Error initializing workflow:', error);
      throw error;
    }
  }

  // File upload operations - Using existing attachments functionality
  static async uploadDocument(file: File, siswaId: string, stepId: string): Promise<string> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `workflow-documents/${siswaId}/${stepId}/${Date.now()}.${fileExt}`;

      // Use the correct storage bucket
      const { error: uploadError } = await supabase.storage
        .from('siswa-attachments')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('siswa-attachments')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  }

  // Delete document instance and unlink workflow, then remove file from storage
  static async deleteDocument(documentInstanceId: string): Promise<{ siswa_magang_id: string; step_id: string | null; file_url: string | null }> {
    try {
      const { data, error } = await (supabase as any)
        .rpc('delete_document_instance_and_unlink_workflow', {
          _document_instance_id: documentInstanceId
        });
      if (error) throw error;

      // Supabase may return an array of rows; normalize result
      const result = Array.isArray(data) ? data[0] : data;
      const fileUrl = result?.file_url as string | null;

      if (fileUrl) {
        const splitToken = '/object/public/siswa-attachments/';
        const idx = fileUrl.indexOf(splitToken);
        if (idx !== -1) {
          const path = fileUrl.substring(idx + splitToken.length);
          const { error: removeError } = await supabase.storage
            .from('siswa-attachments')
            .remove([path]);
          if (removeError) {
            console.warn('Storage remove warning:', removeError);
          }
        }
      }

      return result as any;
    } catch (err) {
      console.error('Error deleting document:', err);
      throw err;
    }
  }

  // Get workflow siswa data from real database
  static async getWorkflowSiswaList(): Promise<any[]> {
    try {
      const { data: siswaData, error } = await supabase
        .from('siswa_magang')
        .select(`
          id,
          status_magang,
          siswa!inner(
            id,
            nama,
            nik,
            email,
            telepon
          ),
          perusahaan(
            id,
            nama,
            kode
          ),
          program(
            id,
            nama,
            kode
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching siswa workflow data:', error);
        return [];
      }

      const { data: progressData } = await (supabase as any)
        .from('workflow_document_progress')
        .select('*');

      const progressMap = new Map<string, any>(
        (progressData || []).map((p: any) => [p.siswa_magang_id, p])
      );

      return (siswaData || []).map((siswa) => {
        const p = progressMap.get(siswa.id);
        const total = Number(p?.total_steps || 15);
        const completed = Number(p?.completed_steps || 0);
        const percentage = Math.round(Number(p?.progress_percentage || (total ? (completed / total) * 100 : 0)));
        const status =
          percentage >= 100 ? 'completed' :
          completed > 0 ? 'in_progress' : 'not_started';

        const getNama = (rel: any): string => Array.isArray(rel) ? (rel[0]?.nama ?? 'Unknown') : (rel?.nama ?? 'Unknown');

        return {
          id: siswa.id,
          nama: getNama(siswa.siswa),
          perusahaan: getNama(siswa.perusahaan),
          program: getNama(siswa.program),
          progress: percentage,
          totalDokumen: total,
          selesaiDokumen: completed,
          status,
          lastUpdated: p?.last_updated ? String(p.last_updated).split('T')[0] : new Date().toISOString().split('T')[0],
        };
      });
    } catch (error) {
      console.error('Error fetching workflow siswa data:', error);
      return [];
    }
  }

  // Statistics
  static async getWorkflowStats(): Promise<{
    totalSiswaMagang: number;
    dokumenSelesai: number;
    dokumenInProgress: number;
    dokumenBelumDikerjakan: number;
  }> {
    try {
      const { count: totalSiswaMagang } = await supabase
        .from('siswa_magang')
        .select('id', { count: 'exact', head: true });

      const { count: dokumenSelesai } = await supabase
        .from('document_workflows')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed');

      const { count: dokumenInProgress } = await supabase
        .from('document_workflows')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'in_progress');

      const { count: dokumenBelumDikerjakan } = await supabase
        .from('document_workflows')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');

      return {
        totalSiswaMagang: totalSiswaMagang || 0,
        dokumenSelesai: dokumenSelesai || 0,
        dokumenInProgress: dokumenInProgress || 0,
        dokumenBelumDikerjakan: dokumenBelumDikerjakan || 0
      };
    } catch (error) {
      console.error('Error fetching workflow stats:', error);
      return {
        totalSiswaMagang: 0,
        dokumenSelesai: 0,
        dokumenInProgress: 0,
        dokumenBelumDikerjakan: 0
      };
    }
  }
}
