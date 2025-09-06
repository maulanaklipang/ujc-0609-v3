
import { supabase } from '@/integrations/supabase/client';
import { UserProfile } from '@/types/user';
import { SecurityService } from '../securityService';

export class UserFetchService {
  static async fetchUsers(): Promise<UserProfile[]> {
    console.log('Fetching users with optimized query...');
    
    try {
      // Log user data access
      await SecurityService.logSecurityEvent({
        event_type: 'user_data_access',
        event_details: { action: 'fetch_all_users' }
      });

      // First get all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw new Error('Failed to fetch users');
      }

      // Then get all user roles
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*');

      if (rolesError) {
        console.error('Error fetching user roles:', rolesError);
        throw new Error('Failed to fetch user roles');
      }

      // Combine the data manually
      const usersWithRoles = profiles?.map(profile => ({
        ...profile,
        user_roles: userRoles?.filter(role => role.user_id === profile.id) || []
      })) || [];

      console.log('Fetched users successfully:', usersWithRoles.length);
      return usersWithRoles as UserProfile[];
    } catch (error) {
      await SecurityService.logSecurityEvent({
        event_type: 'user_data_access_error',
        event_details: { 
          action: 'fetch_all_users',
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      });
      throw error;
    }
  }
}
