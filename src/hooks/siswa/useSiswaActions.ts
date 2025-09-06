
import { useSiswaMutations } from './useSiswaMutations';
import { toast } from 'sonner';
import { Siswa } from './types';

export function useSiswaActions() {
  const { updateSiswa, deleteSiswa } = useSiswaMutations();

  const handleVerifySiswa = async (siswa: Siswa) => {
    try {
      if (siswa.status === 'Diterima') {
        toast.info('Siswa sudah terverifikasi');
        return;
      }

      updateSiswa({
        id: siswa.id,
        status: 'Diterima'
      });
      
      toast.success('Siswa berhasil diverifikasi');
    } catch (error) {
      console.error('Error verifying siswa:', error);
      toast.error('Gagal memverifikasi siswa');
    }
  };

  const handleDeleteSiswa = async (siswaId: string) => {
    try {
      const confirmed = window.confirm('Apakah Anda yakin ingin menghapus data siswa ini?');
      if (!confirmed) return;

      deleteSiswa(siswaId);
      toast.success('Data siswa berhasil dihapus');
    } catch (error) {
      console.error('Error deleting siswa:', error);
      toast.error('Gagal menghapus data siswa');
    }
  };

  const handlePrintCV = async (siswa: Siswa) => {
    try {
      const { PrintCvService } = await import('@/services/printCvService');
      PrintCvService.generateAndPrintCV(siswa);
      toast.success('CV berhasil dicetak');
    } catch (error) {
      console.error('Error printing CV:', error);
      toast.error(error instanceof Error ? error.message : 'Gagal mencetak CV');
    }
  };

  return {
    handleVerifySiswa,
    handleDeleteSiswa,
    handlePrintCV
  };
}
