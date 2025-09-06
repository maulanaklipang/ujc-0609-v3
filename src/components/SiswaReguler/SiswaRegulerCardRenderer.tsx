
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UnifiedAvatarDisplay } from "@/components/ui/UnifiedAvatarDisplay";
import { Edit, Eye, User, MapPin, Calendar, DollarSign } from "lucide-react";
import type { SiswaMagang } from "@/types/siswaMagang";
import { 
  SiswaDataFallback, 
  ProgramDataFallback, 
  KumiaiDataFallback, 
  PerusahaanDataFallback,
  DataCompletenessIndicator 
} from './EnhancedDataFallbacks';

interface SiswaRegulerCardRendererProps {
  siswaMagang: SiswaMagang[];
  onEdit: (item: SiswaMagang) => void;
  onView: (item: SiswaMagang) => void;
  onDelete: (id: string) => void;
  searchTerm: string;
}

export function SiswaRegulerCardRenderer({ 
  siswaMagang,
  onEdit, 
  onView,
  onDelete,
  searchTerm
}: SiswaRegulerCardRendererProps) {
  // Filter data based on search term
  const filteredData = siswaMagang.filter(item => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      item.siswa?.nama?.toLowerCase().includes(searchLower) ||
      item.siswa?.nik?.toLowerCase().includes(searchLower) ||
      item.lokasi?.toLowerCase().includes(searchLower) ||
      item.kumiai?.nama?.toLowerCase().includes(searchLower) ||
      item.perusahaan?.nama?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'Aktif': return 'default';
      case 'Selesai': return 'secondary';
      case 'Dipulangkan': return 'destructive';
      case 'Cuti': return 'outline';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (filteredData.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="mx-auto max-w-md">
          <User className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            {searchTerm ? 'Tidak ada data yang sesuai' : 'Belum ada data siswa magang'}
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Coba ubah kata kunci pencarian' : 'Tambah siswa magang baru untuk memulai'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {filteredData.map((item) => (
        <Card key={item.id} className="group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border-gray-200 bg-white h-full">
          <CardContent className="p-4 h-full flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3 flex-1 min-w-0">
                <UnifiedAvatarDisplay
                  foto_siswa={item.siswa?.foto_siswa}
                  foto_url={item.siswa?.foto_url}
                  avatar_url={item.avatar_url}
                  name={item.siswa?.nama}
                  size="md"
                  showPhotoIndicator={true}
                  userId={item.id}
                  borderStyle="default"
                  className="flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <SiswaDataFallback siswa={item.siswa} />
                  <p className="text-xs text-gray-500 truncate">{item.siswa?.nik || '-'}</p>
                </div>
              </div>
              <Badge variant={getStatusBadgeVariant(item.status_magang)} className="shrink-0 text-xs">
                {item.status_magang || 'Aktif'}
              </Badge>
            </div>

            <div className="space-y-2 mb-3 flex-1">
              <div className="flex items-center space-x-2 text-xs">
                <MapPin className="w-3 h-3 text-blue-500 flex-shrink-0" />
                <span className="text-gray-600">Lokasi:</span>
                <span className="font-medium truncate">{item.lokasi || '-'}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-xs">
                <Calendar className="w-3 h-3 text-green-500 flex-shrink-0" />
                <span className="text-gray-600">Mulai:</span>
                <span className="font-medium">{formatDate(item.tanggal_mulai_kerja)}</span>
              </div>

              <div className="flex items-center space-x-2 text-xs">
                <DollarSign className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                <span className="text-gray-600">Gaji:</span>
                <span className="font-medium truncate">{formatCurrency(item.gaji)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mb-3">
              <div>
                <span className="font-medium">Kumiai:</span>
                <KumiaiDataFallback kumiai={item.kumiai} />
              </div>
              <div>
                <span className="font-medium">Perusahaan:</span>
                <PerusahaanDataFallback perusahaan={item.perusahaan} />
              </div>
            </div>

            {/* Data Completeness Indicator */}
            <div className="mb-2">
              <DataCompletenessIndicator item={item} />
            </div>

            {/* Action buttons at the bottom */}
            <div className="flex justify-end space-x-1 pt-2 border-t border-gray-100 mt-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(item)}
                className="flex items-center space-x-1 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 text-xs px-2 py-1 h-7"
              >
                <Eye className="w-3 h-3" />
                <span>Detail</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(item)}
                className="flex items-center space-x-1 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 text-xs px-2 py-1 h-7"
              >
                <Edit className="w-3 h-3" />
                <span>Edit</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
