export interface PersetujuanInformasiPribadi {
  id: string;
  siswa_magang_id: string;
  nama_romawi: string;
  nama_kanji: string;
  jenis_kelamin: string;
  tanggal_lahir: string;
  kewarganegaraan: string;
  bahasa_ibu: string;
  alamat_sekarang: string;
  tahun: number;
  bulan: number;
  hari: number;
  persetujuan_penggunaan_data: boolean;
  persetujuan_penyimpanan_data: boolean;
  persetujuan_transfer_data: boolean;
  created_at: string;
  updated_at: string;
}

export interface PersetujuanInformasiFormData {
  persetujuan_informasi_pribadi: Partial<PersetujuanInformasiPribadi>;
}