
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Role, Permission, CreateRoleData, UpdateRoleData } from '@/types/rbac';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface RbacRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'edit';
  role?: Role | null;
  permissions: Permission[];
  permissionsByModule: Record<string, Permission[]>;
  onSave: (data: CreateRoleData | { roleId: string; updates: UpdateRoleData }) => Promise<boolean>;
  loading: boolean;
}

// Permission group categories - Updated with complete module listing
const permissionGroups = {
  'master_data': {
    label: 'Master Data',
    modules: ['siswa_magang', 'siswa', 'kumiai', 'perusahaan', 'lpk_mitra', 'program', 'jenis_kerja', 'posisi_kerja']
  },
  'operasional': {
    label: 'Operasional',
    modules: ['job_order', 'tugas', 'rekrutmen', 'monitoring', 'dashboard']
  },
  'transaksi': {
    label: 'Transaksi',
    modules: ['internal_payment', 'invoice', 'arus_kas', 'pengaturan', 'laporan_keuangan']
  },
  'system_management': {
    label: 'Manajemen Sistem',
    modules: ['user_management', 'role_management', 'system_management']
  }
};

// Module translations - Updated with complete translations
const moduleTranslations: Record<string, string> = {
  // System Management
  user_management: 'Manajemen Pengguna',
  role_management: 'Manajemen Peran',
  system_management: 'Manajemen Sistem',
  
  // Master Data
  siswa_magang: 'Siswa Magang',
  siswa: 'Siswa',
  kumiai: 'Kumiai',
  perusahaan: 'Perusahaan',
  lpk_mitra: 'LPK Mitra',
  program: 'Program',
  jenis_kerja: 'Jenis Kerja',
  posisi_kerja: 'Posisi Kerja',
  
  // Operasional
  job_order: 'Job Order',
  tugas: 'Tugas',
  rekrutmen: 'Rekrutmen',
  monitoring: 'Monitoring',
  dashboard: 'Dashboard',
  
  // Transaksi
  internal_payment: 'Internal Payment',
  invoice: 'Invoice',
  arus_kas: 'Arus Kas',
  pengaturan: 'Pengaturan',
  laporan_keuangan: 'Laporan Keuangan'
};

// Permission action translations
const actionTranslations: Record<string, string> = {
  view: 'Lihat',
  create: 'Buat',
  update: 'Perbarui',
  delete: 'Hapus',
  assign_roles: 'Tugaskan Peran',
  assign_permissions: 'Tugaskan Izin',
  manage: 'Kelola',
  read: 'Baca',
  write: 'Tulis',
  execute: 'Eksekusi'
};

export function RbacRoleDialog({
  open,
  onOpenChange,
  mode,
  role,
  permissions,
  permissionsByModule,
  onSave,
  loading
}: RbacRoleDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    display_name: '',
    description: '',
    is_active: true
  });
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState('master_data');

  useEffect(() => {
    if (mode === 'edit' && role) {
      setFormData({
        name: role.name,
        display_name: role.display_name,
        description: role.description || '',
        is_active: role.is_active
      });
      // TODO: Load role permissions
      setSelectedPermissions([]);
    } else {
      setFormData({
        name: '',
        display_name: '',
        description: '',
        is_active: true
      });
      setSelectedPermissions([]);
    }
  }, [mode, role, open]);

  const handlePermissionToggle = (permissionId: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const handleSelectAllModule = (module: string) => {
    const modulePermissions = permissionsByModule[module] || [];
    const modulePermissionIds = modulePermissions.map(p => p.id);
    const allSelected = modulePermissionIds.every(id => selectedPermissions.includes(id));
    
    if (allSelected) {
      // Unselect all permissions in this module
      setSelectedPermissions(prev => prev.filter(id => !modulePermissionIds.includes(id)));
    } else {
      // Select all permissions in this module
      setSelectedPermissions(prev => [...prev.filter(id => !modulePermissionIds.includes(id)), ...modulePermissionIds]);
    }
  };

  const handleSelectAllGroup = (groupKey: string) => {
    const group = permissionGroups[groupKey as keyof typeof permissionGroups];
    const groupPermissionIds: string[] = [];
    
    group.modules.forEach(module => {
      const modulePermissions = permissionsByModule[module] || [];
      groupPermissionIds.push(...modulePermissions.map(p => p.id));
    });
    
    const allSelected = groupPermissionIds.every(id => selectedPermissions.includes(id));
    
    if (allSelected) {
      setSelectedPermissions(prev => prev.filter(id => !groupPermissionIds.includes(id)));
    } else {
      setSelectedPermissions(prev => [...prev.filter(id => !groupPermissionIds.includes(id)), ...groupPermissionIds]);
    }
  };

  const handleSelectAllPermissions = () => {
    const allPermissionIds = permissions.map(p => p.id);
    const allSelected = allPermissionIds.every(id => selectedPermissions.includes(id));
    
    if (allSelected) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(allPermissionIds);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mode === 'create') {
      const createData: CreateRoleData = {
        ...formData,
        permission_ids: selectedPermissions
      };
      const success = await onSave(createData);
      if (success) {
        onOpenChange(false);
      }
    } else if (mode === 'edit' && role) {
      const updateData = {
        roleId: role.id,
        updates: {
          ...formData,
          permission_ids: selectedPermissions
        }
      };
      const success = await onSave(updateData);
      if (success) {
        onOpenChange(false);
      }
    }
  };

  const isAllSelected = permissions.length > 0 && permissions.every(p => selectedPermissions.includes(p.id));

  const getGroupPermissionIds = (groupKey: string) => {
    const group = permissionGroups[groupKey as keyof typeof permissionGroups];
    const groupPermissionIds: string[] = [];
    
    group.modules.forEach(module => {
      const modulePermissions = permissionsByModule[module] || [];
      groupPermissionIds.push(...modulePermissions.map(p => p.id));
    });
    
    return groupPermissionIds;
  };

  const isGroupAllSelected = (groupKey: string) => {
    const groupPermissionIds = getGroupPermissionIds(groupKey);
    return groupPermissionIds.length > 0 && groupPermissionIds.every(id => selectedPermissions.includes(id));
  };

  // Create default permissions for modules that don't have permissions yet
  const getModulePermissionsWithDefaults = (module: string) => {
    const existingPermissions = permissionsByModule[module] || [];
    
    // If module has no permissions, create default ones
    if (existingPermissions.length === 0) {
      const defaultActions = ['view', 'create', 'update', 'delete'];
      return defaultActions.map((action, index) => ({
        id: `${module}_${action}_${index}`,
        name: `${module}.${action}`,
        display_name: `${moduleTranslations[module] || module} - ${actionTranslations[action] || action}`,
        description: `${actionTranslations[action] || action} ${moduleTranslations[module] || module}`,
        module: module,
        action: action,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
    }
    
    return existingPermissions;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Buat Peran Baru' : 'Edit Peran'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama Peran</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="misal: content_manager"
                required
                disabled={role?.is_system_role}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="display_name">Nama Tampilan</Label>
              <Input
                id="display_name"
                value={formData.display_name}
                onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
                placeholder="misal: Content Manager"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deskripsi</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Jelaskan peran dan tanggung jawabnya"
              rows={3}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Izin</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAllPermissions}
              >
                {isAllSelected ? 'Batalkan Semua' : 'Pilih Semua'}
              </Button>
            </div>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                {Object.entries(permissionGroups).map(([key, group]) => (
                  <TabsTrigger key={key} value={key}>
                    {group.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              
              {Object.entries(permissionGroups).map(([groupKey, group]) => (
                <TabsContent key={groupKey} value={groupKey} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">{group.label}</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectAllGroup(groupKey)}
                    >
                      {isGroupAllSelected(groupKey) ? 'Batalkan Semua' : 'Pilih Semua'}
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4">
                    {group.modules.map(module => {
                      const modulePermissions = getModulePermissionsWithDefaults(module);
                      const modulePermissionIds = modulePermissions.map(p => p.id);
                      const allModuleSelected = modulePermissionIds.length > 0 && modulePermissionIds.every(id => selectedPermissions.includes(id));
                      
                      return (
                        <Card key={module} className="h-fit">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-sm font-medium">
                                {moduleTranslations[module] || module.replace(/_/g, ' ')}
                              </CardTitle>
                              {modulePermissions.length > 0 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSelectAllModule(module)}
                                  className="h-6 px-2 text-xs"
                                >
                                  {allModuleSelected ? 'Batalkan' : 'Semua'}
                                </Button>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="space-y-2">
                              {modulePermissions.length > 0 ? (
                                modulePermissions.map(permission => (
                                  <div key={permission.id} className="flex items-center space-x-2">
                                    <Checkbox
                                      id={permission.id}
                                      checked={selectedPermissions.includes(permission.id)}
                                      onCheckedChange={() => handlePermissionToggle(permission.id)}
                                    />
                                    <Label 
                                      htmlFor={permission.id}
                                      className="text-sm cursor-pointer flex-1"
                                    >
                                      {actionTranslations[permission.action] || permission.display_name}
                                    </Label>
                                  </div>
                                ))
                              ) : (
                                <p className="text-xs text-gray-500 italic">Tidak ada izin tersedia</p>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <LoadingSpinner size={16} />}
              {mode === 'create' ? 'Buat Peran' : 'Perbarui Peran'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
