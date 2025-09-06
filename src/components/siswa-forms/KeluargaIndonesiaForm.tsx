import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Save, X } from "lucide-react";
import { useSiswaKeluargaIndonesia, SiswaKeluargaIndonesia } from "@/hooks/useSiswaKeluargaIndonesia";
import { KeluargaIndonesiaFormFields } from "./keluarga-indonesia/KeluargaIndonesiaFormFields";
import { KeluargaIndonesiaTable } from "./keluarga-indonesia/KeluargaIndonesiaTable";
import { Constants } from "@/integrations/supabase/types";

type HubunganKeluarga = typeof Constants.public.Enums.hubungan_keluarga[number];

interface KeluargaIndonesiaFormProps {
  siswaId: string;
}

export function KeluargaIndonesiaForm({ siswaId }: KeluargaIndonesiaFormProps) {
  const { keluargaIndonesia, create, update, delete: deleteKeluarga, isCreating, isUpdating, isDeleting } = useSiswaKeluargaIndonesia(siswaId);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<{
    nama: string;
    hubungan: '' | HubunganKeluarga;
    umur: string;
    pekerjaan: string;
  }>({
    nama: '',
    hubungan: '',
    umur: '',
    pekerjaan: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      siswa_id: siswaId,
      nama: formData.nama,
      hubungan: (formData.hubungan || null) as HubunganKeluarga | null,
      umur: formData.umur ? parseInt(formData.umur) : null,
      pekerjaan: formData.pekerjaan || null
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
      nama: '',
      hubungan: '',
      umur: '',
      pekerjaan: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (item: SiswaKeluargaIndonesia) => {
    setFormData({
      nama: item.nama,
      hubungan: item.hubungan || '',
      umur: item.umur?.toString() || '',
      pekerjaan: item.pekerjaan || ''
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus data keluarga Indonesia ini?')) {
      deleteKeluarga(id);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Keluarga Indonesia</CardTitle>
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
            <KeluargaIndonesiaFormFields formData={formData} setFormData={setFormData} />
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

        <KeluargaIndonesiaTable
          keluargaIndonesia={keluargaIndonesia}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isUpdating={isUpdating}
          isDeleting={isDeleting}
        />
      </CardContent>
    </Card>
  );
}