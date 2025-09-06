
export interface SiswaMagang {
  id: string;
  siswa_id: string | null;
  kumiai_id: string | null;
  perusahaan_id: string | null;
  program_id: string | null;
  jenis_kerja_id: string | null;
  posisi_kerja_id: string | null;
  lpk_mitra_id: string | null;
  demografi_province_id: string | null;
  demografi_regency_id: string | null;
  lokasi: string | null;
  tanggal_mulai_kerja: string | null;
  tanggal_pulang_kerja: string | null;
  gaji: number | null;
  status_magang: string | null;
  avatar_url: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  // Join fields - Enhanced with complete siswa biodata
  siswa?: {
    id: string;
    nama: string;
    nik: string;
    email: string | null;
    telepon: string | null;
    tanggal_lahir?: string | null;
    tempat_lahir?: string | null;
    jenis_kelamin?: 'Laki-laki' | 'Perempuan' | null;
    foto_siswa?: string | null;
    alamat?: string | null;
    tinggi_badan?: number | null;
    berat_badan?: number | null;
    ukuran_sepatu?: number | null;
    golongan_darah?: string | null;
    status_pernikahan?: string | null;
    agama?: string | null;
    hobi?: string | null;
    visi?: string | null;
    target_gaji?: string | null;
    pengalaman_jepang?: string | null;
    skill_bahasa_jepang?: string | null;
    status?: 'Aktif' | 'Diterima' | 'Proses' | 'Ditolak';
    foto_url?: string | null;
    nama_sekolah?: string | null;
    tahun_masuk_sekolah?: number | null;
    tahun_lulus_sekolah?: number | null;
    jurusan?: string | null;
    umur?: number | null;
    mata_kanan?: string | null;
    mata_kiri?: string | null;
    ukuran_kepala?: number | null;
    ukuran_pinggang?: number | null;
    merokok_sekarang?: string | null;
    merokok_jepang?: string | null;
    minum_sake?: string | null;
    penggunaan_tangan?: string | null;
    buta_warna?: boolean | null;
    warna_buta?: string | null;
    bakat_khusus?: string | null;
    kelebihan?: string | null;
    kekurangan?: string | null;
    pengalaman?: string | null;
    minat?: string | null;
    tujuan_jepang?: string | null;
    target_menabung?: string | null;
    tanggal_masuk_lpk?: string | null;
    lama_belajar?: string | null;
    catatan?: string | null;
    is_available?: boolean | null;
    demografi_province_id?: string | null;
    demografi_regency_id?: string | null;
  };
  kumiai?: {
    id: string;
    nama: string;
    kode: string;
  };
  perusahaan?: {
    id: string;
    nama: string;
    kode: string;
  };
  program?: {
    id: string;
    nama: string;
    kode: string;
  };
  jenis_kerja?: {
    id: string;
    nama: string;
    kode: string;
  };
  posisi_kerja?: {
    id: string;
    posisi: string;
    kode: string;
  };
  lpk_mitra?: {
    id: string;
    nama_lpk: string;
    kode: string;
  };
  provinsi?: {
    id: string;
    nama: string;
    kode: string;
  };
  kabupaten?: {
    id: string;
    nama: string;
    kode: string;
  };
}

export type CreateSiswaMagangData = Omit<SiswaMagang, 'id' | 'created_at' | 'updated_at' | 'siswa' | 'kumiai' | 'perusahaan' | 'program' | 'jenis_kerja' | 'posisi_kerja' | 'lpk_mitra' | 'provinsi' | 'kabupaten'>;
export type UpdateSiswaMagangData = Partial<SiswaMagang> & { id: string };
