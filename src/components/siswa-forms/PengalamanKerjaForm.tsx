import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Save, X } from "lucide-react";
import { useSiswaPengalamanKerja, SiswaPengalamanKerja } from "@/hooks/useSiswaPengalamanKerja";
import { PengalamanKerjaFormFields } from "./pengalaman-kerja/PengalamanKerjaFormFields";
import { PengalamanKerjaTable } from "./pengalaman-kerja/PengalamanKerjaTable";

interface PengalamanKerjaFormProps {
  siswaId: string;
}

export function PengalamanKerjaForm({ siswaId }: PengalamanKerjaFormProps) {
  const { pengalamanKerja, create, update, delete: deletePengalaman, isCreating, isUpdating, isDeleting } = useSiswaPengalamanKerja(siswaId);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nama_perusahaan: '',
    jenis_pekerjaan: '',
    tahun_masuk: '',
    tahun_keluar: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      siswa_id: siswaId,
      nama_perusahaan: formData.nama_perusahaan,
      jenis_pekerjaan: formData.jenis_pekerjaan || null,
      tahun_masuk: formData.tahun_masuk ? parseInt(formData.tahun_masuk) : null,
      tahun_keluar: formData.tahun_keluar ? parseInt(formData.tahun_keluar) : null
    };

    if (editingId) {
      update({ id: editingId, ...data });
    } else {
      create(data);
    }
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      nama_perusahaan: '',
      jenis_pekerjaan: '',
      tahun_masuk: '',
      tahun_keluar: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (item: SiswaPengalamanKerja) => {
    setFormData({
      nama_perusahaan: item.nama_perusahaan,
      jenis_pekerjaan: item.jenis_pekerjaan || '',
      tahun_masuk: item.tahun_masuk?.toString() || '',
      tahun_keluar: item.tahun_keluar?.toString() || ''
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data pengalaman kerja ini?')) {
      deletePengalaman(id);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Pengalaman Kerja</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm(!showForm)}
            disabled={isCreating || isUpdating}
          >
            <Plus className="w-4 h-4 mr-1" />
            Tambah
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <form onSubmit={handleSubmit} className="p-4 border rounded-lg bg-muted space-y-3">
            <PengalamanKerjaFormFields formData={formData} setFormData={setFormData} />
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={isCreating || isUpdating}>
                <Save className="w-4 h-4 mr-1" />
                {editingId ? 'Update' : 'Simpan'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={resetForm}>
                <X className="w-4 h-4 mr-1" />
                Batal
              </Button>
            </div>
          </form>
        )}

        <PengalamanKerjaTable
          pengalamanKerja={pengalamanKerja}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isUpdating={isUpdating}
          isDeleting={isDeleting}
        />
      </CardContent>
    </Card>
  );
}