
import { supabase } from '@/integrations/supabase/client';
import { CreateUserData } from '@/types/user';

export class UserCreateService {
  static async createUser(userData: CreateUserData): Promise<boolean> {
    console.log('Creating user via edge function:', userData);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-user', {
        body: userData
      });

      if (error) {
        console.error('Edge function error:', error);
        throw new Error(error.message || 'Failed to create user');
      }

      if (!data?.success) {
        console.error('User creation failed:', data);
        throw new Error(data?.error || 'Failed to create user');
      }

      console.log('User created successfully:', data.user);
      return true;
    } catch (error) {
      console.error('Error in createUser:', error);
      throw error;
    }
  }
}
