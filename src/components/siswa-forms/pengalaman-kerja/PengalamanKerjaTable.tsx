import React from 'react';
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2 } from "lucide-react";
import { SiswaPengalamanKerja } from "@/hooks/useSiswaPengalamanKerja";

interface PengalamanKerjaTableProps {
  pengalamanKerja: SiswaPengalamanKerja[];
  onEdit: (item: SiswaPengalamanKerja) => void;
  onDelete: (id: string) => void;
  isUpdating: boolean;
  isDeleting: boolean;
}

export function PengalamanKerjaTable({ pengalamanKerja, onEdit, onDelete, isUpdating, isDeleting }: PengalamanKerjaTableProps) {
  if (pengalamanKerja.length === 0) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        Belum ada data pengalaman kerja
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama Perusahaan</TableHead>
            <TableHead>Jenis Pekerjaan</TableHead>
            <TableHead>Tahun Masuk</TableHead>
            <TableHead>Tahun Keluar</TableHead>
            <TableHead className="w-[100px]">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pengalamanKerja.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="font-medium">{item.nama_perusahaan}</TableCell>
              <TableCell>{item.jenis_pekerjaan || '-'}</TableCell>
              <TableCell>{item.tahun_masuk || '-'}</TableCell>
              <TableCell>{item.tahun_keluar || '-'}</TableCell>
              <TableCell>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(item)}
                    disabled={isUpdating}
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(item.id)}
                    disabled={isDeleting}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}