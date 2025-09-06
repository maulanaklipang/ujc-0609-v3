
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { ProfileHeaderAvatar } from "@/components/ui/AvatarVariants";
import { SiswaMagang } from "@/hooks/useSiswaMagang";

interface SiswaMagangDetailProfileHeaderProps {
  siswaMagang: SiswaMagang;
  getStatusBadgeVariant: (status: string | null) => "default" | "secondary" | "destructive" | "outline";
}

export function SiswaMagangDetailProfileHeader({ 
  siswaMagang, 
  getStatusBadgeVariant 
}: SiswaMagangDetailProfileHeaderProps) {
  return (
    <div className="flex items-center space-x-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border h-full">
      <ProfileHeaderAvatar
        foto_siswa={siswaMagang.siswa?.foto_siswa}
        foto_url={siswaMagang.siswa?.foto_url}
        avatar_url={siswaMagang.avatar_url}
        name={siswaMagang.siswa?.nama}
        userId={siswaMagang.id}
      />
      <div className="flex-1">
        <h2 className="text-2xl font-bold text-gray-900 mb-1">{siswaMagang.siswa?.nama || '-'}</h2>
        <p className="text-gray-600 mb-2">NIK: {siswaMagang.siswa?.nik || '-'}</p>
        <div className="flex items-center space-x-4">
          <Badge variant={getStatusBadgeVariant(siswaMagang.status_magang)} className="px-3 py-1">
            {siswaMagang.status_magang || 'Aktif'}
          </Badge>
          <span className="text-sm text-gray-500">ID: {siswaMagang.id.slice(0, 8)}...</span>
        </div>
      </div>
    </div>
  );
}
