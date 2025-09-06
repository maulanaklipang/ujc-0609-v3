
import { supabase } from '@/integrations/supabase/client';
import type { Siswa } from '@/hooks/siswa/types';
import { handleServiceError } from '@/utils/authErrorHandler';

export const siswaService = {
  async fetchAll(): Promise<Siswa[]> {
    console.log('Fetching siswa data...');
    
    const { data, error } = await supabase
      .from('siswa')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      handleServiceError(error, 'fetch siswa');
    }

    console.log('Siswa data fetched successfully:', data?.length || 0, 'records');
    return data as Siswa[];
  },

  async fetchAvailableForMagang(): Promise<Siswa[]> {
    console.log('Fetching available siswa for magang...');
    
    // Get siswa IDs that are already in siswa_magang - ensure proper synchronization
    const { data: existingMagang, error: magangError } = await supabase
      .from('siswa_magang')
      .select('siswa_id')
      .not('siswa_id', 'is', null);

    if (magangError) {
      handleServiceError(magangError, 'fetch existing siswa_magang');
    }

    const existingSiswaIds = existingMagang?.map(item => item.siswa_id).filter(Boolean) || [];
    console.log('Existing siswa in magang:', existingSiswaIds.length);

    // Fetch siswa that are not in siswa_magang and are available
    let query = supabase
      .from('siswa')
      .select('*')
      .eq('is_available', true)
      .order('nama', { ascending: true });

    // If there are existing siswa in magang, exclude them
    if (existingSiswaIds.length > 0) {
      query = query.not('id', 'in', `(${existingSiswaIds.map(id => `"${id}"`).join(',')})`);
    }

    const { data, error } = await query;

    if (error) {
      handleServiceError(error, 'fetch available siswa');
    }

    console.log('Available siswa for magang fetched successfully:', data?.length || 0, 'records');
    return data as Siswa[];
  },

  async fetchById(id: string): Promise<Siswa | null> {
    if (!id) return null;
    
    const { data, error } = await supabase
      .from('siswa')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Failed to fetch siswa: ${error.message}`);
    }

    return data as Siswa;
  },

  async create(newSiswa: Omit<Siswa, 'id' | 'created_at' | 'updated_at'>): Promise<Siswa> {
    console.log('Creating siswa with data:', newSiswa);
    
    // Ensure all fields are properly formatted for database insertion
    const formattedData = {
      ...newSiswa,
      // Convert empty strings to null for optional fields
      tanggal_lahir: newSiswa.tanggal_lahir || null,
      tempat_lahir: newSiswa.tempat_lahir || null,
      foto_siswa: newSiswa.foto_siswa || null,
      foto_url: newSiswa.foto_url || null,
      alamat: newSiswa.alamat || null,
      telepon: newSiswa.telepon || null,
      email: newSiswa.email || null,
      golongan_darah: newSiswa.golongan_darah || null,
      status_pernikahan: newSiswa.status_pernikahan || 'Belum Menikah',
      agama: newSiswa.agama || null,
      hobi: newSiswa.hobi || null,
      visi: newSiswa.visi || null,
      target_gaji: newSiswa.target_gaji || null,
      pengalaman_jepang: newSiswa.pengalaman_jepang || null,
      skill_bahasa_jepang: newSiswa.skill_bahasa_jepang || null,
      program_id: newSiswa.program_id || null,
      posisi_kerja_id: newSiswa.posisi_kerja_id || null,
      lpk_mitra_id: newSiswa.lpk_mitra_id || null,
      tanggal_daftar: newSiswa.tanggal_daftar || new Date().toISOString().split('T')[0],
      nama_sekolah: newSiswa.nama_sekolah || null,
      jurusan: newSiswa.jurusan || null,
      mata_kanan: newSiswa.mata_kanan || null,
      mata_kiri: newSiswa.mata_kiri || null,
      merokok_sekarang: newSiswa.merokok_sekarang || null,
      merokok_jepang: newSiswa.merokok_jepang || null,
      minum_sake: newSiswa.minum_sake || null,
      penggunaan_tangan: newSiswa.penggunaan_tangan || 'Kanan',
      buta_warna: newSiswa.buta_warna || false,
      warna_buta: newSiswa.warna_buta || null,
      bakat_khusus: newSiswa.bakat_khusus || null,
      kelebihan: newSiswa.kelebihan || null,
      kekurangan: newSiswa.kekurangan || null,
      pengalaman: newSiswa.pengalaman || null,
      minat: newSiswa.minat || null,
      tujuan_jepang: newSiswa.tujuan_jepang || null,
      target_menabung: newSiswa.target_menabung || null,
      tanggal_masuk_lpk: newSiswa.tanggal_masuk_lpk || null,
      lama_belajar: newSiswa.lama_belajar || null,
      catatan: newSiswa.catatan || null,
      is_available: newSiswa.is_available !== undefined ? newSiswa.is_available : true,
      demografi_province_id: newSiswa.demografi_province_id || null,
      demografi_regency_id: newSiswa.demografi_regency_id || null,
      status: newSiswa.status || 'Proses'
    };
    
    const { data, error } = await supabase
      .from('siswa')
      .insert([formattedData])
      .select()
      .single();
    
    if (error) {
      console.error('Error creating siswa:', error);
      throw new Error(`Failed to create siswa: ${error.message}`);
    }
    
    console.log('Siswa created successfully:', data);
    return data as Siswa;
  },

  async update({ id, ...updates }: Partial<Siswa> & { id: string }): Promise<Siswa> {
    console.log('Updating siswa:', id, updates);
    
    if (!id) {
      throw new Error('ID is required for update');
    }

    // Format the updates to handle null values properly
    const formattedUpdates = Object.entries(updates).reduce((acc, [key, value]) => {
      // Convert empty strings to null for optional fields
      if (value === '') {
        acc[key] = null;
      } else {
        acc[key] = value;
      }
      return acc;
    }, {} as any);
    
    const { data, error } = await supabase
      .from('siswa')
      .update(formattedUpdates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating siswa:', error);
      throw new Error(`Failed to update siswa: ${error.message}`);
    }
    
    console.log('Siswa updated successfully:', data);
    return data as Siswa;
  },

  async delete(id: string): Promise<string> {
    console.log('Deleting siswa:', id);
    
    if (!id) {
      throw new Error('ID is required for delete');
    }
    
    const { error } = await supabase
      .from('siswa')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Error deleting siswa:', error);
      throw new Error(`Failed to delete siswa: ${error.message}`);
    }
    
    console.log('Siswa deleted successfully:', id);
    return id;
  }
};
