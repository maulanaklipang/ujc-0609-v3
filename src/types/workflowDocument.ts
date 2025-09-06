export interface DocumentTemplate {
  id: string;
  title: string;
  description?: string;
  template_content: string;
  template_type: 'html' | 'docx' | 'pdf';
  variables: Record<string, any>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  order_index: number;
}

export interface DocumentInstance {
  id: string;
  siswa_magang_id: string;
  template_id: string;
  status: 'draft' | 'in_review' | 'approved' | 'rejected' | 'completed';
  generated_content?: string;
  file_url?: string;
  notes?: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  template?: DocumentTemplate;
  siswa_magang?: any;
}

export interface WorkflowStep {
  id: string;
  title: string;
  description?: string;
  order_index: number;
  is_required: boolean;
  template_id?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DocumentWorkflow {
  id: string;
  siswa_magang_id: string;
  step_id: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  document_instance_id?: string;
  started_at?: string;
  completed_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  step?: WorkflowStep;
  document_instance?: DocumentInstance;
}

export const WORKFLOW_STEPS = [
  { id: '1', title: 'Riwayat Hidup Peserta Magang', order: 1, required: true },
  { id: '2', title: 'Surat Pernyataan Pemagang Kepada Perusahaan Penerima', order: 2, required: true },
  { id: '3', title: 'Brosur Sending Organization dan Company Profile', order: 3, required: true },
  { id: '4', title: 'Persetujuan Penanganan Informasi Pribadi', order: 4, required: true },
  { id: '5', title: 'Surat Pernyataan Peserta Magang', order: 5, required: true },
  { id: '6', title: 'Pernyataan Biaya Persiapan Pemagangan', order: 6, required: true },
  { id: '7', title: 'Surat Rekomendasi', order: 7, required: true },
  { id: '8', title: 'Hakenjou dari Perusahaan Asal', order: 8, required: true },
  { id: '9', title: 'Akte Kelahiran', order: 9, required: true },
  { id: '10', title: 'Kartu Keluarga', order: 10, required: true },
  { id: '11', title: 'Laporan Akhir Pelatihan', order: 11, required: true },
  { id: '12', title: 'Jadwal Pembelajaran Sebelum Masuk Jepang', order: 12, required: true },
  { id: '13', title: 'Jadwal Rencana Masuk Jepang', order: 13, required: true },
  { id: '14', title: 'Surat Perjanjian Mediasi Praktek Keterampilan', order: 14, required: true },
  { id: '15', title: 'Surat Janji', order: 15, required: true },
];