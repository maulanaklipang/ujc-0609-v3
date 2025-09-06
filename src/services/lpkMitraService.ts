
import { supabase } from '@/integrations/supabase/client';
import { LpkMitra, CreateLpkMitraData, UpdateLpkMitraData } from '@/types/lpkMitra';

export class LpkMitraService {
  static async fetchAll(): Promise<LpkMitra[]> {
    console.log('Fetching all LPK Mitra...');
    
    const { data, error } = await supabase
      .from('lpk_mitra')
      .select('*')
      .order('nama_lpk', { ascending: true });

    if (error) {
      console.error('Error fetching LPK Mitra:', error);
      throw new Error('Failed to fetch LPK Mitra');
    }

    console.log('Fetched LPK Mitra:', data);
    return data || [];
  }

  static async fetchById(id: string): Promise<LpkMitra | null> {
    console.log('Fetching LPK Mitra by ID:', id);
    
    const { data, error } = await supabase
      .from('lpk_mitra')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching LPK Mitra by ID:', error);
      throw new Error(`Failed to fetch LPK Mitra: ${error.message}`);
    }

    return data;
  }

  static async create(lpkMitraData: CreateLpkMitraData): Promise<LpkMitra | null> {
    console.log('Creating LPK Mitra:', lpkMitraData);
    
    // Validate required fields
    if (!lpkMitraData.nama_lpk || !lpkMitraData.kode) {
      throw new Error('Nama LPK dan Kode wajib diisi');
    }

    const { data, error } = await supabase
      .from('lpk_mitra')
      .insert(lpkMitraData)
      .select()
      .single();

    if (error) {
      console.error('Error creating LPK Mitra:', error);
      throw new Error(`Failed to create LPK Mitra: ${error.message}`);
    }

    console.log('Created LPK Mitra:', data);
    return data;
  }

  static async update(id: string, updateData: UpdateLpkMitraData): Promise<LpkMitra | null> {
    console.log('Updating LPK Mitra:', { id, updateData });
    
    // Validate required fields if provided
    if (updateData.nama_lpk !== undefined && !updateData.nama_lpk) {
      throw new Error('Nama LPK tidak boleh kosong');
    }
    if (updateData.kode !== undefined && !updateData.kode) {
      throw new Error('Kode tidak boleh kosong');
    }
    
    const { data, error } = await supabase
      .from('lpk_mitra')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating LPK Mitra:', error);
      throw new Error(`Failed to update LPK Mitra: ${error.message}`);
    }

    console.log('Updated LPK Mitra:', data);
    return data;
  }

  static async delete(id: string): Promise<boolean> {
    console.log('Deleting LPK Mitra:', id);
    
    const { error } = await supabase
      .from('lpk_mitra')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting LPK Mitra:', error);
      throw new Error('Failed to delete LPK Mitra');
    }

    console.log('Deleted LPK Mitra successfully');
    return true;
  }
}
