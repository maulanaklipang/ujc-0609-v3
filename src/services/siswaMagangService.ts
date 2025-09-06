import { supabase } from '@/integrations/supabase/client';
import type { SiswaMagang, CreateSiswaMagangData, UpdateSiswaMagangData } from '@/types/siswaMagang';
import { handleServiceError } from '@/utils/authErrorHandler';

// Optimized query with pagination support
const getSelectQuery = (offset = 0, limit = 50) => `
  *,
  siswa!siswa_magang_siswa_id_fkey (
    id, nama, nik, email, telepon, status, foto_url
  ),
  kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
  perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
  program!siswa_magang_program_id_fkey (id, nama, kode),
  jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
  posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
  lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode)
`;

// Lightweight query for stats only
const STATS_QUERY = `id, status_magang, created_at`;

export const siswaMagangService = {
  // Optimized fetchAll with pagination
  async fetchAll(options?: { 
    offset?: number; 
    limit?: number; 
    search?: string;
    statusFilter?: string;
    programFilter?: string;
    kumiaiFilter?: string;
  }): Promise<{ data: SiswaMagang[]; count: number; hasMore: boolean }> {
    console.log('SiswaMagangService: Starting optimized fetchAll...', options);
    
    const { offset = 0, limit = 50, search, statusFilter, programFilter, kumiaiFilter } = options || {};
    
    try {
      let query = supabase
        .from('siswa_magang')
        .select(`
          *,
          siswa!siswa_magang_siswa_id_fkey (
            id, nama, nik, email, telepon, status, foto_url
          ),
          kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
          perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
          program!siswa_magang_program_id_fkey (id, nama, kode),
          jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
          posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
          lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode)
        `, { count: 'exact' });

      // Apply filters server-side
      if (search) {
        query = query.or(`siswa.nama.ilike.%${search}%, lokasi.ilike.%${search}%, siswa.nik.ilike.%${search}%`);
      }

      if (statusFilter) {
        query = query.eq('status_magang', statusFilter);
      }

      if (programFilter) {
        query = query.eq('program_id', programFilter);
      }

      if (kumiaiFilter) {
        query = query.eq('kumiai_id', kumiaiFilter);
      }

      // Apply pagination
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;
      
      if (error) {
        console.error('SiswaMagangService: Database error:', error);
        throw new Error(`Database query failed: ${error.message}`);
      }
      
      console.log('SiswaMagangService: Fetched', data?.length || 0, 'of', count, 'total records');
      
      if (!data) {
        return { data: [], count: 0, hasMore: false };
      }

      // Optimized data processing
      const processedData = data.map(item => ({
        ...item,
        siswa: item.siswa || { 
          id: item.siswa_id || '', 
          nama: 'Data Siswa Tidak Tersedia', 
          nik: '-', 
          email: '', 
          telepon: '', 
          status: 'Unknown' 
        },
        kumiai: item.kumiai || { id: '', nama: '-', kode: '-' },
        perusahaan: item.perusahaan || { id: '', nama: '-', kode: '-' },
        program: item.program || { id: '', nama: '-', kode: '-' },
        jenis_kerja: item.jenis_kerja || { id: '', nama: '-', kode: '-' },
        posisi_kerja: item.posisi_kerja || { id: '', posisi: '-', kode: '-' },
        lpk_mitra: item.lpk_mitra || { id: '', nama_lpk: '-', kode: '-' },
      }));
      
      const hasMore = count ? offset + limit < count : false;
      
      return {
        data: processedData as SiswaMagang[],
        count: count || 0,
        hasMore
      };
      
    } catch (error) {
      console.error('SiswaMagangService: Fatal error in fetchAll:', error);
      throw new Error(`Failed to load siswa magang data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  // Lightweight stats fetch
  async fetchStats(): Promise<{ total: number; aktif: number; selesai: number; cuti: number; dipulangkan: number }> {
    console.log('SiswaMagangService: Fetching stats...');
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select('status_magang');
      
      if (error) {
        console.error('SiswaMagangService: Stats error:', error);
        throw new Error(`Failed to fetch stats: ${error.message}`);
      }

      if (!data) {
        return { total: 0, aktif: 0, selesai: 0, cuti: 0, dipulangkan: 0 };
      }

      const stats = data.reduce((acc, item) => {
        acc.total++;
        switch (item.status_magang) {
          case 'Aktif':
            acc.aktif++;
            break;
          case 'Selesai':
            acc.selesai++;
            break;
          case 'Cuti':
            acc.cuti++;
            break;
          case 'Dipulangkan':
            acc.dipulangkan++;
            break;
        }
        return acc;
      }, { total: 0, aktif: 0, selesai: 0, cuti: 0, dipulangkan: 0 });

      console.log('SiswaMagangService: Stats fetched successfully:', stats);
      return stats;
      
    } catch (error) {
      console.error('SiswaMagangService: Stats fetch error:', error);
      throw error;
    }
  },

  // Legacy method for backward compatibility
  async fetchAllLegacy(): Promise<SiswaMagang[]> {
    const result = await this.fetchAll({ limit: 1000 });
    return result.data;
  },

  async fetchById(id: string): Promise<SiswaMagang | null> {
    console.log('Fetching siswa magang by ID:', id);
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .select(`
          *,
          siswa!siswa_magang_siswa_id_fkey (
            id, nama, nik, email, telepon, status,
            tanggal_lahir, tempat_lahir, jenis_kelamin, foto_siswa, alamat,
            tinggi_badan, berat_badan, ukuran_sepatu, golongan_darah,
            status_pernikahan, agama, hobi, visi, target_gaji,
            pengalaman_jepang, skill_bahasa_jepang, foto_url,
            nama_sekolah, tahun_masuk_sekolah, tahun_lulus_sekolah, jurusan, umur,
            mata_kanan, mata_kiri, ukuran_kepala, ukuran_pinggang,
            merokok_sekarang, merokok_jepang, minum_sake, penggunaan_tangan,
            buta_warna, warna_buta, bakat_khusus, kelebihan, kekurangan,
            pengalaman, minat, tujuan_jepang, target_menabung,
            tanggal_masuk_lpk, lama_belajar, catatan, is_available,
            demografi_province_id, demografi_regency_id
          ),
          kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
          perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
          program!siswa_magang_program_id_fkey (id, nama, kode),
          jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
          posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
          lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode),
          provinsi:demografi_provinces!siswa_magang_demografi_province_id_fkey (id, nama, kode),
          kabupaten:demografi_regencies!siswa_magang_demografi_regency_id_fkey (id, nama, kode)
        `)
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log('No siswa magang found with ID:', id);
          return null;
        }
        console.error('Error fetching siswa magang by ID:', error);
        throw new Error(`Failed to fetch siswa magang: ${error.message}`);
      }
      
      console.log('Siswa magang fetched by ID successfully:', data);
      return {
        ...data,
        siswa: data.siswa || { id: null, nama: 'Data Siswa Tidak Ditemukan', nik: '-', email: '', telepon: '' }
      } as unknown as SiswaMagang;
    } catch (err) {
      console.error('Query error:', err);
      throw err;
    }
  },

  async create(newSiswaMagang: CreateSiswaMagangData): Promise<SiswaMagang> {
    console.log('Creating siswa magang with data:', newSiswaMagang);
    
    if (!newSiswaMagang.siswa_id) {
      throw new Error('Siswa ID is required');
    }

    // Validate required fields before database insertion
    if (!newSiswaMagang.demografi_province_id) {
      throw new Error('Provinsi wajib dipilih untuk siswa magang');
    }
    
    if (!newSiswaMagang.lokasi || newSiswaMagang.lokasi.trim() === '') {
      throw new Error('Lokasi kerja wajib diisi');
    }

    // Clean and validate data before insertion - ensure all fields match database schema
    const cleanData = {
      siswa_id: newSiswaMagang.siswa_id,
      kumiai_id: newSiswaMagang.kumiai_id || null,
      perusahaan_id: newSiswaMagang.perusahaan_id || null,
      program_id: newSiswaMagang.program_id || null,
      jenis_kerja_id: newSiswaMagang.jenis_kerja_id || null,
      posisi_kerja_id: newSiswaMagang.posisi_kerja_id || null,
      lpk_mitra_id: newSiswaMagang.lpk_mitra_id || null,
      demografi_province_id: newSiswaMagang.demografi_province_id,
      demografi_regency_id: newSiswaMagang.demografi_regency_id || null,
      lokasi: newSiswaMagang.lokasi.trim(),
      tanggal_mulai_kerja: newSiswaMagang.tanggal_mulai_kerja || null,
      tanggal_pulang_kerja: newSiswaMagang.tanggal_pulang_kerja || null,
      gaji: newSiswaMagang.gaji || null,
      status_magang: newSiswaMagang.status_magang || 'Aktif',
      avatar_url: newSiswaMagang.avatar_url || null,
    };

    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .insert([cleanData])
        .select(`
          *,
          siswa!siswa_magang_siswa_id_fkey (
            id, nama, nik, email, telepon, status
          ),
          kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
          perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
          program!siswa_magang_program_id_fkey (id, nama, kode),
          jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
          posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
          lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode)
        `)
        .single();
      
      if (error) {
        console.error('Error creating siswa magang:', error);
        throw new Error(`Failed to create siswa magang: ${error.message}`);
      }
      
      console.log('Siswa magang created successfully:', data);
      return data as unknown as SiswaMagang;
    } catch (err) {
      console.error('Create mutation error:', err);
      throw err;
    }
  },

  async update({ id, ...updates }: UpdateSiswaMagangData): Promise<SiswaMagang> {
    console.log('Updating siswa magang:', id, updates);
    
    if (!id) {
      throw new Error('ID is required for update');
    }
    
    try {
      // Remove computed and nested fields from updates
      const { created_at, updated_at, siswa, kumiai, perusahaan, program, jenis_kerja, posisi_kerja, lpk_mitra, provinsi, kabupaten, ...updateData } = updates;
      
      // Clean update data - convert empty strings to null and ensure field consistency
      const cleanUpdateData = Object.fromEntries(
        Object.entries(updateData).map(([key, value]) => [
          key, 
          value === '' ? null : value
        ])
      );

      const { data, error } = await supabase
        .from('siswa_magang')
        .update(cleanUpdateData)
        .eq('id', id)
        .select(`
          *,
          siswa!siswa_magang_siswa_id_fkey (
            id, nama, nik, email, telepon, status
          ),
          kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
          perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
          program!siswa_magang_program_id_fkey (id, nama, kode),
          jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
          posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
          lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode)
        `)
        .single();
      
      if (error) {
        console.error('Error updating siswa magang:', error);
        throw new Error(`Failed to update siswa magang: ${error.message}`);
      }
      
      console.log('Siswa magang updated successfully:', data);
      return data as unknown as SiswaMagang;
    } catch (err) {
      console.error('Update mutation error:', err);
      throw err;
    }
  },

  async delete(id: string): Promise<string> {
    console.log('Deleting siswa magang:', id);
    
    if (!id) {
      throw new Error('ID is required for delete');
    }
    
    try {
      const { error } = await supabase
        .from('siswa_magang')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting siswa magang:', error);
        throw new Error(`Failed to delete siswa magang: ${error.message}`);
      }
      
      console.log('Siswa magang deleted successfully:', id);
      return id;
    } catch (err) {
      console.error('Delete mutation error:', err);
      throw err;
    }
  },

  async updateStatus(id: string, status: string): Promise<SiswaMagang> {
    console.log('Updating siswa magang status:', id, status);
    
    if (!id || !status) {
      throw new Error('ID and status are required');
    }
    
    try {
      const { data, error } = await supabase
        .from('siswa_magang')
        .update({ status_magang: status })
        .eq('id', id)
        .select(`
          *,
          siswa!siswa_magang_siswa_id_fkey (
            id, nama, nik, email, telepon, status
          ),
          kumiai!siswa_magang_kumiai_id_fkey (id, nama, kode),
          perusahaan!siswa_magang_perusahaan_id_fkey (id, nama, kode),
          program!siswa_magang_program_id_fkey (id, nama, kode),
          jenis_kerja!siswa_magang_jenis_kerja_id_fkey (id, nama, kode),
          posisi_kerja!siswa_magang_posisi_kerja_id_fkey (id, posisi, kode),
          lpk_mitra!siswa_magang_lpk_mitra_id_fkey (id, nama_lpk, kode)
        `)
        .single();
      
      if (error) {
        console.error('Error updating siswa magang status:', error);
        throw new Error(`Failed to update siswa magang status: ${error.message}`);
      }
      
      console.log('Siswa magang status updated successfully:', data);
      return data as unknown as SiswaMagang;
    } catch (err) {
      console.error('Status update error:', err);
      throw err;
    }
  },

  // Real-time subscription setup with proper cleanup
  setupRealtimeSubscription(callback: (payload: any) => void) {
    console.log('Setting up real-time subscription for siswa_magang');
    
    const channel = supabase
      .channel('siswa_magang_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'siswa_magang'
        },
        (payload) => {
          console.log('Real-time update received:', payload);
          callback(payload);
        }
      )
      .subscribe();

    return () => {
      console.log('Cleaning up real-time subscription');
      supabase.removeChannel(channel);
    };
  }
};