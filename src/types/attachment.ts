
export interface SiswaAttachment {
  id: string;
  siswa_id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  kategori: string;
  keterangan?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAttachmentData {
  siswa_id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  kategori: string;
  keterangan?: string;
}

export interface UpdateAttachmentData extends Partial<CreateAttachmentData> {
  id: string;
}

export const ATTACHMENT_CATEGORIES = [
  'Dokumen',
  'Sertifikat',
  'KTP',
  'Kartu Keluarga',
  'Ijazah',
  'Transkrip',
  'Paspor',
  'Foto',
  'Lainnya'
] as const;

export type AttachmentCategory = typeof ATTACHMENT_CATEGORIES[number];
