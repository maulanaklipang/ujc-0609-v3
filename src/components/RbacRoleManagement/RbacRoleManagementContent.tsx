
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Plus, Search } from 'lucide-react';
import { useRbacRoles } from '@/hooks/useRbacRoles';
import { useRbacPermissions } from '@/hooks/useRbacPermissions';
import { RbacRoleTable } from './RbacRoleTable';
import { RbacRoleDialog } from './RbacRoleDialog';
import { Role, CreateRoleData, UpdateRoleData } from '@/types/rbac';

export function RbacRoleManagementContent() {
  const { roles, loading, createRole, updateRole, deleteRole, creating, updating } = useRbacRoles();
  const { permissions, permissionsByModule } = useRbacPermissions();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
  const [deleting, setDeleting] = useState<string[]>([]);

  const filteredRoles = roles.filter(role => 
    role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    role.display_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateRole = () => {
    setSelectedRole(null);
    setDialogMode('create');
    setShowDialog(true);
  };

  const handleEditRole = (role: Role) => {
    setSelectedRole(role);
    setDialogMode('edit');
    setShowDialog(true);
  };

  const handleDeleteRole = async (roleId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus peran ini?')) {
      setDeleting(prev => [...prev, roleId]);
      try {
        await deleteRole(roleId);
      } finally {
        setDeleting(prev => prev.filter(id => id !== roleId));
      }
    }
  };

  const handleSaveRole = async (data: CreateRoleData | { roleId: string; updates: UpdateRoleData }): Promise<boolean> => {
    if ('roleId' in data) {
      // Update mode
      return await updateRole(data.roleId, data.updates);
    } else {
      // Create mode
      return await createRole(data);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-purple-600" />
          <div>
            <h1 className="text-2xl font-bold">Manajemen Peran</h1>
            <p className="text-gray-600">Kelola peran dan izinnya</p>
          </div>
        </div>
        <Button onClick={handleCreateRole} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Buat Peran
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cari Peran</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Cari berdasarkan nama peran atau nama tampilan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="text-sm text-gray-500">
              {filteredRoles.length} dari {roles.length} peran
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Roles Table */}
      <Card>
        <CardHeader>
          <CardTitle>Peran</CardTitle>
        </CardHeader>
        <CardContent>
          <RbacRoleTable
            roles={filteredRoles}
            loading={loading}
            onEdit={handleEditRole}
            onDelete={handleDeleteRole}
            deleting={deleting}
          />
        </CardContent>
      </Card>

      {/* Role Dialog */}
      <RbacRoleDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        mode={dialogMode}
        role={selectedRole}
        permissions={permissions}
        permissionsByModule={permissionsByModule}
        onSave={handleSaveRole}
        loading={creating || updating}
      />
    </div>
  );
}
