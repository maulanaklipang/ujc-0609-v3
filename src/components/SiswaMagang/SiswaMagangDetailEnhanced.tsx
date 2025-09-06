import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { X, User, FileText, Users, MapPin, Calendar, Phone, Mail, Eye, EyeOff, Download, Edit, Trash2 } from "lucide-react";
import { UnifiedAvatarDisplay } from "@/components/ui/UnifiedAvatarDisplay";
import { SiswaMagang } from "@/types/siswaMagang";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { SiswaMagangDetailActionButtons } from "./SiswaMagangDetailActionButtons";
import { SiswaMagangDetailFormModals } from "./SiswaMagangDetailFormModals";
import { PendidikanDetailTab } from "./detail-tabs/PendidikanDetailTab";
import { KeluargaDetailTab } from "./detail-tabs/KeluargaDetailTab";
import { LampiranDetailTab } from "./detail-tabs/LampiranDetailTab";

interface SiswaMagangDetailEnhancedProps {
  siswaMagang: SiswaMagang;
  onClose: () => void;
  isInline?: boolean;
}

export function SiswaMagangDetailEnhanced({ siswaMagang, onClose, isInline = false }: SiswaMagangDetailEnhancedProps) {
  const [activeTab, setActiveTab] = useState("biodata");
  const [activeForm, setActiveForm] = useState<string | null>(null);

  const siswa = siswaMagang.siswa;

  // Utility functions
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateAge = (birthDate: string | null) => {
    if (!birthDate) return '-';
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      return age - 1;
    }
    return age;
  };

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'Aktif': return 'default';
      case 'Selesai': return 'secondary';
      case 'Dipulangkan': return 'destructive';
      case 'Cuti': return 'outline';
      default: return 'secondary';
    }
  };

  // Handle escape key to close modal (only for modal mode)
  React.useEffect(() => {
    if (!isInline) {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [onClose, isInline]);

  // Prevent body scroll when modal is open (only for modal mode)
  React.useEffect(() => {
    if (!isInline) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = 'unset';
      };
    }
  }, [isInline]);

  // Handle backdrop click to close modal (only for modal mode)
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (!isInline && e.target === e.currentTarget) {
      onClose();
    }
  };

  // Render as inline component
  if (isInline) {
    return (
      <div className="w-full space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
            <div className="flex items-center space-x-4">
              <CardTitle className="text-xl font-bold">Detail Siswa Magang</CardTitle>
              <Badge variant={getStatusBadgeVariant(siswaMagang.status_magang)}>
                {siswaMagang.status_magang || 'Tidak Diketahui'}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="biodata" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Biodata CV
                </TabsTrigger>
                <TabsTrigger value="pendidikan" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Pendidikan
                </TabsTrigger>
                <TabsTrigger value="keluarga" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Keluarga
                </TabsTrigger>
                <TabsTrigger value="magang" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Info Magang
                </TabsTrigger>
                <TabsTrigger value="lampiran" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Lampiran
                </TabsTrigger>
              </TabsList>

              {/* Biodata CV Tab */}
              <TabsContent value="biodata" className="space-y-6">
                {/* Header dengan Foto dan Info Dasar */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Foto Profil */}
                  <div className="flex flex-col items-center">
                    <UnifiedAvatarDisplay
                      foto_siswa={siswa?.foto_siswa}
                      foto_url={siswa?.foto_url}
                      avatar_url={siswaMagang.avatar_url}
                      name={siswa?.nama}
                      size="portrait"
                      showPhotoIndicator={true}
                      showEditButton={true}
                      showStatusBadge={true}
                      onEditClick={() => setActiveForm('photo')}
                      userId={siswaMagang.id}
                      borderStyle="thick"
                      className="mb-2"
                    />
                  </div>

                  {/* Informasi Dasar */}
                  <div className="lg:col-span-3">
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium w-48">Nama Lengkap</TableCell>
                          <TableCell>{siswa?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">NIK</TableCell>
                          <TableCell>{siswa?.nik || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Tempat, Tanggal Lahir</TableCell>
                          <TableCell>
                            {siswa?.tempat_lahir ? `${siswa.tempat_lahir}, ` : ''}{formatDate(siswa?.tanggal_lahir)}
                            {siswa?.tanggal_lahir && (
                              <span className="ml-2 text-sm text-gray-500">
                                ({calculateAge(siswa.tanggal_lahir)} tahun)
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Jenis Kelamin</TableCell>
                          <TableCell>{siswa?.jenis_kelamin || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Status Pernikahan</TableCell>
                          <TableCell>{siswa?.status_pernikahan || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Agama</TableCell>
                          <TableCell>{siswa?.agama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Alamat</TableCell>
                          <TableCell>{siswa?.alamat || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Telepon</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            {siswa?.telepon || '-'}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Email</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {siswa?.email || '-'}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* 4-Column Grid for Data Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Data Fisik & Kesehatan */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Data Fisik & Kesehatan</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Tinggi Badan</TableCell>
                            <TableCell className="text-sm">{siswa?.tinggi_badan ? `${siswa.tinggi_badan} cm` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Berat Badan</TableCell>
                            <TableCell className="text-sm">{siswa?.berat_badan ? `${siswa.berat_badan} kg` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Golongan Darah</TableCell>
                            <TableCell className="text-sm">{siswa?.golongan_darah || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Ukuran Sepatu</TableCell>
                            <TableCell className="text-sm">{siswa?.ukuran_sepatu || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Ukuran Kepala</TableCell>
                            <TableCell className="text-sm">{siswa?.ukuran_kepala ? `${siswa.ukuran_kepala} cm` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Ukuran Pinggang</TableCell>
                            <TableCell className="text-sm">{siswa?.ukuran_pinggang ? `${siswa.ukuran_pinggang} cm` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Mata Kanan</TableCell>
                            <TableCell className="flex items-center gap-1 text-sm">
                              <Eye className="w-3 h-3" />
                              {siswa?.mata_kanan || '-'}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Mata Kiri</TableCell>
                            <TableCell className="flex items-center gap-1 text-sm">
                              <Eye className="w-3 h-3" />
                              {siswa?.mata_kiri || '-'}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Buta Warna</TableCell>
                            <TableCell className="flex items-center gap-1 text-sm">
                              {siswa?.buta_warna ? <EyeOff className="w-3 h-3 text-red-500" /> : <Eye className="w-3 h-3 text-green-500" />}
                              {siswa?.buta_warna ? 'Ya' : 'Tidak'}
                              {siswa?.warna_buta && <span className="text-xs text-muted-foreground">({siswa.warna_buta})</span>}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Penggunaan Tangan</TableCell>
                            <TableCell className="text-sm">{siswa?.penggunaan_tangan || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Kebiasaan & Lifestyle */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Kebiasaan & Lifestyle</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Merokok Sekarang</TableCell>
                            <TableCell className="text-sm">{siswa?.merokok_sekarang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Merokok di Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.merokok_jepang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Minum Sake</TableCell>
                            <TableCell className="text-sm">{siswa?.minum_sake || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Hobi</TableCell>
                            <TableCell className="text-sm">{siswa?.hobi || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Bakat Khusus</TableCell>
                            <TableCell className="text-sm">{siswa?.bakat_khusus || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Kelebihan</TableCell>
                            <TableCell className="text-sm">{siswa?.kelebihan || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Kekurangan</TableCell>
                            <TableCell className="text-sm">{siswa?.kekurangan || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Target & Motivasi */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Target & Motivasi</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Target Gaji</TableCell>
                            <TableCell className="text-sm">{siswa?.target_gaji || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Target Menabung</TableCell>
                            <TableCell className="text-sm">{siswa?.target_menabung || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Tujuan ke Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.tujuan_jepang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Visi</TableCell>
                            <TableCell className="text-sm">{siswa?.visi || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Minat</TableCell>
                            <TableCell className="text-sm">{siswa?.minat || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Pengalaman Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.pengalaman_jepang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Skill Bahasa Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.skill_bahasa_jepang || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Informasi LPK */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Informasi LPK</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Tanggal Masuk LPK</TableCell>
                            <TableCell className="text-sm">{formatDate(siswa?.tanggal_masuk_lpk)}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Lama Belajar</TableCell>
                            <TableCell className="text-sm">{siswa?.lama_belajar || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Catatan</TableCell>
                            <TableCell className="text-sm">{siswa?.catatan || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Pendidikan Tab */}
              <TabsContent value="pendidikan" className="space-y-6">
                <PendidikanDetailTab 
                  siswa={siswa}
                  onAddPendidikan={() => setActiveForm('pendidikan')}
                />
              </TabsContent>

              {/* Keluarga Tab */}
              <TabsContent value="keluarga" className="space-y-6">
                <KeluargaDetailTab 
                  siswaId={siswa.id}
                  onAddKeluargaIndonesia={() => setActiveForm('keluarga-indonesia')}
                  onAddKeluargaJepang={() => setActiveForm('keluarga-jepang')}
                  onAddKontakKeluarga={() => setActiveForm('kontak-keluarga')}
                />
              </TabsContent>

              {/* Magang Tab */}
              <TabsContent value="magang" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informasi Magang</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium w-48">Kumiai</TableCell>
                          <TableCell>{siswaMagang.kumiai?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Perusahaan</TableCell>
                          <TableCell>{siswaMagang.perusahaan?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Program</TableCell>
                          <TableCell>{siswaMagang.program?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Jenis Kerja</TableCell>
                          <TableCell>{siswaMagang.jenis_kerja?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Posisi Kerja</TableCell>
                          <TableCell>{siswaMagang.posisi_kerja?.posisi || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">LPK Mitra</TableCell>
                          <TableCell>{siswaMagang.lpk_mitra?.nama_lpk || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Lokasi</TableCell>
                          <TableCell>
                            {siswaMagang.provinsi?.nama && siswaMagang.kabupaten?.nama
                              ? `${siswaMagang.kabupaten.nama}, ${siswaMagang.provinsi.nama}`
                              : siswaMagang.lokasi || '-'
                            }
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Tanggal Mulai Kerja</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {formatDate(siswaMagang.tanggal_mulai_kerja)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Tanggal Pulang</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {formatDate(siswaMagang.tanggal_pulang_kerja)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Gaji</TableCell>
                          <TableCell>{formatCurrency(siswaMagang.gaji)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Status Magang</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(siswaMagang.status_magang)}>
                              {siswaMagang.status_magang || 'Tidak Diketahui'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Lampiran Tab */}
              <TabsContent value="lampiran" className="space-y-6">
                <LampiranDetailTab 
                  siswaId={siswa.id}
                  onAddLampiran={() => setActiveForm('lampiran')}
                />
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="mt-6 pt-6 border-t">
              <SiswaMagangDetailActionButtons 
                siswaMagang={siswaMagang}
                onEdit={() => setActiveForm('edit-siswa')}
                onVerify={() => setActiveForm('verify')}
                onPrint={() => {}}
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Modals */}
        <SiswaMagangDetailFormModals
          activeForm={activeForm}
          onClose={() => setActiveForm(null)}
          siswaMagang={siswaMagang}
        />
      </div>
    );
  }

  // Modal version (default behavior)
  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <Card className="w-full max-w-7xl max-h-[90vh] animate-in fade-in-0 zoom-in-95 duration-200 flex flex-col bg-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b shrink-0">
          <div className="flex items-center space-x-4">
            <CardTitle className="text-xl font-bold">Detail Siswa Magang</CardTitle>
            <Badge variant={getStatusBadgeVariant(siswaMagang.status_magang)}>
              {siswaMagang.status_magang || 'Tidak Diketahui'}
            </Badge>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="hover:bg-gray-100">
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        
        <ScrollArea className="flex-1">
          <CardContent className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="biodata" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Biodata CV
                </TabsTrigger>
                <TabsTrigger value="pendidikan" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Pendidikan
                </TabsTrigger>
                <TabsTrigger value="keluarga" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Keluarga
                </TabsTrigger>
                <TabsTrigger value="magang" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Info Magang
                </TabsTrigger>
                <TabsTrigger value="lampiran" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Lampiran
                </TabsTrigger>
              </TabsList>

              {/* Biodata CV Tab */}
              <TabsContent value="biodata" className="space-y-6">
                {/* Same content as inline version */}
                {/* Header dengan Foto dan Info Dasar */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                  {/* Foto Profil */}
                  <div className="flex flex-col items-center">
                    <div className="w-48 h-60 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200">
                      <UnifiedAvatarDisplay
                        foto_siswa={siswa?.foto_siswa}
                        foto_url={siswa?.foto_url}
                        avatar_url={siswaMagang.avatar_url}
                        name={siswa?.nama}
                        size="portrait"
                        showPhotoIndicator={true}
                        userId={siswaMagang.id}
                        borderStyle="none"
                      />
                    </div>
                    <Button 
                      onClick={() => setActiveForm('photo')} 
                      variant="outline" 
                      size="sm" 
                      className="mt-2"
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Edit Foto
                    </Button>
                  </div>

                  {/* Informasi Dasar */}
                  <div className="lg:col-span-3">
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium w-48">Nama Lengkap</TableCell>
                          <TableCell>{siswa?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">NIK</TableCell>
                          <TableCell>{siswa?.nik || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Tempat, Tanggal Lahir</TableCell>
                          <TableCell>
                            {siswa?.tempat_lahir ? `${siswa.tempat_lahir}, ` : ''}{formatDate(siswa?.tanggal_lahir)}
                            {siswa?.tanggal_lahir && (
                              <span className="ml-2 text-sm text-gray-500">
                                ({calculateAge(siswa.tanggal_lahir)} tahun)
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Jenis Kelamin</TableCell>
                          <TableCell>{siswa?.jenis_kelamin || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Status Pernikahan</TableCell>
                          <TableCell>{siswa?.status_pernikahan || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Agama</TableCell>
                          <TableCell>{siswa?.agama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Alamat</TableCell>
                          <TableCell>{siswa?.alamat || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Telepon</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            {siswa?.telepon || '-'}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Email</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Mail className="w-4 h-4" />
                            {siswa?.email || '-'}
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* 4-Column Grid for Data Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Data Fisik & Kesehatan */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Data Fisik & Kesehatan</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Tinggi Badan</TableCell>
                            <TableCell className="text-sm">{siswa?.tinggi_badan ? `${siswa.tinggi_badan} cm` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Berat Badan</TableCell>
                            <TableCell className="text-sm">{siswa?.berat_badan ? `${siswa.berat_badan} kg` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Golongan Darah</TableCell>
                            <TableCell className="text-sm">{siswa?.golongan_darah || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Ukuran Sepatu</TableCell>
                            <TableCell className="text-sm">{siswa?.ukuran_sepatu || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Ukuran Kepala</TableCell>
                            <TableCell className="text-sm">{siswa?.ukuran_kepala ? `${siswa.ukuran_kepala} cm` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Ukuran Pinggang</TableCell>
                            <TableCell className="text-sm">{siswa?.ukuran_pinggang ? `${siswa.ukuran_pinggang} cm` : '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Mata Kanan</TableCell>
                            <TableCell className="flex items-center gap-1 text-sm">
                              <Eye className="w-3 h-3" />
                              {siswa?.mata_kanan || '-'}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Mata Kiri</TableCell>
                            <TableCell className="flex items-center gap-1 text-sm">
                              <Eye className="w-3 h-3" />
                              {siswa?.mata_kiri || '-'}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Buta Warna</TableCell>
                            <TableCell className="flex items-center gap-1 text-sm">
                              {siswa?.buta_warna ? <EyeOff className="w-3 h-3 text-red-500" /> : <Eye className="w-3 h-3 text-green-500" />}
                              {siswa?.buta_warna ? 'Ya' : 'Tidak'}
                              {siswa?.warna_buta && <span className="text-xs text-muted-foreground">({siswa.warna_buta})</span>}
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Penggunaan Tangan</TableCell>
                            <TableCell className="text-sm">{siswa?.penggunaan_tangan || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Kebiasaan & Lifestyle */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Kebiasaan & Lifestyle</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Merokok Sekarang</TableCell>
                            <TableCell className="text-sm">{siswa?.merokok_sekarang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Merokok di Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.merokok_jepang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Minum Sake</TableCell>
                            <TableCell className="text-sm">{siswa?.minum_sake || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Hobi</TableCell>
                            <TableCell className="text-sm">{siswa?.hobi || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Bakat Khusus</TableCell>
                            <TableCell className="text-sm">{siswa?.bakat_khusus || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Kelebihan</TableCell>
                            <TableCell className="text-sm">{siswa?.kelebihan || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Kekurangan</TableCell>
                            <TableCell className="text-sm">{siswa?.kekurangan || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Target & Motivasi */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Target & Motivasi</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Target Gaji</TableCell>
                            <TableCell className="text-sm">{siswa?.target_gaji || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Target Menabung</TableCell>
                            <TableCell className="text-sm">{siswa?.target_menabung || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Tujuan ke Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.tujuan_jepang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Visi</TableCell>
                            <TableCell className="text-sm">{siswa?.visi || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Minat</TableCell>
                            <TableCell className="text-sm">{siswa?.minat || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Pengalaman Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.pengalaman_jepang || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Skill Bahasa Jepang</TableCell>
                            <TableCell className="text-sm">{siswa?.skill_bahasa_jepang || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  {/* Informasi LPK */}
                  <Card className="h-fit">
                    <CardHeader>
                      <CardTitle className="text-lg">Informasi LPK</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableBody>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Tanggal Masuk LPK</TableCell>
                            <TableCell className="text-sm">{formatDate(siswa?.tanggal_masuk_lpk)}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Lama Belajar</TableCell>
                            <TableCell className="text-sm">{siswa?.lama_belajar || '-'}</TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell className="font-medium text-sm">Catatan</TableCell>
                            <TableCell className="text-sm">{siswa?.catatan || '-'}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Pendidikan Tab */}
              <TabsContent value="pendidikan" className="space-y-6">
                <PendidikanDetailTab 
                  siswa={siswa}
                  onAddPendidikan={() => setActiveForm('pendidikan')}
                />
              </TabsContent>

              {/* Keluarga Tab */}
              <TabsContent value="keluarga" className="space-y-6">
                <KeluargaDetailTab 
                  siswaId={siswa.id}
                  onAddKeluargaIndonesia={() => setActiveForm('keluarga-indonesia')}
                  onAddKeluargaJepang={() => setActiveForm('keluarga-jepang')}
                  onAddKontakKeluarga={() => setActiveForm('kontak-keluarga')}
                />
              </TabsContent>

              {/* Magang Tab */}
              <TabsContent value="magang" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Informasi Magang</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableBody>
                        <TableRow>
                          <TableCell className="font-medium w-48">Kumiai</TableCell>
                          <TableCell>{siswaMagang.kumiai?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Perusahaan</TableCell>
                          <TableCell>{siswaMagang.perusahaan?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Program</TableCell>
                          <TableCell>{siswaMagang.program?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Jenis Kerja</TableCell>
                          <TableCell>{siswaMagang.jenis_kerja?.nama || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Posisi Kerja</TableCell>
                          <TableCell>{siswaMagang.posisi_kerja?.posisi || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">LPK Mitra</TableCell>
                          <TableCell>{siswaMagang.lpk_mitra?.nama_lpk || '-'}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Lokasi</TableCell>
                          <TableCell>
                            {siswaMagang.provinsi?.nama && siswaMagang.kabupaten?.nama
                              ? `${siswaMagang.kabupaten.nama}, ${siswaMagang.provinsi.nama}`
                              : siswaMagang.lokasi || '-'
                            }
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Tanggal Mulai Kerja</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {formatDate(siswaMagang.tanggal_mulai_kerja)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Tanggal Pulang</TableCell>
                          <TableCell className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            {formatDate(siswaMagang.tanggal_pulang_kerja)}
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Gaji</TableCell>
                          <TableCell>{formatCurrency(siswaMagang.gaji)}</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell className="font-medium">Status Magang</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(siswaMagang.status_magang)}>
                              {siswaMagang.status_magang || 'Tidak Diketahui'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Lampiran Tab */}
              <TabsContent value="lampiran" className="space-y-6">
                <LampiranDetailTab 
                  siswaId={siswa.id}
                  onAddLampiran={() => setActiveForm('lampiran')}
                />
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="mt-6 pt-6 border-t">
              <SiswaMagangDetailActionButtons 
                siswaMagang={siswaMagang}
                onEdit={() => setActiveForm('edit-siswa')}
                onVerify={() => setActiveForm('verify')}
                onPrint={() => {}}
              />
            </div>
          </CardContent>
        </ScrollArea>

        {/* Form Modals */}
        <SiswaMagangDetailFormModals
          activeForm={activeForm}
          onClose={() => setActiveForm(null)}
          siswaMagang={siswaMagang}
        />
      </Card>
    </div>
  );
}