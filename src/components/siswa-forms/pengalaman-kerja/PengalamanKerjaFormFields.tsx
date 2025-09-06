import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PengalamanKerjaFormFieldsProps {
  formData: {
    nama_perusahaan: string;
    jenis_pekerjaan: string;
    tahun_masuk: string;
    tahun_keluar: string;
  };
  setFormData: React.Dispatch<React.SetStateAction<{
    nama_perusahaan: string;
    jenis_pekerjaan: string;
    tahun_masuk: string;
    tahun_keluar: string;
  }>>;
}

export function PengalamanKerjaFormFields({ formData, setFormData }: PengalamanKerjaFormFieldsProps) {
  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="nama_perusahaan">Nama Perusahaan *</Label>
        <Input
          id="nama_perusahaan"
          value={formData.nama_perusahaan}
          onChange={(e) => handleChange('nama_perusahaan', e.target.value)}
          placeholder="Masukkan nama perusahaan"
          required
        />
      </div>
      
      <div>
        <Label htmlFor="jenis_pekerjaan">Jenis Pekerjaan</Label>
        <Input
          id="jenis_pekerjaan"
          value={formData.jenis_pekerjaan}
          onChange={(e) => handleChange('jenis_pekerjaan', e.target.value)}
          placeholder="Masukkan jenis pekerjaan"
        />
      </div>
      
      <div>
        <Label htmlFor="tahun_masuk">Tahun Masuk</Label>
        <Input
          id="tahun_masuk"
          type="number"
          value={formData.tahun_masuk}
          onChange={(e) => handleChange('tahun_masuk', e.target.value)}
          placeholder="2020"
          min="1900"
          max="2100"
        />
      </div>
      
      <div>
        <Label htmlFor="tahun_keluar">Tahun Keluar</Label>
        <Input
          id="tahun_keluar"
          type="number"
          value={formData.tahun_keluar}
          onChange={(e) => handleChange('tahun_keluar', e.target.value)}
          placeholder="2022"
          min="1900"
          max="2100"
        />
      </div>
    </div>
  );
}