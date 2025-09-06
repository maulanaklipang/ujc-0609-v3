
import { supabase } from '@/integrations/supabase/client';
import { Permission } from '@/types/rbac';

export class PermissionService {
  static async fetchPermissions(): Promise<Permission[]> {
    console.log('Fetching permissions...');
    
    const { data, error } = await supabase
      .from('permissions')
      .select('*')
      .order('module', { ascending: true })
      .order('display_name', { ascending: true });

    if (error) {
      console.error('Error fetching permissions:', error);
      throw new Error(`Failed to fetch permissions: ${error.message}`);
    }

    return data || [];
  }

  static async fetchPermissionsByModule(): Promise<Record<string, Permission[]>> {
    const permissions = await this.fetchPermissions();
    
    return permissions.reduce((acc, permission) => {
      if (!acc[permission.module]) {
        acc[permission.module] = [];
      }
      acc[permission.module].push(permission);
      return acc;
    }, {} as Record<string, Permission[]>);
  }

  static async checkUserPermission(userId: string, permissionName: string): Promise<boolean> {
    console.log('Checking user permission:', userId, permissionName);
    
    const { data, error } = await supabase
      .rpc('user_has_permission', {
        _user_id: userId,
        _permission_name: permissionName
      });

    if (error) {
      console.error('Error checking permission:', error);
      return false;
    }

    return data || false;
  }

  static async getUserPermissions(userId: string): Promise<Permission[]> {
    console.log('Getting user permissions:', userId);
    
    const { data, error } = await supabase
      .rpc('get_user_permissions', {
        _user_id: userId
      });

    if (error) {
      console.error('Error getting user permissions:', error);
      throw new Error(`Failed to get user permissions: ${error.message}`);
    }

    // Transform the function result to match Permission interface
    if (data && Array.isArray(data)) {
      return data.map((item: any) => ({
        id: '', // Function doesn't return ID, we'll need to handle this
        name: item.permission_name,
        display_name: item.display_name,
        description: '',
        module: item.module,
        action: item.action,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
    }

    return [];
  }
}
