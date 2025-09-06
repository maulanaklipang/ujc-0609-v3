import { supabase } from '@/integrations/supabase/client';
import { 
  SiswaPendidikan, 
  SiswaPengalamanKerja, 
  SiswaKeluargaIndonesia, 
  SiswaKeluargaJepang, 
  SiswaKontakKeluarga,
  SiswaAttachment 
} from '@/hooks/siswa/types';

// Pendidikan CRUD Service
export const siswaPendidikanService = {
  async fetchBySiswaId(siswaId: string): Promise<SiswaPendidikan[]> {
    const { data, error } = await supabase
      .from('siswa_pendidikan')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('tahun_masuk', { ascending: false });

    if (error) throw new Error(`Failed to fetch pendidikan: ${error.message}`);
    return data as SiswaPendidikan[];
  },

  async create(data: Omit<SiswaPendidikan, 'id' | 'created_at' | 'updated_at'>): Promise<SiswaPendidikan> {
    const { data: result, error } = await supabase
      .from('siswa_pendidikan')
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create pendidikan: ${error.message}`);
    return result as SiswaPendidikan;
  },

  async update(id: string, updates: Partial<Omit<SiswaPendidikan, 'id' | 'created_at' | 'updated_at'>>): Promise<SiswaPendidikan> {
    const { data: result, error } = await supabase
      .from('siswa_pendidikan')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update pendidikan: ${error.message}`);
    return result as SiswaPendidikan;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('siswa_pendidikan')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete pendidikan: ${error.message}`);
  }
};

// Pengalaman Kerja CRUD Service
export const siswaPengalamanKerjaService = {
  async fetchBySiswaId(siswaId: string): Promise<SiswaPengalamanKerja[]> {
    const { data, error } = await supabase
      .from('siswa_pengalaman_kerja')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('tahun_masuk', { ascending: false });

    if (error) throw new Error(`Failed to fetch pengalaman kerja: ${error.message}`);
    return data as SiswaPengalamanKerja[];
  },

  async create(data: Omit<SiswaPengalamanKerja, 'id' | 'created_at' | 'updated_at'>): Promise<SiswaPengalamanKerja> {
    const { data: result, error } = await supabase
      .from('siswa_pengalaman_kerja')
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create pengalaman kerja: ${error.message}`);
    return result as SiswaPengalamanKerja;
  },

  async update(id: string, updates: Partial<Omit<SiswaPengalamanKerja, 'id' | 'created_at' | 'updated_at'>>): Promise<SiswaPengalamanKerja> {
    const { data: result, error } = await supabase
      .from('siswa_pengalaman_kerja')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update pengalaman kerja: ${error.message}`);
    return result as SiswaPengalamanKerja;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('siswa_pengalaman_kerja')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete pengalaman kerja: ${error.message}`);
  }
};

// Keluarga Indonesia CRUD Service
export const siswaKeluargaIndonesiaService = {
  async fetchBySiswaId(siswaId: string): Promise<SiswaKeluargaIndonesia[]> {
    const { data, error } = await supabase
      .from('siswa_keluarga_indonesia')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(`Failed to fetch keluarga indonesia: ${error.message}`);
    return data as SiswaKeluargaIndonesia[];
  },

  async create(data: Omit<SiswaKeluargaIndonesia, 'id' | 'created_at' | 'updated_at'>): Promise<SiswaKeluargaIndonesia> {
    const { data: result, error } = await supabase
      .from('siswa_keluarga_indonesia')
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create keluarga indonesia: ${error.message}`);
    return result as SiswaKeluargaIndonesia;
  },

  async update(id: string, updates: Partial<Omit<SiswaKeluargaIndonesia, 'id' | 'created_at' | 'updated_at'>>): Promise<SiswaKeluargaIndonesia> {
    const { data: result, error } = await supabase
      .from('siswa_keluarga_indonesia')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update keluarga indonesia: ${error.message}`);
    return result as SiswaKeluargaIndonesia;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('siswa_keluarga_indonesia')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete keluarga indonesia: ${error.message}`);
  }
};

// Keluarga Jepang CRUD Service
export const siswaKeluargaJepangService = {
  async fetchBySiswaId(siswaId: string): Promise<SiswaKeluargaJepang[]> {
    const { data, error } = await supabase
      .from('siswa_keluarga_jepang')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(`Failed to fetch keluarga jepang: ${error.message}`);
    return data as SiswaKeluargaJepang[];
  },

  async create(data: Omit<SiswaKeluargaJepang, 'id' | 'created_at' | 'updated_at'>): Promise<SiswaKeluargaJepang> {
    const { data: result, error } = await supabase
      .from('siswa_keluarga_jepang')
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create keluarga jepang: ${error.message}`);
    return result as SiswaKeluargaJepang;
  },

  async update(id: string, updates: Partial<Omit<SiswaKeluargaJepang, 'id' | 'created_at' | 'updated_at'>>): Promise<SiswaKeluargaJepang> {
    const { data: result, error } = await supabase
      .from('siswa_keluarga_jepang')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update keluarga jepang: ${error.message}`);
    return result as SiswaKeluargaJepang;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('siswa_keluarga_jepang')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete keluarga jepang: ${error.message}`);
  }
};

// Kontak Keluarga CRUD Service
export const siswaKontakKeluargaService = {
  async fetchBySiswaId(siswaId: string): Promise<SiswaKontakKeluarga[]> {
    const { data, error } = await supabase
      .from('siswa_kontak_keluarga')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: true });

    if (error) throw new Error(`Failed to fetch kontak keluarga: ${error.message}`);
    return data as SiswaKontakKeluarga[];
  },

  async create(data: Omit<SiswaKontakKeluarga, 'id' | 'created_at' | 'updated_at'>): Promise<SiswaKontakKeluarga> {
    const { data: result, error } = await supabase
      .from('siswa_kontak_keluarga')
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create kontak keluarga: ${error.message}`);
    return result as SiswaKontakKeluarga;
  },

  async update(id: string, updates: Partial<Omit<SiswaKontakKeluarga, 'id' | 'created_at' | 'updated_at'>>): Promise<SiswaKontakKeluarga> {
    const { data: result, error } = await supabase
      .from('siswa_kontak_keluarga')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update kontak keluarga: ${error.message}`);
    return result as SiswaKontakKeluarga;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('siswa_kontak_keluarga')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete kontak keluarga: ${error.message}`);
  }
};

// Attachments CRUD Service
export const siswaAttachmentService = {
  async fetchBySiswaId(siswaId: string): Promise<SiswaAttachment[]> {
    const { data, error } = await supabase
      .from('siswa_attachments')
      .select('*')
      .eq('siswa_id', siswaId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch attachments: ${error.message}`);
    return data as SiswaAttachment[];
  },

  async create(data: Omit<SiswaAttachment, 'id' | 'created_at' | 'updated_at'>): Promise<SiswaAttachment> {
    const { data: result, error } = await supabase
      .from('siswa_attachments')
      .insert(data)
      .select()
      .single();

    if (error) throw new Error(`Failed to create attachment: ${error.message}`);
    return result as SiswaAttachment;
  },

  async update(id: string, updates: Partial<Omit<SiswaAttachment, 'id' | 'created_at' | 'updated_at'>>): Promise<SiswaAttachment> {
    const { data: result, error } = await supabase
      .from('siswa_attachments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update attachment: ${error.message}`);
    return result as SiswaAttachment;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('siswa_attachments')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete attachment: ${error.message}`);
  }
};