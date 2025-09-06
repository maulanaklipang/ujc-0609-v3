import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { CVRiwayatHidupService } from "@/services/cvRiwayatHidupService";
import { CVPdfService } from "@/services/cvPdfService";
import { CVFormData, CVPendidikan, CVPengalamanKerja, CVKeterampilan } from "@/types/cvRiwayatHidup";
import { Plus, Trash2, Save, Download } from "lucide-react";

interface CVRiwayatHidupFormProps {
  siswaMagangId: string;
  onSave?: () => void;
}

export function CVRiwayatHidupForm({ siswaMagangId, onSave }: CVRiwayatHidupFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<CVFormData>({
    cv_riwayat_hidup: {
      nama_romawi: '',
      nama_kanji: '',
      jenis_kelamin: '',
      tanggal_lahir: '',
      kewarganegaraan: 'インドネシア',
      bahasa_ibu: 'Bahasa Indonesia',
      alamat_sekarang: '',
      tahun: new Date().getFullYear(),
      bulan: new Date().getMonth() + 1,
      hari: new Date().getDate(),
    },
    cv_pendidikan: [],
    cv_pengalaman_kerja: [],
    cv_keterampilan: [],
    cv_pengalaman_jepang: {
      pernah_ke_jepang: false,
      jika_pernah_bekerja: false,
      tipe_perusahaan_a: false,
      tipe_perusahaan_b: false,
      tipe_perusahaan_c: false,
      tipe_lembaga_d: false,
      tipe_lembaga_e: false,
      tipe_lembaga_f: false,
      sertifikat_eligibilitas: false,
    }
  });

  useEffect(() => {
    loadCVData();
  }, [siswaMagangId]);

  const loadCVData = async () => {
    if (!siswaMagangId) {
      console.log('No siswaMagangId provided, skipping CV data load');
      return;
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(siswaMagangId)) {
      console.log('Invalid UUID format for siswaMagangId:', siswaMagangId);
      toast({
        title: "Info",
        description: "Form CV siap untuk diisi (data baru)",
      });
      return;
    }

    try {
      setIsLoading(true);
      const data = await CVRiwayatHidupService.getCVBySiswaMagangId(siswaMagangId);
      if (data) {
        setFormData(data);
        toast({
          title: "Berhasil",
          description: "Data CV berhasil dimuat",
        });
      }
    } catch (error) {
      console.error('Error loading CV data:', error);
      toast({
        title: "Info",
        description: "Belum ada data CV tersimpan, form siap untuk diisi",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);

      // Bersihkan baris kosong agar tidak menyebabkan error DB
      const cleanedFormData: CVFormData = {
        ...formData,
        cv_pendidikan: (formData.cv_pendidikan || []).filter((p) => {
          const nama = (p as any).nama_sekolah?.toString().trim();
          return Boolean(nama);
        }),
        cv_pengalaman_kerja: (formData.cv_pengalaman_kerja || []).filter((p) => {
          const nama = (p as any).nama_perusahaan?.toString().trim();
          const jenis = (p as any).jenis_pekerjaan?.toString().trim();
          const dari = (p as any).jangka_waktu_dari?.toString().trim();
          const sampai = (p as any).jangka_waktu_sampai?.toString().trim();
          return Boolean(nama || jenis || dari || sampai);
        }),
        cv_keterampilan: (formData.cv_keterampilan || []).filter((k) => {
          const jenisPekerjaan = (k as any).jenis_pekerjaan?.toString().trim();
          const jenisKerja = (k as any).jenis_kerja?.toString().trim();
          const pengalaman = Number((k as any).pengalaman_tahun || 0);
          const target = Number((k as any).target_tahun || 0);
          return Boolean(jenisPekerjaan || jenisKerja || pengalaman > 0 || target > 0);
        }),
      };

      await CVRiwayatHidupService.saveCV(siswaMagangId, cleanedFormData);
      toast({
        title: "Berhasil",
        description: "CV berhasil disimpan",
      });
      onSave?.();
    } catch (error: any) {
      console.error('Error saving CV:', error);
      const message = error?.message || error?.error?.message || 'Gagal menyimpan CV';
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setIsLoading(true);
      const siswaName = formData.cv_riwayat_hidup.nama_romawi || 'CV_Peserta_Magang';
      await CVPdfService.generateCVPdf(formData, siswaName);
      toast({
        title: "Berhasil",
        description: "PDF CV berhasil diunduh",
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        title: "Error",
        description: "Gagal membuat PDF CV",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Helper functions for dynamic sections
  const addPendidikan = () => {
    const newPendidikan: Partial<CVPendidikan> = {
      id: `temp-${Date.now()}`,
      cv_riwayat_hidup_id: '',
      jangka_waktu_dari: '',
      jangka_waktu_sampai: '',
      nama_sekolah: '',
      tingkat_sekolah: '',
      created_at: '',
      updated_at: ''
    };
    setFormData(prev => ({
      ...prev,
      cv_pendidikan: [...prev.cv_pendidikan, newPendidikan as CVPendidikan]
    }));
  };

  const removePendidikan = (index: number) => {
    setFormData(prev => ({
      ...prev,
      cv_pendidikan: prev.cv_pendidikan.filter((_, i) => i !== index)
    }));
  };

  const addPengalamanKerja = () => {
    const newPengalaman: Partial<CVPengalamanKerja> = {
      id: `temp-${Date.now()}`,
      cv_riwayat_hidup_id: '',
      jangka_waktu_dari: '',
      jangka_waktu_sampai: '',
      nama_perusahaan: '',
      jenis_pekerjaan: '',
      created_at: '',
      updated_at: ''
    };
    setFormData(prev => ({
      ...prev,
      cv_pengalaman_kerja: [...prev.cv_pengalaman_kerja, newPengalaman as CVPengalamanKerja]
    }));
  };

  const removePengalamanKerja = (index: number) => {
    setFormData(prev => ({
      ...prev,
      cv_pengalaman_kerja: prev.cv_pengalaman_kerja.filter((_, i) => i !== index)
    }));
  };

  const addKeterampilan = () => {
    const newKeterampilan: Partial<CVKeterampilan> = {
      id: `temp-${Date.now()}`,
      cv_riwayat_hidup_id: '',
      jenis_pekerjaan: '',
      pengalaman_tahun: 0,
      jenis_kerja: '',
      target_tahun: 0,
      created_at: '',
      updated_at: ''
    };
    setFormData(prev => ({
      ...prev,
      cv_keterampilan: [...prev.cv_keterampilan, newKeterampilan as CVKeterampilan]
    }));
  };

  const removeKeterampilan = (index: number) => {
    setFormData(prev => ({
      ...prev,
      cv_keterampilan: prev.cv_keterampilan.filter((_, i) => i !== index)
    }));
  };

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header with Japanese formatting */}
      <Card>
        <CardHeader className="text-center">
          <div className="text-sm text-gray-600 mb-2">
            参考様式第1〜3号 （規則第8条第4号関係）　　　　　　　　　　　　　　（日本工業規格A列4）
          </div>
          <div className="text-sm text-gray-600 mb-2">
            Rujukan Formulir nomor 1-3 (Berhubungan dengan Peraturan pasal 8 nomor 4)　（Standar Industri Jepang ukuran A4）
          </div>
          <div className="text-2xl font-bold mb-4">
            技　　能　　実　　習　　生　　の　　履　　歴　　書
          </div>
          <div className="text-xl font-bold">
            Riwayat Hidup Peserta Pemagangan Teknis
          </div>
          <div className="flex justify-end space-x-4 text-sm mt-4">
            <span>{formData.cv_riwayat_hidup.tahun || new Date().getFullYear()} 年</span>
            <span>{formData.cv_riwayat_hidup.bulan || new Date().getMonth() + 1} 月</span>
            <span>{formData.cv_riwayat_hidup.hari || new Date().getDate()} 日</span>
            <span>作成</span>
          </div>
        </CardHeader>
        <CardContent>
          {/* Date inputs */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div>
              <Label>Tahun / 年</Label>
              <Input
                type="number"
                value={formData.cv_riwayat_hidup.tahun || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, tahun: parseInt(e.target.value) || 0 }
                }))}
              />
            </div>
            <div>
              <Label>Bulan / 月</Label>
              <Input
                type="number"
                min="1"
                max="12"
                value={formData.cv_riwayat_hidup.bulan || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, bulan: parseInt(e.target.value) || 0 }
                }))}
              />
            </div>
            <div>
              <Label>Hari / 日</Label>
              <Input
                type="number"
                min="1"
                max="31"
                value={formData.cv_riwayat_hidup.hari || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, hari: parseInt(e.target.value) || 0 }
                }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information Table */}
      <Card>
        <CardContent className="p-0">
          <table className="w-full border-collapse border border-gray-300">
            <tbody>
              {/* Row 1: Name and Gender */}
              <tr>
                <td className="border border-gray-300 p-3 bg-gray-50 w-32">
                  <div className="text-sm">①氏名</div>
                  <div className="text-sm">Nama</div>
                  <div className="text-sm">lengkap</div>
                </td>
                <td className="border border-gray-300 p-3 w-40">
                  <div className="text-sm mb-1">ローマ字</div>
                  <div className="text-sm mb-2">Huruf Romawi</div>
                  <Input
                    value={formData.cv_riwayat_hidup.nama_romawi || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, nama_romawi: e.target.value }
                    }))}
                    placeholder="BAROKAH"
                  />
                </td>
                <td className="border border-gray-300 p-3 w-32">
                  <div className="text-sm">②性別</div>
                  <div className="text-sm">Jenis Kelamin</div>
                </td>
                <td className="border border-gray-300 p-3">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <span>男</span>
                      <span>•</span>
                      <span>女</span>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <span>Laki-laki</span>
                      <span>•</span>
                      <span>Perempuan</span>
                    </div>
                  </div>
                  <Select
                    value={formData.cv_riwayat_hidup.jenis_kelamin || ''}
                    onValueChange={(value) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, jenis_kelamin: value }
                    }))}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Pilih jenis kelamin" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="男">男 (Laki-laki)</SelectItem>
                      <SelectItem value="女">女 (Perempuan)</SelectItem>
                    </SelectContent>
                  </Select>
                </td>
              </tr>

              {/* Row 2: Kanji Name and Birth Date */}
              <tr>
                <td className="border border-gray-300 p-3 bg-gray-50"></td>
                <td className="border border-gray-300 p-3">
                  <div className="text-sm mb-1">漢字</div>
                  <div className="text-sm mb-2">Kanji</div>
                  <Input
                    value={formData.cv_riwayat_hidup.nama_kanji || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, nama_kanji: e.target.value }
                    }))}
                    placeholder="バロカー"
                  />
                </td>
                <td className="border border-gray-300 p-3">
                  <div className="text-sm">③生年月日</div>
                  <div className="text-sm">Tanggal lahir</div>
                </td>
                <td className="border border-gray-300 p-3">
                  <div className="text-sm mb-2">2001年 7月 25日（20 歳）</div>
                  <div className="text-sm mb-2">Thn. Bln. Tgl. ( Thn )</div>
                  <Input
                    type="date"
                    value={formData.cv_riwayat_hidup.tanggal_lahir || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, tanggal_lahir: e.target.value }
                    }))}
                  />
                </td>
              </tr>

              {/* Row 3: Nationality and Language */}
              <tr>
                <td className="border border-gray-300 p-3 bg-gray-50">
                  <div className="text-sm">④国籍（国又は地域）</div>
                  <div className="text-sm">Kewarganegaraan</div>
                  <div className="text-sm">(Negara atau Daerah)</div>
                </td>
                <td className="border border-gray-300 p-3">
                  <Input
                    value={formData.cv_riwayat_hidup.kewarganegaraan || 'インドネシア'}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, kewarganegaraan: e.target.value }
                    }))}
                  />
                </td>
                <td className="border border-gray-300 p-3">
                  <div className="text-sm">⑤母国語</div>
                  <div className="text-sm">Bahasa Ibu</div>
                </td>
                <td className="border border-gray-300 p-3">
                  <Input
                    value={formData.cv_riwayat_hidup.bahasa_ibu || 'Bahasa Indonesia'}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, bahasa_ibu: e.target.value }
                    }))}
                  />
                </td>
              </tr>

              {/* Row 4: Current Address */}
              <tr>
                <td className="border border-gray-300 p-3 bg-gray-50">
                  <div className="text-sm">⑥現住所</div>
                  <div className="text-sm">Alamat sekarang</div>
                </td>
                <td className="border border-gray-300 p-3" colSpan={3}>
                  <Textarea
                    value={formData.cv_riwayat_hidup.alamat_sekarang || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_riwayat_hidup: { ...prev.cv_riwayat_hidup, alamat_sekarang: e.target.value }
                    }))}
                    placeholder="DUSUN MLARAN RT. 003/ RW. 006 KEL. GIYONO KEC. JUMO, KAB. TEMANGGUNG"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Education Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>⑦学歴 (Pendidikan)</span>
            <Button onClick={addPendidikan} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Tambah
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 p-3 text-sm">期間 Jangka waktu</th>
                <th className="border border-gray-300 p-3 text-sm">学校名 Nama Sekolah</th>
                <th className="border border-gray-300 p-3 text-sm">Tingkat</th>
                <th className="border border-gray-300 p-3 text-sm">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {formData.cv_pendidikan.map((pendidikan, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 p-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="date"
                        value={pendidikan.jangka_waktu_dari || ''}
                        onChange={(e) => {
                          const newPendidikan = [...formData.cv_pendidikan];
                          newPendidikan[index] = { ...newPendidikan[index], jangka_waktu_dari: e.target.value };
                          setFormData(prev => ({ ...prev, cv_pendidikan: newPendidikan }));
                        }}
                      />
                      <Input
                        type="date"
                        value={pendidikan.jangka_waktu_sampai || ''}
                        onChange={(e) => {
                          const newPendidikan = [...formData.cv_pendidikan];
                          newPendidikan[index] = { ...newPendidikan[index], jangka_waktu_sampai: e.target.value };
                          setFormData(prev => ({ ...prev, cv_pendidikan: newPendidikan }));
                        }}
                      />
                    </div>
                  </td>
                  <td className="border border-gray-300 p-2">
                    <Input
                      value={pendidikan.nama_sekolah || ''}
                      onChange={(e) => {
                        const newPendidikan = [...formData.cv_pendidikan];
                        newPendidikan[index] = { ...newPendidikan[index], nama_sekolah: e.target.value };
                        setFormData(prev => ({ ...prev, cv_pendidikan: newPendidikan }));
                      }}
                      placeholder="Nama sekolah"
                    />
                  </td>
                  <td className="border border-gray-300 p-2">
                    <Select
                      value={pendidikan.tingkat_sekolah || ''}
                      onValueChange={(value) => {
                        const newPendidikan = [...formData.cv_pendidikan];
                        newPendidikan[index] = { ...newPendidikan[index], tingkat_sekolah: value };
                        setFormData(prev => ({ ...prev, cv_pendidikan: newPendidikan }));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih tingkat" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="小学校">小学校 (SD)</SelectItem>
                        <SelectItem value="中学校">中学校 (SMP)</SelectItem>
                        <SelectItem value="高校">高校 (SMA)</SelectItem>
                        <SelectItem value="大学">大学 (Universitas)</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="border border-gray-300 p-2 text-center">
                    <Button
                      onClick={() => removePendidikan(index)}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Work Experience Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>⑧職歴 (Pengalaman kerja)</span>
            <Button onClick={addPengalamanKerja} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Tambah
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 p-3 text-sm">期間 Jangka waktu</th>
                <th className="border border-gray-300 p-3 text-sm">就職先名 (職種) Nama Perusahaan (Jenis Pekerjaan)</th>
                <th className="border border-gray-300 p-3 text-sm">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {formData.cv_pengalaman_kerja.map((pengalaman, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 p-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="date"
                        value={pengalaman.jangka_waktu_dari || ''}
                        onChange={(e) => {
                          const newPengalaman = [...formData.cv_pengalaman_kerja];
                          newPengalaman[index] = { ...newPengalaman[index], jangka_waktu_dari: e.target.value };
                          setFormData(prev => ({ ...prev, cv_pengalaman_kerja: newPengalaman }));
                        }}
                      />
                      <Input
                        type="date"
                        value={pengalaman.jangka_waktu_sampai || ''}
                        onChange={(e) => {
                          const newPengalaman = [...formData.cv_pengalaman_kerja];
                          newPengalaman[index] = { ...newPengalaman[index], jangka_waktu_sampai: e.target.value };
                          setFormData(prev => ({ ...prev, cv_pengalaman_kerja: newPengalaman }));
                        }}
                      />
                    </div>
                  </td>
                  <td className="border border-gray-300 p-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={pengalaman.nama_perusahaan || ''}
                        onChange={(e) => {
                          const newPengalaman = [...formData.cv_pengalaman_kerja];
                          newPengalaman[index] = { ...newPengalaman[index], nama_perusahaan: e.target.value };
                          setFormData(prev => ({ ...prev, cv_pengalaman_kerja: newPengalaman }));
                        }}
                        placeholder="Nama perusahaan"
                      />
                      <Input
                        value={pengalaman.jenis_pekerjaan || ''}
                        onChange={(e) => {
                          const newPengalaman = [...formData.cv_pengalaman_kerja];
                          newPengalaman[index] = { ...newPengalaman[index], jenis_pekerjaan: e.target.value };
                          setFormData(prev => ({ ...prev, cv_pengalaman_kerja: newPengalaman }));
                        }}
                        placeholder="Jenis pekerjaan"
                      />
                    </div>
                  </td>
                  <td className="border border-gray-300 p-2 text-center">
                    <Button
                      onClick={() => removePengalamanKerja(index)}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Skills Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <span>⑨習得等をしようとする技能等に係る職歴 (Pengalaman kerja yang berhubungan dengan keterampilan yang akan diperoleh saat magang)</span>
            <Button onClick={addKeterampilan} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Tambah
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 p-3 text-sm">介護 職</th>
                <th className="border border-gray-300 p-3 text-sm">2年</th>
                <th className="border border-gray-300 p-3 text-sm">職 Jenis kerja</th>
                <th className="border border-gray-300 p-3 text-sm">年 Tahun</th>
                <th className="border border-gray-300 p-3 text-sm">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {formData.cv_keterampilan.map((keterampilan, index) => (
                <tr key={index}>
                  <td className="border border-gray-300 p-2">
                    <Input
                      value={keterampilan.jenis_pekerjaan || ''}
                      onChange={(e) => {
                        const newKeterampilan = [...formData.cv_keterampilan];
                        newKeterampilan[index] = { ...newKeterampilan[index], jenis_pekerjaan: e.target.value };
                        setFormData(prev => ({ ...prev, cv_keterampilan: newKeterampilan }));
                      }}
                      placeholder="Jenis Kerja Caregiver"
                    />
                  </td>
                  <td className="border border-gray-300 p-2">
                    <Input
                      type="number"
                      value={keterampilan.pengalaman_tahun || ''}
                      onChange={(e) => {
                        const newKeterampilan = [...formData.cv_keterampilan];
                        newKeterampilan[index] = { ...newKeterampilan[index], pengalaman_tahun: parseInt(e.target.value) || 0 };
                        setFormData(prev => ({ ...prev, cv_keterampilan: newKeterampilan }));
                      }}
                      placeholder="2 Tahun"
                    />
                  </td>
                  <td className="border border-gray-300 p-2">
                    <Input
                      value={keterampilan.jenis_kerja || ''}
                      onChange={(e) => {
                        const newKeterampilan = [...formData.cv_keterampilan];
                        newKeterampilan[index] = { ...newKeterampilan[index], jenis_kerja: e.target.value };
                        setFormData(prev => ({ ...prev, cv_keterampilan: newKeterampilan }));
                      }}
                      placeholder="Jenis kerja"
                    />
                  </td>
                  <td className="border border-gray-300 p-2">
                    <Input
                      type="number"
                      value={keterampilan.target_tahun || ''}
                      onChange={(e) => {
                        const newKeterampilan = [...formData.cv_keterampilan];
                        newKeterampilan[index] = { ...newKeterampilan[index], target_tahun: parseInt(e.target.value) || 0 };
                        setFormData(prev => ({ ...prev, cv_keterampilan: newKeterampilan }));
                      }}
                      placeholder="Target tahun"
                    />
                  </td>
                  <td className="border border-gray-300 p-2 text-center">
                    <Button
                      onClick={() => removeKeterampilan(index)}
                      variant="destructive"
                      size="sm"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Japan Experience Section */}
      <Card>
        <CardHeader>
          <CardTitle>⑩住 訪日経験 (Pengalaman kedatangan di Jepang)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <Checkbox
                id="pernah_ke_jepang"
                checked={formData.cv_pengalaman_jepang.pernah_ke_jepang || false}
                onCheckedChange={(checked) => setFormData(prev => ({
                  ...prev,
                  cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, pernah_ke_jepang: checked === true }
                }))}
              />
              <Label htmlFor="pernah_ke_jepang">有 Ada ~ ※在留資格 □ 技能実習 • □ 技能実習以外 • ■ 無 Tidak ada</Label>
            </div>

            {formData.cv_pengalaman_jepang.pernah_ke_jepang && (
              <div className="ml-6 space-y-4">
                <div>
                  <Label>Status tinggal: pemagangan teknis • Selain pemagangan teknis</Label>
                  <Input
                    value={formData.cv_pengalaman_jepang.status_tinggal || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, status_tinggal: e.target.value }
                    }))}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>第2号技能実習終了後の帰国期間 ~ Masa pulang ke negara asal setelah selesai pemagangan teknis nomor 2</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <Input
                        type="date"
                        value={formData.cv_pengalaman_jepang.masa_pulang_dari || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, masa_pulang_dari: e.target.value }
                        }))}
                      />
                      <Input
                        type="date"
                        value={formData.cv_pengalaman_jepang.masa_pulang_sampai || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, masa_pulang_sampai: e.target.value }
                        }))}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>建設 • 造船業終了後の帰国期間 ~ Masa pulang ke negara asal setelah selesai bekerja di program konstruksi dan pembuatan kapal</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <Input
                        type="date"
                        value={formData.cv_pengalaman_jepang.masa_bekerja_dari || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, masa_bekerja_dari: e.target.value }
                        }))}
                      />
                      <Input
                        type="date"
                        value={formData.cv_pengalaman_jepang.masa_bekerja_sampai || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, masa_bekerja_sampai: e.target.value }
                        }))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Technical Skills Classification */}
            <div className="mt-6">
              <Label className="text-base font-semibold mb-4 block">⑪技能実習経験及びその区分 (Pengalaman ikut program pemagangan teknis dan klasifikasinya)</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tipe_a"
                      checked={formData.cv_pengalaman_jepang.tipe_perusahaan_a || false}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, tipe_perusahaan_a: checked === true }
                      }))}
                    />
                    <Label htmlFor="tipe_a" className="text-sm">A （第1号企業単独型技能実習）Pemagangan teknis tipe perusahaan tunggal nomor 1 (Pemagangan yang secara langsung diterima perusahaan selama 1 tahun)</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tipe_b"
                      checked={formData.cv_pengalaman_jepang.tipe_perusahaan_b || false}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, tipe_perusahaan_b: checked === true }
                      }))}
                    />
                    <Label htmlFor="tipe_b" className="text-sm">B （第2号企業単独型技能実習）Pemagangan teknis tipe perusahaan tunggal nomor 2 (Pemagangan yang secara langsung diterima perusahaan selama 2 tahun)</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tipe_c"
                      checked={formData.cv_pengalaman_jepang.tipe_perusahaan_c || false}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, tipe_perusahaan_c: checked === true }
                      }))}
                    />
                    <Label htmlFor="tipe_c" className="text-sm">C （第3号企業単独型技能実習）Pemagangan teknis tipe perusahaan tunggal nomor 3 (Pemagangan yang secara langsung diterima perusahaan selama 3 tahun)</Label>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tipe_d"
                      checked={formData.cv_pengalaman_jepang.tipe_lembaga_d || false}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, tipe_lembaga_d: checked === true }
                      }))}
                    />
                    <Label htmlFor="tipe_d" className="text-sm">D （第1号団体管理型技能実習）Pemagangan teknis tipe lembaga pengawasan nomor 1 (Pemagangan melalui lembaga pengawasan selama 1 tahun)</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tipe_e"
                      checked={formData.cv_pengalaman_jepang.tipe_lembaga_e || false}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, tipe_lembaga_e: checked === true }
                      }))}
                    />
                    <Label htmlFor="tipe_e" className="text-sm">E （第2号団体管理型技能実習）Pemagangan teknis tipe lembaga pengawasan nomor 2 (Pemagangan melalui lembaga pengawasan selama 2 tahun)</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="tipe_f"
                      checked={formData.cv_pengalaman_jepang.tipe_lembaga_f || false}
                      onCheckedChange={(checked) => setFormData(prev => ({
                        ...prev,
                        cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, tipe_lembaga_f: checked === true }
                      }))}
                    />
                    <Label htmlFor="tipe_f" className="text-sm">F （第3号団体管理型技能実習）Pemagangan teknis tipe lembaga pengawasan nomor 3 (Pemagangan melalui lembaga pengawasan selama 3 tahun)</Label>
                  </div>
                </div>
              </div>
            </div>

            {/* Certificate of Eligibility */}
            <div className="mt-6">
              <Label className="text-base font-semibold mb-4 block">⑫過去の在留資格認定証明書交付の有無 (Certificate of Eligibility pernah ditolak oleh imigrasi)</Label>
              <div className="flex items-center space-x-4">
                <Checkbox
                  id="sertifikat_eligibilitas"
                  checked={formData.cv_pengalaman_jepang.sertifikat_eligibilitas || false}
                  onCheckedChange={(checked) => setFormData(prev => ({
                    ...prev,
                    cv_pengalaman_jepang: { ...prev.cv_pengalaman_jepang, sertifikat_eligibilitas: checked === true }
                  }))}
                />
                <Label htmlFor="sertifikat_eligibilitas">有 ( ) • ■ 無 Belum pernah</Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Other Information Section */}
      <Card>
        <CardHeader>
          <CardTitle>⑬その他 (Lainnya)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label className="text-base font-semibold">⑭技能実習の習名 (Tanda tangan Peserta Pemagangan Teknis)</Label>
              <div className="mt-4 border-2 border-dashed border-gray-300 h-32 flex items-center justify-center text-gray-500">
                <span>Area untuk tanda tangan</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <Card>
        <CardContent>
          <div className="text-sm space-y-2">
            <p><strong>（注意）</strong></p>
            <p><strong>（Catatan）</strong></p>
            <p>①は、ローマ字で旅券（未来語の場合、発給申請において用いるもの）と同一の氏名を記載する ほか、漢字の氏名がある場合にはローマ字の氏名と併せて、漢字の氏名も記載すること。</p>
            <p>Harus diisi dengan huruf Romawi sesuai dengan Paspor. Selain itu, jika memiliki nama dengan tulisan Kanji, nama harus ditulis dengan Kanji disertai nama dengan huruf Romawi.</p>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <Button 
          onClick={handleDownloadPdf} 
          disabled={isLoading} 
          variant="outline"
          className="min-w-32"
        >
          <Download className="w-4 h-4 mr-2" />
          {isLoading ? 'Membuat PDF...' : 'Download PDF'}
        </Button>
        <Button onClick={handleSave} disabled={isLoading} className="min-w-32">
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? 'Menyimpan...' : 'Simpan CV'}
        </Button>
      </div>
    </div>
  );
}
