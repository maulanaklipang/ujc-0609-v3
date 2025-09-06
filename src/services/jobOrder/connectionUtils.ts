
import { supabase } from '@/integrations/supabase/client';

export const connectionUtils = {
  async testConnection(): Promise<boolean> {
    try {
      console.log('Testing Supabase connection...');
      const { data, error } = await (supabase as any).from('job_orders').select('count', { count: 'exact', head: true });
      
      if (error) {
        console.error('Connection test failed:', error);
        return false;
      }
      
      console.log('Connection test successful');
      return true;
    } catch (err) {
      console.error('Connection test error:', err);
      return false;
    }
  }
};
