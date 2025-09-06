// Types for CV Riwayat Hidup form based on Japanese template
export interface CVRiwayatHidup {
  id: string;
  siswa_magang_id: string;
  
  // Personal Information (Section 1-6)
  nama_romawi: string;
  nama_kanji: string;
  jenis_kelamin: string;
  tanggal_lahir: string;
  kewarganegaraan: string;
  bahasa_ibu: string;
  alamat_sekarang: string;
  
  // Document date fields
  tanggal_dibuat: string;
  tahun: number;
  bulan: number;
  hari: number;
  
  created_at: string;
  updated_at: string;
}

export interface CVPendidikan {
  id: string;
  cv_riwayat_hidup_id: string;
  jangka_waktu_dari: string;
  jangka_waktu_sampai: string;
  nama_sekolah: string;
  tingkat_sekolah: string; // 小学校, 中学校, 高校, 大学
  created_at: string;
  updated_at: string;
}

export interface CVPengalamanKerja {
  id: string;
  cv_riwayat_hidup_id: string;
  jangka_waktu_dari: string;
  jangka_waktu_sampai: string;
  nama_perusahaan: string;
  jenis_pekerjaan: string;
  created_at: string;
  updated_at: string;
}

export interface CVKeterampilan {
  id: string;
  cv_riwayat_hidup_id: string;
  jenis_pekerjaan: string;
  pengalaman_tahun: number;
  jenis_kerja: string;
  target_tahun: number;
  created_at: string;
  updated_at: string;
}

export interface CVPengalamanJepang {
  id: string;
  cv_riwayat_hidup_id: string;
  pernah_ke_jepang: boolean;
  status_tinggal: string;
  jika_pernah_bekerja: boolean;
  masa_pulang_dari: string;
  masa_pulang_sampai: string;
  masa_bekerja_dari: string;
  masa_bekerja_sampai: string;
  
  // Technical skills classification
  tipe_perusahaan_a: boolean; // 第1号企業単独型技能実習
  tipe_perusahaan_b: boolean; // 第2号企業単独型技能実習
  tipe_perusahaan_c: boolean; // 第3号企業単独型技能実習
  tipe_lembaga_d: boolean;    // 第1号団体管理型技能実習
  tipe_lembaga_e: boolean;    // 第2号団体管理型技能実習
  tipe_lembaga_f: boolean;    // 第3号団体管理型技能実習
  
  sertifikat_eligibilitas: boolean;
  
  created_at: string;
  updated_at: string;
}

export interface CVFormData {
  cv_riwayat_hidup: Partial<CVRiwayatHidup>;
  cv_pendidikan: CVPendidikan[];
  cv_pengalaman_kerja: CVPengalamanKerja[];
  cv_keterampilan: CVKeterampilan[];
  cv_pengalaman_jepang: Partial<CVPengalamanJepang>;
}