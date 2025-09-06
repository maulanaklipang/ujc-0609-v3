
import { supabase } from '@/integrations/supabase/client';
import { UserWithRoles, AssignRoleData } from '@/types/rbac';

export class UserRoleService {
  static async fetchUsersWithRoles(): Promise<UserWithRoles[]> {
    console.log('Fetching users with roles...');
    
    // First fetch all profiles
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .order('full_name');

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      throw new Error(`Failed to fetch users: ${profilesError.message}`);
    }

    if (!profiles) return [];

    // Then fetch role assignments for each user
    const usersWithRoles = await Promise.all(
      profiles.map(async (profile) => {
        const { data: roleAssignments } = await supabase
          .from('user_role_assignments')
          .select(`
            is_active,
            roles (*)
          `)
          .eq('user_id', profile.id)
          .eq('is_active', true);

        return {
          ...profile,
          roles: roleAssignments?.map((ra: any) => ra.roles).filter(Boolean) || []
        };
      })
    );

    return usersWithRoles;
  }

  static async assignRolesToUser(assignData: AssignRoleData): Promise<boolean> {
    console.log('Assigning roles to user:', assignData);
    
    try {
      // First, deactivate existing role assignments
      const { error: deactivateError } = await supabase
        .from('user_role_assignments')
        .update({ is_active: false })
        .eq('user_id', assignData.user_id);

      if (deactivateError) {
        console.error('Error deactivating old roles:', deactivateError);
        throw new Error(`Failed to update user roles: ${deactivateError.message}`);
      }

      // Then, insert new role assignments
      if (assignData.role_ids.length > 0) {
        const roleAssignments = assignData.role_ids.map(roleId => ({
          user_id: assignData.user_id,
          role_id: roleId,
          is_active: true
        }));

        const { error: insertError } = await supabase
          .from('user_role_assignments')
          .upsert(roleAssignments, {
            onConflict: 'user_id,role_id'
          });

        if (insertError) {
          console.error('Error assigning new roles:', insertError);
          throw new Error(`Failed to assign roles: ${insertError.message}`);
        }
      }

      console.log('Roles assigned successfully');
      return true;
    } catch (error) {
      console.error('Error in assignRolesToUser:', error);
      throw error;
    }
  }

  static async getUserRoles(userId: string): Promise<string[]> {
    console.log('Getting user roles:', userId);
    
    const { data, error } = await supabase
      .from('user_role_assignments')
      .select('role_id')
      .eq('user_id', userId)
      .eq('is_active', true);

    if (error) {
      console.error('Error getting user roles:', error);
      return [];
    }

    return (data || []).map(ura => ura.role_id);
  }

  static subscribeToUserRoles(callback: (users: UserWithRoles[]) => void) {
    console.log('Setting up user roles subscription...');
    
    const channel = supabase
      .channel('user-roles-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_role_assignments'
        },
        async () => {
          console.log('User roles changed, fetching updated data...');
          try {
            const users = await this.fetchUsersWithRoles();
            callback(users);
          } catch (error) {
            console.error('Error fetching users after role change:', error);
          }
        }
      )
      .subscribe();

    return () => {
      console.log('Unsubscribing from user roles changes...');
      supabase.removeChannel(channel);
    };
  }
}
