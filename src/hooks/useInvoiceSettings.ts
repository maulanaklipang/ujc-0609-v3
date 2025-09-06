
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function useInvoiceSettings() {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('invoice_settings')
        .select(`
          *,
          kumiai:kumiai_id (
            id,
            nama,
            kode
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSettings(data || []);
    } catch (error) {
      console.error('Error fetching invoice settings:', error);
      toast({
        title: "Error",
        description: "Gagal memuat pengaturan invoice",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createSetting = async (settingData: any) => {
    try {
      const { error } = await supabase
        .from('invoice_settings')
        .insert([settingData]);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Pengaturan invoice berhasil ditambahkan",
      });
      
      fetchSettings();
    } catch (error) {
      console.error('Error creating invoice setting:', error);
      toast({
        title: "Error",
        description: "Gagal menambahkan pengaturan invoice",
        variant: "destructive",
      });
      throw error;
    }
  };

  const updateSetting = async (id: string, settingData: any) => {
    try {
      const { error } = await supabase
        .from('invoice_settings')
        .update(settingData)
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Pengaturan invoice berhasil diperbarui",
      });
      
      fetchSettings();
    } catch (error) {
      console.error('Error updating invoice setting:', error);
      toast({
        title: "Error",
        description: "Gagal memperbarui pengaturan invoice",
        variant: "destructive",
      });
      throw error;
    }
  };

  const deleteSetting = async (id: string) => {
    try {
      const { error } = await supabase
        .from('invoice_settings')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Berhasil",
        description: "Pengaturan invoice berhasil dihapus",
      });
      
      fetchSettings();
    } catch (error) {
      console.error('Error deleting invoice setting:', error);
      toast({
        title: "Error",
        description: "Gagal menghapus pengaturan invoice",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getSettingByKumiai = (kumiaiId: string) => {
    return settings.find(setting => setting.kumiai_id === kumiaiId);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  return {
    settings,
    loading,
    createSetting,
    updateSetting,
    deleteSetting,
    getSettingByKumiai,
    fetchSettings,
  };
}
