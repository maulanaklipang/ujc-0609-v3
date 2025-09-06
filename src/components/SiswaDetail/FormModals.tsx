
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { OfficialBiodataForm } from "@/components/Siswa/OfficialBiodataForm";
import { PendidikanForm } from "@/components/siswa-forms/PendidikanForm";
import { KontakKeluargaForm } from "@/components/siswa-forms/KontakKeluargaForm";
import { PengalamanKerjaForm } from "@/components/siswa-forms/PengalamanKerjaForm";
import { KeluargaIndonesiaForm } from "@/components/siswa-forms/KeluargaIndonesiaForm";
import { KeluargaJepangForm } from "@/components/siswa-forms/KeluargaJepangForm";
import { AttachmentSection } from "@/components/Attachments/AttachmentSection";
import { Siswa } from "@/hooks/siswa/types";
import { useQueryClient } from '@tanstack/react-query';

interface FormModalsProps {
  siswa: Siswa;
  openModal: string | null;
  onCloseModal: () => void;
  onSuccess: () => void;
}

export function FormModals({ siswa, openModal, onCloseModal, onSuccess }: FormModalsProps) {
  const queryClient = useQueryClient();

  const handleFormSuccess = async () => {
    console.log('Form success, performing comprehensive data refresh...');
    
    // Force fresh data fetch for the specific siswa
    await queryClient.refetchQueries({ queryKey: ['siswa', siswa.id] });
    
    // Invalidate and refetch all siswa-related queries
    await queryClient.invalidateQueries({ queryKey: ['siswa'] });
    await queryClient.refetchQueries({ queryKey: ['siswa'] });
    
    // Call the parent success handler
    await onSuccess();
    
    // Close modal
    onCloseModal();
    
    console.log('Form success handling completed');
  };

  return (
    <>
      {/* Edit Data Pribadi Modal */}
      <Dialog open={openModal === 'edit-pribadi'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Data Pribadi</DialogTitle>
          </DialogHeader>
          <OfficialBiodataForm 
            siswa={siswa}
            onCancel={onCloseModal}
            onSuccess={handleFormSuccess}
          />
        </DialogContent>
      </Dialog>

      {/* Pendidikan Modal */}
      <Dialog open={openModal === 'pendidikan'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Pendidikan</DialogTitle>
          </DialogHeader>
          <PendidikanForm siswaId={siswa.id} />
        </DialogContent>
      </Dialog>

      {/* Pengalaman Kerja Modal */}
      <Dialog open={openModal === 'pengalaman'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Pengalaman Kerja</DialogTitle>
          </DialogHeader>
          <PengalamanKerjaForm siswaId={siswa.id} />
        </DialogContent>
      </Dialog>

      {/* Kontak Keluarga Modal */}
      <Dialog open={openModal === 'kontak'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Kontak Keluarga</DialogTitle>
          </DialogHeader>
          <KontakKeluargaForm siswaId={siswa.id} />
        </DialogContent>
      </Dialog>

      {/* Keluarga Indonesia Modal */}
      <Dialog open={openModal === 'keluarga-indonesia'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Keluarga Indonesia</DialogTitle>
          </DialogHeader>
          <KeluargaIndonesiaForm siswaId={siswa.id} />
        </DialogContent>
      </Dialog>

      {/* Keluarga Jepang Modal */}
      <Dialog open={openModal === 'keluarga-jepang'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Keluarga Jepang</DialogTitle>
          </DialogHeader>
          <KeluargaJepangForm siswaId={siswa.id} />
        </DialogContent>
      </Dialog>

      {/* Attachment Modal */}
      <Dialog open={openModal === 'attachment'} onOpenChange={onCloseModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Kelola Attachment</DialogTitle>
          </DialogHeader>
          <AttachmentSection siswaId={siswa.id} />
        </DialogContent>
      </Dialog>
    </>
  );
}
