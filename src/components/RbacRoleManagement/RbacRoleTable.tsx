
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell,
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Edit, Trash2, Shield } from 'lucide-react';
import { Role } from '@/types/rbac';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

interface RbacRoleTableProps {
  roles: Role[];
  loading: boolean;
  onEdit: (role: Role) => void;
  onDelete: (roleId: string) => void;
  deleting: string[];
}

export function RbacRoleTable({ roles, loading, onEdit, onDelete, deleting }: RbacRoleTableProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size={32} />
      </div>
    );
  }

  if (roles.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Shield className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>Tidak ada peran ditemukan</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nama</TableHead>
          <TableHead>Nama Tampilan</TableHead>
          <TableHead>Deskripsi</TableHead>
          <TableHead>Jenis</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {roles.map((role) => (
          <TableRow key={role.id}>
            <TableCell>
              <div className="font-medium">{role.name}</div>
            </TableCell>
            <TableCell>{role.display_name}</TableCell>
            <TableCell className="max-w-xs truncate">
              {role.description || '-'}
            </TableCell>
            <TableCell>
              <Badge variant={role.is_system_role ? "secondary" : "default"}>
                {role.is_system_role ? 'Sistem' : 'Kustom'}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant={role.is_active ? "default" : "secondary"}>
                {role.is_active ? 'Aktif' : 'Tidak Aktif'}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(role)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                {!role.is_system_role && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(role.id)}
                    disabled={deleting.includes(role.id)}
                  >
                    {deleting.includes(role.id) ? (
                      <LoadingSpinner size={16} />
                    ) : (
                      <Trash2 className="h-4 w-4 text-red-500" />
                    )}
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
