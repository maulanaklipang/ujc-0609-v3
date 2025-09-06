
import { supabase } from '@/integrations/supabase/client';
import { SecurityService } from '../securityService';

export class UserDeleteService {
  static async deleteUser(id: string): Promise<boolean> {
    console.log('Deleting user:', id);
    
    try {
      // Log user deletion attempt
      await SecurityService.logSecurityEvent({
        event_type: 'user_deletion_attempt',
        event_details: { target_user_id: id }
      });
      
      // Delete user roles first
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', id);

      // Delete profile
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting user:', error);
        throw new Error('Failed to delete user');
      }

      // Log successful user deletion
      await SecurityService.logSecurityEvent({
        event_type: 'user_deleted',
        event_details: { deleted_user_id: id }
      });

      return true;
    } catch (error) {
      await SecurityService.logSecurityEvent({
        event_type: 'user_deletion_error',
        event_details: { 
          target_user_id: id,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      });
      throw error;
    }
  }
}
