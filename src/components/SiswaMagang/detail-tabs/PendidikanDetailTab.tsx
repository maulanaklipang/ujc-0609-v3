import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Edit, Trash2, Download } from "lucide-react";
import { useSiswaPendidikan } from "@/hooks/useSiswaPendidikan";
import { Siswa } from "@/hooks/siswa/types";

interface PendidikanDetailTabProps {
  siswa: Siswa;
  onAddPendidikan: () => void;
}

export function PendidikanDetailTab({ siswa, onAddPendidikan }: PendidikanDetailTabProps) {
  const { pendidikan, isLoading, delete: deletePendidikan } = useSiswaPendidikan(siswa.id);

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data pendidikan ini?')) {
      deletePendidikan(id);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Pendidikan Formal</CardTitle>
          <Button onClick={onAddPendidikan} size="sm">
            <FileText className="w-4 h-4 mr-2" />
            Tambah Pendidikan
          </Button>
        </CardHeader>
        <CardContent>
          {/* Basic Education from Siswa */}
          <div className="mb-6">
            <h4 className="font-medium mb-3">Informasi Sekolah Dasar</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Sekolah</TableHead>
                  <TableHead>Jurusan</TableHead>
                  <TableHead>Tahun Masuk</TableHead>
                  <TableHead>Tahun Lulus</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>{siswa?.nama_sekolah || '-'}</TableCell>
                  <TableCell>{siswa?.jurusan || '-'}</TableCell>
                  <TableCell>{siswa?.tahun_masuk_sekolah || '-'}</TableCell>
                  <TableCell>{siswa?.tahun_lulus_sekolah || '-'}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          
          {/* Additional Education */}
          <div>
            <h4 className="font-medium mb-3">Pendidikan Tambahan</h4>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Memuat data pendidikan...
              </div>
            ) : pendidikan && pendidikan.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jenjang</TableHead>
                    <TableHead>Institusi</TableHead>
                    <TableHead>Jurusan</TableHead>
                    <TableHead>Tahun</TableHead>
                    <TableHead>Nilai</TableHead>
                    <TableHead>Sertifikat</TableHead>
                    <TableHead className="w-24">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendidikan.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.jenjang_pendidikan}</TableCell>
                      <TableCell>{item.nama_institusi}</TableCell>
                      <TableCell>{item.jurusan || '-'}</TableCell>
                      <TableCell>
                        {item.tahun_masuk && item.tahun_lulus 
                          ? `${item.tahun_masuk} - ${item.tahun_lulus}`
                          : item.tahun_masuk || item.tahun_lulus || '-'
                        }
                      </TableCell>
                      <TableCell>{item.nilai_akhir || '-'}</TableCell>
                      <TableCell>
                        {item.sertifikat_url ? (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={item.sertifikat_url} target="_blank" rel="noopener noreferrer">
                              <Download className="w-3 h-3 mr-1" />
                              Lihat
                            </a>
                          </Button>
                        ) : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Belum ada data pendidikan tambahan</p>
                <p className="text-sm">Klik tombol "Tambah Pendidikan" untuk menambahkan data</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}