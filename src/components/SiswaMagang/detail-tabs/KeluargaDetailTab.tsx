import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, Phone, Trash2, UserPlus } from "lucide-react";
import { useSiswaKeluargaIndonesia } from "@/hooks/useSiswaKeluargaIndonesia";
import { useSiswaKeluargaJepang } from "@/hooks/useSiswaKeluargaJepang";
import { useSiswaKontakKeluarga } from "@/hooks/useSiswaKontakKeluarga";

interface KeluargaDetailTabProps {
  siswaId: string;
  onAddKeluargaIndonesia: () => void;
  onAddKeluargaJepang: () => void;
  onAddKontakKeluarga: () => void;
}

export function KeluargaDetailTab({ 
  siswaId, 
  onAddKeluargaIndonesia, 
  onAddKeluargaJepang, 
  onAddKontakKeluarga 
}: KeluargaDetailTabProps) {
  const { 
    keluargaIndonesia, 
    isLoading: loadingIndonesia, 
    delete: deleteKeluargaIndonesia 
  } = useSiswaKeluargaIndonesia(siswaId);
  
  const { 
    keluargaJepang, 
    isLoading: loadingJepang, 
    delete: deleteKeluargaJepang 
  } = useSiswaKeluargaJepang(siswaId);
  
  const { 
    kontakKeluarga, 
    isLoading: loadingKontak, 
    delete: deleteKontakKeluarga 
  } = useSiswaKontakKeluarga(siswaId);

  const handleDeleteIndonesia = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data keluarga Indonesia ini?')) {
      deleteKeluargaIndonesia(id);
    }
  };

  const handleDeleteJepang = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data keluarga Jepang ini?')) {
      deleteKeluargaJepang(id);
    }
  };

  const handleDeleteKontak = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data kontak keluarga ini?')) {
      deleteKontakKeluarga(id);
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

  return (
    <div className="space-y-6">
      {/* Keluarga Indonesia & Jepang */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Keluarga Indonesia */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Keluarga di Indonesia</CardTitle>
            <Button onClick={onAddKeluargaIndonesia} size="sm">
              <UserPlus className="w-4 h-4 mr-2" />
              Tambah
            </Button>
          </CardHeader>
          <CardContent>
            {loadingIndonesia ? (
              <div className="text-center py-8 text-muted-foreground">
                Memuat data keluarga Indonesia...
              </div>
            ) : keluargaIndonesia && keluargaIndonesia.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Hubungan</TableHead>
                    <TableHead>Umur</TableHead>
                    <TableHead>Pekerjaan</TableHead>
                    <TableHead className="w-16">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keluargaIndonesia.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.nama}</TableCell>
                      <TableCell>{item.hubungan || '-'}</TableCell>
                      <TableCell>{item.umur ? `${item.umur} tahun` : '-'}</TableCell>
                      <TableCell>{item.pekerjaan || '-'}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDeleteIndonesia(item.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Belum ada data keluarga di Indonesia</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Keluarga Jepang */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Keluarga di Jepang</CardTitle>
            <Button onClick={onAddKeluargaJepang} size="sm">
              <UserPlus className="w-4 h-4 mr-2" />
              Tambah
            </Button>
          </CardHeader>
          <CardContent>
            {loadingJepang ? (
              <div className="text-center py-8 text-muted-foreground">
                Memuat data keluarga Jepang...
              </div>
            ) : keluargaJepang && keluargaJepang.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Hubungan</TableHead>
                    <TableHead>Umur</TableHead>
                    <TableHead>Pekerjaan</TableHead>
                    <TableHead className="w-16">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {keluargaJepang.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.nama}</TableCell>
                      <TableCell>{item.hubungan || '-'}</TableCell>
                      <TableCell>{item.umur ? `${item.umur} tahun` : '-'}</TableCell>
                      <TableCell>{item.pekerjaan || '-'}</TableCell>
                      <TableCell>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDeleteJepang(item.id)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Belum ada data keluarga di Jepang</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Kontak Keluarga */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Kontak Keluarga</CardTitle>
          <Button onClick={onAddKontakKeluarga} size="sm">
            <Phone className="w-4 h-4 mr-2" />
            Tambah Kontak
          </Button>
        </CardHeader>
        <CardContent>
          {loadingKontak ? (
            <div className="text-center py-8 text-muted-foreground">
              Memuat data kontak keluarga...
            </div>
          ) : kontakKeluarga && kontakKeluarga.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Alamat</TableHead>
                  <TableHead>No. HP</TableHead>
                  <TableHead>Penghasilan</TableHead>
                  <TableHead className="w-16">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kontakKeluarga.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.nama}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {item.alamat && <div>{item.alamat}</div>}
                        {item.rt_rw && <div>RT/RW: {item.rt_rw}</div>}
                        {item.kelurahan && <div>Kel. {item.kelurahan}</div>}
                        {item.kecamatan && <div>Kec. {item.kecamatan}</div>}
                        {item.kab_kota && item.provinsi && (
                          <div>{item.kab_kota}, {item.provinsi}</div>
                        )}
                        {item.kode_pos && <div>{item.kode_pos}</div>}
                      </div>
                    </TableCell>
                    <TableCell>{item.no_hp || '-'}</TableCell>
                    <TableCell>{formatCurrency(item.penghasilan_per_bulan)}</TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleDeleteKontak(item.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Phone className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Belum ada data kontak keluarga</p>
              <p className="text-sm">Klik tombol "Tambah Kontak" untuk menambahkan data</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}