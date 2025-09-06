
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Edit, Plus, Trash2, Download, FileText, Loader2 } from "lucide-react";
import { Siswa } from "@/hooks/siswa/types";
import { useSiswaRelatedCRUD } from "@/hooks/useSiswaRelatedCRUD";

interface ActionButtonsProps {
  siswa: Siswa;
  onEditPribadi: () => void;
  onShowModal: (modalType: string) => void;
  activeInlineForm: string | null;
}

export function ActionButtons({
  siswa,
  onEditPribadi,
  onShowModal,
  activeInlineForm
}: ActionButtonsProps) {
  const {
    handleDeleteSiswa,
    handleVerifySiswa,
    handlePrintCV,
    isLoading
  } = useSiswaRelatedCRUD(siswa.id);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showVerifyDialog, setShowVerifyDialog] = useState(false);

  // Check completion status for color coding
  const isDataPribadiComplete = siswa.nama && siswa.nik && siswa.jenis_kelamin && siswa.tempat_lahir && siswa.tanggal_lahir;
  const isVerified = siswa.status === 'Diterima';

  const handleDelete = async () => {
    await handleDeleteSiswa(siswa.id);
    setShowDeleteDialog(false);
  };

  const handleVerify = async () => {
    await handleVerifySiswa(siswa);
    setShowVerifyDialog(false);
  };

  const handlePrint = () => {
    handlePrintCV(siswa);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aksi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        <Button 
          className={`w-full text-xs py-1 px-2 h-auto ${
            isDataPribadiComplete 
              ? 'bg-green-500 hover:bg-green-600 text-white' 
              : 'bg-blue-500 hover:bg-blue-600 text-white'
          }`}
          onClick={onEditPribadi}
        >
          <Edit className="w-3 h-3 mr-1" />
          Ubah Data Pribadi
        </Button>
        
        <Button 
          className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => onShowModal('pendidikan')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
          Kelola Pendidikan
        </Button>
        
        <Button 
          className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => onShowModal('pengalaman')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
          Kelola Pengalaman
        </Button>
        
        <Button 
          className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => onShowModal('kontak')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Edit className="w-3 h-3 mr-1" />}
          Kelola Kontak
        </Button>
        
        <Button 
          className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => onShowModal('keluarga-indonesia')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
          Kelola Kel. Indonesia
        </Button>
        
        <Button 
          className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => onShowModal('keluarga-jepang')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
          Kelola Kel. Jepang
        </Button>
        
        <Button 
          className="w-full bg-purple-500 hover:bg-purple-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => onShowModal('attachment')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Plus className="w-3 h-3 mr-1" />}
          Kelola Attachment
        </Button>
        
        <Button 
          className="w-full bg-red-500 hover:bg-red-600 text-white text-xs py-1 px-2 h-auto"
          onClick={() => setShowDeleteDialog(true)}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Trash2 className="w-3 h-3 mr-1" />}
          Hapus Data
        </Button>
        
        <Button 
          className={`w-full text-xs py-1 px-2 h-auto ${
            isVerified 
              ? 'bg-gray-400 hover:bg-gray-500 text-white cursor-not-allowed' 
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
          onClick={() => !isVerified && setShowVerifyDialog(true)}
          disabled={isVerified || isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Download className="w-3 h-3 mr-1" />}
          {isVerified ? 'Sudah Verified' : 'Verified Now'}
        </Button>
        
        <Button 
          className="w-full bg-gray-500 hover:bg-gray-600 text-white text-xs py-1 px-2 h-auto"
          onClick={handlePrint}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <FileText className="w-3 h-3 mr-1" />}
          Print CV
        </Button>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Penghapusan</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus data siswa <strong>{siswa.nama}</strong>? 
              Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data terkait.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Verify Confirmation Dialog */}
      <AlertDialog open={showVerifyDialog} onOpenChange={setShowVerifyDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Verifikasi</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin memverifikasi siswa <strong>{siswa.nama}</strong>? 
              Status akan berubah menjadi "Diterima" dan tidak dapat diubah kembali.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleVerify}
              className="bg-green-500 hover:bg-green-600"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Verifikasi
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
