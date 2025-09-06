
import { supabase } from '@/integrations/supabase/client';
import { Role, CreateRoleData, UpdateRoleData, RoleWithPermissions } from '@/types/rbac';

export class RoleService {
  static async fetchRoles(): Promise<Role[]> {
    console.log('Fetching roles...');
    
    const { data, error } = await supabase
      .from('roles')
      .select('*')
      .order('display_name');

    if (error) {
      console.error('Error fetching roles:', error);
      throw new Error(`Failed to fetch roles: ${error.message}`);
    }

    return data || [];
  }

  static async fetchRoleWithPermissions(roleId: string): Promise<RoleWithPermissions | null> {
    console.log('Fetching role with permissions:', roleId);
    
    const { data, error } = await supabase
      .from('roles')
      .select(`
        *,
        role_permissions!inner (
          permissions (*)
        )
      `)
      .eq('id', roleId)
      .single();

    if (error) {
      console.error('Error fetching role with permissions:', error);
      throw new Error(`Failed to fetch role: ${error.message}`);
    }

    if (!data) return null;

    return {
      ...data,
      permissions: data.role_permissions?.map((rp: any) => rp.permissions) || []
    };
  }

  static async createRole(roleData: CreateRoleData): Promise<boolean> {
    console.log('Creating role:', roleData);
    
    try {
      // Insert the role
      const { data: role, error: roleError } = await supabase
        .from('roles')
        .insert({
          name: roleData.name,
          display_name: roleData.display_name,
          description: roleData.description,
          is_system_role: false
        })
        .select()
        .single();

      if (roleError) {
        console.error('Error creating role:', roleError);
        throw new Error(`Failed to create role: ${roleError.message}`);
      }

      // Assign permissions if provided
      if (roleData.permission_ids && roleData.permission_ids.length > 0) {
        const rolePermissions = roleData.permission_ids.map(permissionId => ({
          role_id: role.id,
          permission_id: permissionId
        }));

        const { error: permissionError } = await supabase
          .from('role_permissions')
          .insert(rolePermissions);

        if (permissionError) {
          console.error('Error assigning permissions:', permissionError);
          throw new Error(`Failed to assign permissions: ${permissionError.message}`);
        }
      }

      console.log('Role created successfully');
      return true;
    } catch (error) {
      console.error('Error in createRole:', error);
      throw error;
    }
  }

  static async updateRole(roleId: string, updates: UpdateRoleData): Promise<boolean> {
    console.log('Updating role:', roleId, updates);
    
    try {
      // Update role basic info
      const { error: roleError } = await supabase
        .from('roles')
        .update({
          name: updates.name,
          display_name: updates.display_name,
          description: updates.description,
          is_active: updates.is_active
        })
        .eq('id', roleId);

      if (roleError) {
        console.error('Error updating role:', roleError);
        throw new Error(`Failed to update role: ${roleError.message}`);
      }

      // Update permissions if provided
      if (updates.permission_ids !== undefined) {
        // Delete existing permissions
        const { error: deleteError } = await supabase
          .from('role_permissions')
          .delete()
          .eq('role_id', roleId);

        if (deleteError) {
          console.error('Error deleting old permissions:', deleteError);
          throw new Error(`Failed to update permissions: ${deleteError.message}`);
        }

        // Insert new permissions
        if (updates.permission_ids.length > 0) {
          const rolePermissions = updates.permission_ids.map(permissionId => ({
            role_id: roleId,
            permission_id: permissionId
          }));

          const { error: insertError } = await supabase
            .from('role_permissions')
            .insert(rolePermissions);

          if (insertError) {
            console.error('Error inserting new permissions:', insertError);
            throw new Error(`Failed to update permissions: ${insertError.message}`);
          }
        }
      }

      console.log('Role updated successfully');
      return true;
    } catch (error) {
      console.error('Error in updateRole:', error);
      throw error;
    }
  }

  static async deleteRole(roleId: string): Promise<boolean> {
    console.log('Deleting role:', roleId);
    
    try {
      const { error } = await supabase
        .from('roles')
        .delete()
        .eq('id', roleId);

      if (error) {
        console.error('Error deleting role:', error);
        throw new Error(`Failed to delete role: ${error.message}`);
      }

      console.log('Role deleted successfully');
      return true;
    } catch (error) {
      console.error('Error in deleteRole:', error);
      throw error;
    }
  }

  static subscribeToRoles(callback: (roles: Role[]) => void) {
    console.log('Setting up role subscription...');
    
    const channel = supabase
      .channel('roles-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'roles'
        },
        async () => {
          console.log('Roles changed, fetching updated data...');
          try {
            const roles = await this.fetchRoles();
            callback(roles);
          } catch (error) {
            console.error('Error fetching roles after change:', error);
          }
        }
      )
      .subscribe();

    return () => {
      console.log('Unsubscribing from roles changes...');
      supabase.removeChannel(channel);
    };
  }
}
