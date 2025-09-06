import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { SiswaMagang } from "@/types/siswaMagang";
import { PendidikanForm } from "@/components/siswa-forms/PendidikanForm";
import { KeluargaIndonesiaForm } from "@/components/siswa-forms/KeluargaIndonesiaForm";
import { KeluargaJepangForm } from "@/components/siswa-forms/KeluargaJepangForm";
import { KontakKeluargaForm } from "@/components/siswa-forms/KontakKeluargaForm";
import { PengalamanKerjaForm } from "@/components/siswa-forms/PengalamanKerjaForm";
import { AttachmentSection } from "@/components/Attachments/AttachmentSection";
import { AdvancedPhotoUpload } from "./AdvancedPhotoUpload";
import { BiodataEditForm } from "./BiodataEditForm";
import { VerificationWorkflow } from "./VerificationWorkflow";
import { useSiswaMutations } from "@/hooks/siswa/useSiswaMutations";
import { useQueryClient } from '@tanstack/react-query';
import { toast } from "sonner";

interface SiswaMagangDetailFormModalsProps {
  activeForm: string | null;
  onClose: () => void;
  siswaMagang: SiswaMagang;
}

export function SiswaMagangDetailFormModals({
  activeForm,
  onClose,
  siswaMagang
}: SiswaMagangDetailFormModalsProps) {
  const { updateSiswa } = useSiswaMutations();
  const queryClient = useQueryClient();
  
  if (!activeForm) return null;

  const getModalTitle = () => {
    switch (activeForm) {
      case 'photo': return 'Edit Foto Siswa';
      case 'pendidikan': return 'Tambah Pendidikan';
      case 'keluarga-indonesia': return 'Tambah Keluarga di Indonesia';
      case 'keluarga-jepang': return 'Tambah Keluarga di Jepang';
      case 'kontak-keluarga': return 'Tambah Kontak Keluarga';
      case 'lampiran': return 'Upload Dokumen';
      case 'edit-siswa': return 'Edit Biodata Siswa';
      case 'verify': return 'Verifikasi Siswa';
      default: return 'Form';
    }
  };

  const handlePhotoChange = async (url: string) => {
    if (siswaMagang.siswa?.id) {
      try {
        await updateSiswa({
          id: siswaMagang.siswa.id,
          foto_url: url
        });
        
        // Force refresh of all related queries
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-enhanced'] }),
          queryClient.invalidateQueries({ queryKey: ['master-siswa-available-enhanced'] }),
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-with-details'] }),
        ]);
        
        toast.success('Foto berhasil diperbarui');
        onClose();
      } catch (error) {
        toast.error('Gagal memperbarui foto');
      }
    }
  };

  const handleBiodataSave = async (data: any) => {
    if (siswaMagang.siswa?.id) {
      try {
        await updateSiswa({
          id: siswaMagang.siswa.id,
          ...data
        });
        
        // Force refresh of all related queries for real-time updates
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-enhanced'] }),
          queryClient.invalidateQueries({ queryKey: ['master-siswa-available-enhanced'] }),
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-with-details'] }),
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-unified'] }),
        ]);
        
        toast.success('Biodata berhasil diperbarui');
        onClose();
      } catch (error) {
        console.error('Error updating biodata:', error);
        toast.error('Gagal memperbarui biodata');
      }
    }
  };

  const handleVerify = async (status: 'Diterima' | 'Ditolak', catatan?: string) => {
    if (siswaMagang.siswa?.id) {
      try {
        await updateSiswa({
          id: siswaMagang.siswa.id,
          status,
          catatan
        });
        
        // Force refresh of all related queries
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-enhanced'] }),
          queryClient.invalidateQueries({ queryKey: ['master-siswa-available-enhanced'] }),
          queryClient.invalidateQueries({ queryKey: ['siswa-magang-with-details'] }),
        ]);
        
        toast.success(`Siswa berhasil ${status.toLowerCase()}`);
        onClose();
      } catch (error) {
        toast.error('Gagal memverifikasi siswa');
      }
    }
  };

  const getModalContent = () => {
    if (!siswaMagang.siswa) {
      return (
        <div className="p-4 text-center">
          <p className="text-muted-foreground">Data siswa tidak tersedia</p>
        </div>
      );
    }

    switch (activeForm) {
      case 'photo':
        return (
          <AdvancedPhotoUpload 
            value={siswaMagang.siswa.foto_siswa || siswaMagang.siswa.foto_url || ''} 
            onChange={handlePhotoChange} 
            name={siswaMagang.siswa.nama} 
          />
        );
      case 'pendidikan':
        return <PendidikanForm siswaId={siswaMagang.siswa_id} />;
      case 'keluarga-indonesia':
        return <KeluargaIndonesiaForm siswaId={siswaMagang.siswa_id} />;
      case 'keluarga-jepang':
        return <KeluargaJepangForm siswaId={siswaMagang.siswa_id} />;
      case 'kontak-keluarga':
        return <KontakKeluargaForm siswaId={siswaMagang.siswa_id} />;
      case 'lampiran':
        return <AttachmentSection siswaId={siswaMagang.siswa_id} />;
      case 'edit-siswa':
        return (
          <BiodataEditForm 
            siswa={siswaMagang.siswa} 
            onSave={handleBiodataSave} 
            onCancel={onClose} 
          />
        );
      case 'verify':
        return (
          <VerificationWorkflow 
            siswa={siswaMagang.siswa} 
            onVerify={handleVerify} 
            onCancel={onClose} 
          />
        );
      default:
        return (
          <div className="p-4 text-center">
            <p className="text-muted-foreground">Konten form tidak ditemukan</p>
          </div>
        );
    }
  };

  return (
    <Dialog open={!!activeForm} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getModalTitle()}</DialogTitle>
        </DialogHeader>
        {getModalContent()}
      </DialogContent>
    </Dialog>
  );
}