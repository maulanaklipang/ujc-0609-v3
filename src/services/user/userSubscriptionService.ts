
import { supabase } from '@/integrations/supabase/client';
import { UserProfile } from '@/types/user';
import { UserFetchService } from './userFetchService';

export class UserSubscriptionService {
  static subscribeToUsers(callback: (users: UserProfile[]) => void) {
    console.log('Setting up optimized realtime subscription for users...');
    
    const channel = supabase
      .channel('user-management-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'profiles' },
        async () => {
          console.log('Profiles changed, refreshing users...');
          try {
            const users = await UserFetchService.fetchUsers();
            callback(users);
          } catch (error) {
            console.error('Error refreshing users after profile change:', error);
          }
        }
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'user_roles' },
        async () => {
          console.log('User roles changed, refreshing users...');
          try {
            const users = await UserFetchService.fetchUsers();
            callback(users);
          } catch (error) {
            console.error('Error refreshing users after role change:', error);
          }
        }
      )
      .subscribe();

    return () => {
      console.log('Unsubscribing from user management changes...');
      supabase.removeChannel(channel);
    };
  }
}
