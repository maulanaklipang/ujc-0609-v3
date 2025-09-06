
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, Edit, Trash2, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TableRowAvatar } from "@/components/ui/AvatarVariants";
import type { SiswaColumnConfig } from "@/hooks/useSiswaColumnVisibility";
import type { SiswaMagang } from "@/types/siswaMagang";
import { 
  SiswaDataFallback, 
  ProgramDataFallback, 
  KumiaiDataFallback, 
  PerusahaanDataFallback,
  JenisKerjaDataFallback,
  PosisiKerjaDataFallback,
  LpkMitraDataFallback,
  ProvinceDataFallback,
  RegencyDataFallback,
  DataCompletenessIndicator 
} from './SiswaReguler/EnhancedDataFallbacks';

interface SiswaMagangTableProps {
  siswaMagang: SiswaMagang[];
  searchTerm?: string;
  isCreating?: boolean;
  editingItem?: SiswaMagang | null;
  onCreateNew?: () => void;
  onView?: (siswaMagang: any) => void;
  onEdit?: (siswaMagang: any) => void;
  onDelete?: (id: string) => void;
  onSave?: () => void;
  onCancel?: () => void;
  isDeleting?: boolean;
  visibleColumns?: SiswaColumnConfig[];
}

export function SiswaMagangTable({ 
  siswaMagang, 
  searchTerm,
  isCreating = false,
  editingItem = null,
  onCreateNew,
  onView, 
  onEdit, 
  onDelete,
  onSave,
  onCancel, 
  isDeleting, 
  visibleColumns = []
}: SiswaMagangTableProps) {
  if (!siswaMagang || siswaMagang.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg border">
        <div className="max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 mx-auto bg-gray-200 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-700">Belum Ada Data Siswa Magang</h3>
          <p className="text-sm text-gray-500">
            Mulai tambah siswa magang pertama untuk melihat data di tabel ini
          </p>
          {onCreateNew && (
            <Button onClick={onCreateNew} className="mt-4">
              <Plus className="w-4 h-4 mr-2" />
              Tambah Siswa Magang
            </Button>
          )}
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'Aktif':
        return <Badge className="bg-green-100 text-green-800">Aktif</Badge>;
      case 'Selesai':
        return <Badge className="bg-blue-100 text-blue-800">Selesai</Badge>;
      case 'Cuti':
        return <Badge className="bg-yellow-100 text-yellow-800">Cuti</Badge>;
      default:
        return <Badge variant="outline">{status || 'Unknown'}</Badge>;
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
    try {
      return new Date(dateString).toLocaleDateString('id-ID');
    } catch {
      return dateString;
    }
  };

  // Filter data based on search term if provided
  const filteredData = searchTerm 
    ? siswaMagang.filter(item => 
        item.siswa?.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.lokasi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.siswa?.nik?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.kumiai?.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.perusahaan?.nama?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : siswaMagang;

  // Helper function to check if column is visible
  const isColumnVisible = (key: string) => {
    if (visibleColumns.length === 0) return true;
    return visibleColumns.some(col => col.key === key && col.visible);
  };

  return (
    <div className="border rounded-lg w-full max-w-full">
      {/* Add Button */}
      {onCreateNew && !isCreating && (
        <div className="p-4 border-b bg-gray-50">
          <Button 
            onClick={onCreateNew}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Tambah Siswa Magang
          </Button>
        </div>
      )}
      
      <div className="overflow-x-auto max-w-full">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow>
              {isColumnVisible('avatar') && <TableHead className="w-16 min-w-[60px]">Avatar</TableHead>}
              {isColumnVisible('nama') && <TableHead className="w-40 min-w-[150px]">Nama Siswa</TableHead>}
              {isColumnVisible('nik') && <TableHead className="w-32 min-w-[120px]">NIK</TableHead>}
              {isColumnVisible('kumiai') && <TableHead className="w-32 min-w-[100px]">Kumiai</TableHead>}
              {isColumnVisible('perusahaan') && <TableHead className="w-36 min-w-[120px]">Perusahaan</TableHead>}
              {isColumnVisible('program') && <TableHead className="w-32 min-w-[100px]">Program</TableHead>}
              {isColumnVisible('jenis_kerja') && <TableHead className="w-32 min-w-[100px]">Jenis Kerja</TableHead>}
              {isColumnVisible('posisi_kerja') && <TableHead className="w-32 min-w-[100px]">Posisi Kerja</TableHead>}
              {isColumnVisible('lpk_mitra') && <TableHead className="w-32 min-w-[100px]">LPK Mitra</TableHead>}
              {isColumnVisible('province') && <TableHead className="w-28 min-w-[100px]">Prefecture</TableHead>}
              {isColumnVisible('regency') && <TableHead className="w-28 min-w-[100px]">City/District</TableHead>}
              {isColumnVisible('lokasi') && <TableHead className="w-32 min-w-[120px]">Lokasi Detail</TableHead>}
              {isColumnVisible('mulai_kerja') && <TableHead className="w-32 min-w-[110px]">Tanggal Mulai</TableHead>}
              {isColumnVisible('pulang_kerja') && <TableHead className="w-32 min-w-[110px]">Tanggal Pulang</TableHead>}
              {isColumnVisible('gaji') && <TableHead className="w-32 min-w-[120px]">Gaji</TableHead>}
              {isColumnVisible('status') && <TableHead className="w-24 min-w-[100px]">Status</TableHead>}
              {isColumnVisible('aksi') && <TableHead className="w-32 min-w-[120px]">Aksi</TableHead>}
            </TableRow>
          </TableHeader>
        <TableBody>
          {filteredData.map((item) => {
            // Render normal row
            return (
              <TableRow 
                key={item.id} 
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => onView && onView(item)}
              >
               {isColumnVisible('avatar') && (
                 <TableCell>
                    <TableRowAvatar
                      foto_siswa={item.siswa?.foto_siswa}
                      foto_url={item.siswa?.foto_url}
                      avatar_url={item.avatar_url}
                      name={item.siswa?.nama}
                      userId={item.id}
                    />
                 </TableCell>
               )}
               {isColumnVisible('nama') && (
                 <TableCell>
                   <SiswaDataFallback siswa={item.siswa} />
                   <DataCompletenessIndicator item={item} />
                 </TableCell>
               )}
              {isColumnVisible('nik') && (
                <TableCell>
                  <div className="text-sm text-muted-foreground">
                    {item.siswa?.nik || (item.siswa_id ? 'NIK tidak tersedia' : '-')}
                  </div>
                </TableCell>
              )}
               {isColumnVisible('kumiai') && (
                 <TableCell>
                   <KumiaiDataFallback kumiai={item.kumiai} />
                 </TableCell>
               )}
               {isColumnVisible('perusahaan') && (
                 <TableCell>
                   <PerusahaanDataFallback perusahaan={item.perusahaan} />
                 </TableCell>
               )}
               {isColumnVisible('program') && (
                 <TableCell>
                   <ProgramDataFallback program={item.program} />
                 </TableCell>
               )}
               {isColumnVisible('jenis_kerja') && (
                 <TableCell>
                   <JenisKerjaDataFallback jenisKerja={item.jenis_kerja} />
                 </TableCell>
               )}
               {isColumnVisible('posisi_kerja') && (
                 <TableCell>
                   <PosisiKerjaDataFallback posisiKerja={item.posisi_kerja} />
                 </TableCell>
               )}
              {isColumnVisible('lpk_mitra') && (
                <TableCell>
                  <LpkMitraDataFallback lpkMitra={item.lpk_mitra} />
                </TableCell>
              )}
              {isColumnVisible('province') && (
                <TableCell>
                  <ProvinceDataFallback province={item.provinsi} />
                </TableCell>
              )}
              {isColumnVisible('regency') && (
                <TableCell>
                  <RegencyDataFallback regency={item.kabupaten} />
                </TableCell>
              )}
              {isColumnVisible('lokasi') && (
                <TableCell>
                  <div className="text-sm">{item.lokasi || '-'}</div>
                </TableCell>
              )}
              {isColumnVisible('mulai_kerja') && (
                <TableCell>
                  <div className="text-sm">{formatDate(item.tanggal_mulai_kerja)}</div>
                </TableCell>
              )}
              {isColumnVisible('pulang_kerja') && (
                <TableCell>
                  <div className="text-sm">{formatDate(item.tanggal_pulang_kerja)}</div>
                </TableCell>
              )}
              {isColumnVisible('gaji') && (
                <TableCell>
                  <div className="font-medium text-sm">
                    {formatCurrency(item.gaji)}
                  </div>
                </TableCell>
              )}
              {isColumnVisible('status') && (
                <TableCell>
                  {getStatusBadge(item.status_magang)}
                </TableCell>
              )}
              {isColumnVisible('aksi') && (
                <TableCell>
                  <div className="flex items-center gap-1">
                    {onView && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          onView(item);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                    {onEdit && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          onEdit(item);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(item.id);
                        }}
                        className="text-destructive hover:text-destructive"
                        disabled={isDeleting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
            );
          })}
        </TableBody>
        </Table>
      </div>
    </div>
  );
}
