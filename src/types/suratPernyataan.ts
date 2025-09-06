export interface SuratPernyataanPemagang {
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
  created_at: string;
  updated_at: string;
}

export interface SuratPernyataanFormData {
  surat_pernyataan_pemagang: Partial<SuratPernyataanPemagang>;
}