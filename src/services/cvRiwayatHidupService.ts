import { supabase } from '@/integrations/supabase/client';
import { CVRiwayatHidup, CVPendidikan, CVPengalamanKerja, CVKeterampilan, CVPengalamanJepang, CVFormData } from '@/types/cvRiwayatHidup';

export class CVRiwayatHidupService {
  
  // Normalize payloads to avoid DB errors (e.g., empty string for timestamptz)
  private static sanitizePayload<T extends Record<string, any>>(obj: T | null | undefined): any {
    if (!obj) return obj as any;
    const copy: Record<string, any> = { ...obj };
    // remove system-managed columns
    delete copy.created_at;
    delete copy.updated_at;
    // convert empty strings to null so Supabase won't try to cast '' into timestamp/date
    Object.keys(copy).forEach((key) => {
      const val = copy[key];
      if (val === '') {
        copy[key] = null;
      }
    });
    return copy as T;
  }
  
  // Get CV by siswa_magang_id
  static async getCVBySiswaMagangId(siswaMagangId: string): Promise<CVFormData | null> {
    try {
      // Get main CV data
      const { data: cvData, error: cvError } = await supabase
        .from('cv_riwayat_hidup')
        .select('*')
        .eq('siswa_magang_id', siswaMagangId)
        .maybeSingle();

      if (cvError) throw cvError;
      
      if (!cvData) return null;

      // Get related data
      const [pendidikanData, pengalamanKerjaData, keterampilanData, pengalamanJepangData] = await Promise.all([
        this.getCVPendidikan(cvData.id),
        this.getCVPengalamanKerja(cvData.id),
        this.getCVKeterampilan(cvData.id),
        this.getCVPengalamanJepang(cvData.id)
      ]);

      return {
        cv_riwayat_hidup: cvData,
        cv_pendidikan: pendidikanData,
        cv_pengalaman_kerja: pengalamanKerjaData,
        cv_keterampilan: keterampilanData,
        cv_pengalaman_jepang: pengalamanJepangData || {}
      };
    } catch (error) {
      console.error('Error fetching CV data:', error);
      throw error;
    }
  }

  // Create or update CV
  static async saveCV(siswaMagangId: string, formData: CVFormData): Promise<CVRiwayatHidup> {
    try {
      // Create or update main CV record
      const cvData = {
        ...this.sanitizePayload(formData.cv_riwayat_hidup as any),
        siswa_magang_id: siswaMagangId
      };

      const { data: savedCV, error: cvError } = await supabase
        .from('cv_riwayat_hidup')
        .upsert(cvData)
        .select()
        .single();

      if (cvError) throw cvError;

      // Save related data
      await Promise.all([
        this.saveCVPendidikan(savedCV.id, formData.cv_pendidikan),
        this.saveCVPengalamanKerja(savedCV.id, formData.cv_pengalaman_kerja),
        this.saveCVKeterampilan(savedCV.id, formData.cv_keterampilan),
        this.saveCVPengalamanJepang(savedCV.id, formData.cv_pengalaman_jepang)
      ]);

      return savedCV;
    } catch (error) {
      console.error('Error saving CV:', error);
      throw error;
    }
  }

  // CV Pendidikan operations
  static async getCVPendidikan(cvId: string): Promise<CVPendidikan[]> {
    const { data, error } = await supabase
      .from('cv_pendidikan')
      .select('*')
      .eq('cv_riwayat_hidup_id', cvId)
      .order('jangka_waktu_dari', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  static async saveCVPendidikan(cvId: string, pendidikanList: CVPendidikan[]): Promise<void> {
    // Delete existing records
    await supabase
      .from('cv_pendidikan')
      .delete()
      .eq('cv_riwayat_hidup_id', cvId);

    // Insert new records
    if (pendidikanList.length > 0) {
      const cleaned = pendidikanList
        .filter((item) => {
          const nama = (item as any).nama_sekolah?.toString().trim();
          return Boolean(nama);
        })
        .map((item) => {
          const { id, created_at, updated_at, ...rest } = item as any;
          return {
            ...this.sanitizePayload(rest),
            cv_riwayat_hidup_id: cvId,
          };
        });

      if (cleaned.length > 0) {
        const { error } = await supabase
          .from('cv_pendidikan')
          .insert(cleaned);

        if (error) throw error;
      }
    }
  }

  // CV Pengalaman Kerja operations
  static async getCVPengalamanKerja(cvId: string): Promise<CVPengalamanKerja[]> {
    const { data, error } = await supabase
      .from('cv_pengalaman_kerja')
      .select('*')
      .eq('cv_riwayat_hidup_id', cvId)
      .order('jangka_waktu_dari', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  static async saveCVPengalamanKerja(cvId: string, pengalamanList: CVPengalamanKerja[]): Promise<void> {
    // Delete existing records
    await supabase
      .from('cv_pengalaman_kerja')
      .delete()
      .eq('cv_riwayat_hidup_id', cvId);

    // Insert new records
    if (pengalamanList.length > 0) {
      const cleaned = pengalamanList
        .filter((item) => {
          const nama = (item as any).nama_perusahaan?.toString().trim();
          const jenis = (item as any).jenis_pekerjaan?.toString().trim();
          const dari = (item as any).jangka_waktu_dari?.toString().trim();
          const sampai = (item as any).jangka_waktu_sampai?.toString().trim();
          return Boolean(nama || jenis || dari || sampai);
        })
        .map((item) => {
          const { id, created_at, updated_at, ...rest } = item as any;
          return {
            ...this.sanitizePayload(rest),
            cv_riwayat_hidup_id: cvId,
          };
        });

      if (cleaned.length > 0) {
        const { error } = await supabase
          .from('cv_pengalaman_kerja')
          .insert(cleaned);

        if (error) throw error;
      }
    }
  }

  // CV Keterampilan operations
  static async getCVKeterampilan(cvId: string): Promise<CVKeterampilan[]> {
    const { data, error } = await supabase
      .from('cv_keterampilan')
      .select('*')
      .eq('cv_riwayat_hidup_id', cvId);

    if (error) throw error;
    return data || [];
  }

  static async saveCVKeterampilan(cvId: string, keterampilanList: CVKeterampilan[]): Promise<void> {
    // Delete existing records
    await supabase
      .from('cv_keterampilan')
      .delete()
      .eq('cv_riwayat_hidup_id', cvId);

    // Insert new records
    if (keterampilanList.length > 0) {
      const cleaned = keterampilanList
        .filter((item) => {
          const jenisPekerjaan = (item as any).jenis_pekerjaan?.toString().trim();
          const jenisKerja = (item as any).jenis_kerja?.toString().trim();
          const pengalaman = Number((item as any).pengalaman_tahun || 0);
          const target = Number((item as any).target_tahun || 0);
          return Boolean(jenisPekerjaan || jenisKerja || pengalaman > 0 || target > 0);
        })
        .map((item) => {
          const { id, created_at, updated_at, ...rest } = item as any;
          return {
            ...this.sanitizePayload(rest),
            cv_riwayat_hidup_id: cvId,
          };
        });

      if (cleaned.length > 0) {
        const { error } = await supabase
          .from('cv_keterampilan')
          .insert(cleaned);

        if (error) throw error;
      }
    }
  }

  // CV Pengalaman Jepang operations
  static async getCVPengalamanJepang(cvId: string): Promise<CVPengalamanJepang | null> {
    const { data, error } = await supabase
      .from('cv_pengalaman_jepang')
      .select('*')
      .eq('cv_riwayat_hidup_id', cvId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  static async saveCVPengalamanJepang(cvId: string, pengalamanJepang: Partial<CVPengalamanJepang>): Promise<void> {
    if (!pengalamanJepang || Object.keys(pengalamanJepang).length === 0) return;

    const { id, created_at, updated_at, ...rest } = pengalamanJepang as any;

    const dataToSave = {
      ...this.sanitizePayload(rest),
      cv_riwayat_hidup_id: cvId
    };

    const { error } = await supabase
      .from('cv_pengalaman_jepang')
      .upsert(dataToSave);

    if (error) throw error;
  }

  // Delete CV and all related data
  static async deleteCV(cvId: string): Promise<void> {
    const { error } = await supabase
      .from('cv_riwayat_hidup')
      .delete()
      .eq('id', cvId);

    if (error) throw error;
  }
}