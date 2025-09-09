import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, Edit, Upload } from 'lucide-react';
import { CVRiwayatHidupForm } from '@/components/CV/CVRiwayatHidupForm';
import { SuratPernyataanPemagangForm } from '@/components/WorkflowDokumen/SuratPernyataanPemagangForm';
import { PersetujuanInformasiPribadiForm } from '@/components/WorkflowDokumen/PersetujuanInformasiPribadiForm';
import { SuratPernyataanPesertaMagangForm } from '@/components/WorkflowDokumen/SuratPernyataanPesertaMagangForm';
import { PernyataanBiayaPersiapanForm } from '@/components/WorkflowDokumen/PernyataanBiayaPersiapanForm';
import { SuratRekomendasiForm } from '@/components/WorkflowDokumen/SuratRekomendasiForm';
import { HakenjouForm } from '@/components/WorkflowDokumen/HakenjouForm';
import { LaporanAkhirPelatihanForm } from '@/components/WorkflowDokumen/LaporanAkhirPelatihanForm';
import { JadwalPembelajaranForm } from '@/components/WorkflowDokumen/JadwalPembelajaranForm';
import { JadwalRencanaMasukJepangForm } from '@/components/WorkflowDokumen/JadwalRencanaMasukJepangForm';
import { SuratPerjanjianMediasiForm } from '@/components/WorkflowDokumen/SuratPerjanjianMediasiForm';
import { SuratJanjiForm } from '@/components/WorkflowDokumen/SuratJanjiForm';
import { useWorkflowDetail } from '@/hooks/workflow/useWorkflowDetail';
import { useWorkflowActions } from '@/hooks/workflow/useWorkflowActions';
import { WorkflowStepItem } from './WorkflowStepItem';
 
interface WorkflowDokumenDetailProps {
  siswaId: string;
  onBack: () => void;
}
 
export function WorkflowDokumenDetail({ siswaId, onBack }: WorkflowDokumenDetailProps) {
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);
  const [isSuratDialogOpen, setIsSuratDialogOpen] = useState(false);
  const [isPersetujuanDialogOpen, setIsPersetujuanDialogOpen] = useState(false);
  const [isSuratPesertaDialogOpen, setIsSuratPesertaDialogOpen] = useState(false);
  const [isBiayaDialogOpen, setIsBiayaDialogOpen] = useState(false);
  const [isRekomendasiDialogOpen, setIsRekomendasiDialogOpen] = useState(false);
  const [isHakenjouDialogOpen, setIsHakenjouDialogOpen] = useState(false);
  const [isLaporanDialogOpen, setIsLaporanDialogOpen] = useState(false);
  const [isPembelajaranDialogOpen, setIsPembelajaranDialogOpen] = useState(false);
  const [isJadwalJepangDialogOpen, setIsJadwalJepangDialogOpen] = useState(false);
  const [isPerjanjianDialogOpen, setIsPerjanjianDialogOpen] = useState(false);
  const [isJanjiDialogOpen, setIsJanjiDialogOpen] = useState(false);
  const { uploadDocument, isUploading, deleteDocument, isDeleting, updateDocumentStatus, isUpdating } = useWorkflowActions();
  const { data, isLoading } = useWorkflowDetail(siswaId);
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  // Status helpers moved into WorkflowStepItem

  const handleToggleExpand = (stepId: string) => {
    setExpandedStepId(current => current === stepId ? null : stepId);
  };

  const handleUploadClick = (stepId: string) => {
    const input = fileInputsRef.current[stepId];
    if (input) input.click();
  };

  const handleFileChange = (stepId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadDocument({ siswaId, stepId, file });
    e.target.value = '';
  };

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Kembali
          </Button>
          <div className="h-6 w-48 bg-muted rounded animate-pulse" />
        </div>
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="h-6 bg-muted rounded mb-4" />
            <div className="h-3 bg-muted rounded" />
          </CardContent>
        </Card>
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const siswaData = data.siswa;
  const documentStatus = data.documents;
  const totalSteps = documentStatus.length;
  const completedSteps = documentStatus.filter((d: any) => d.status === 'completed').length;
  const progressPercent = siswaData.progress ?? (totalSteps ? Math.round((completedSteps / totalSteps) * 100) : 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{siswaData.nama}</h2>
          <p className="text-muted-foreground">{siswaData.perusahaan} • {siswaData.program}</p>
        </div>
      </div>

      {/* Progress Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Progress Workflow Dokumen</span>
            <span className="text-lg">{progressPercent}%</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Progress value={progressPercent} className="h-3" />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{completedSteps} dari {totalSteps} dokumen selesai</span>
            <span>{totalSteps - completedSteps} dokumen tersisa</span>
          </div>
        </CardContent>
      </Card>

      {/* Document Steps */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Dokumen yang Diperlukan</h3>

        {documentStatus.map((step: any) => {
          const status = step.status || 'pending';
          const isCVStep = step.order === 1;
          const isSuratStep = step.order === 2;
          const isPersetujuanStep = step.order === 4;
          const isSuratPesertaStep = step.order === 5;
          const isBiayaStep = step.order === 6;
          const isRekomendasiStep = step.order === 7;
          const isHakenjouStep = step.order === 8;
          const isLaporanStep = step.order === 11;
          const isPembelajaranStep = step.order === 12;
          const isJadwalJepangStep = step.order === 13;
          const isPerjanjianStep = step.order === 14;
          const isJanjiStep = step.order === 15;

          return (
            <WorkflowStepItem
              key={step.stepId}
              step={step}
              onDownload={(url) => window.open(url as string, '_blank')}
              onDelete={(documentInstanceId) => {
                if (window.confirm('Hapus dokumen ini?')) {
                  deleteDocument({ documentInstanceId, siswaId });
                }
              }}
              isDeleting={isDeleting}
              isExpanded={isCVStep && expandedStepId === step.stepId}
              onToggleExpand={isCVStep ? () => handleToggleExpand(step.stepId) : undefined}
              expandedContent={isCVStep ? (
                <CVRiwayatHidupForm
                  siswaMagangId={siswaId}
                  onSave={() => {
                    setExpandedStepId(null);
                  }}
                />
              ) : undefined}
              renderActions={() => (
                <>
                  {isCVStep ? (
                    <Button 
                      size="sm" 
                      variant={status === 'completed' ? 'outline' : 'default'}
                      onClick={() => handleToggleExpand(step.stepId)}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      {expandedStepId === step.stepId ? 'Tutup Form' : (status === 'completed' ? 'Edit CV' : 'Buat CV')}
                    </Button>
                  ) : isSuratStep ? (
                    <Dialog open={isSuratDialogOpen} onOpenChange={setIsSuratDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Surat Pernyataan Pemagang Kepada Perusahaan Penerima</DialogTitle>
                        </DialogHeader>
                        <SuratPernyataanPemagangForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsSuratDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isPersetujuanStep ? (
                    <Dialog open={isPersetujuanDialogOpen} onOpenChange={setIsPersetujuanDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Persetujuan Penanganan Informasi Pribadi</DialogTitle>
                        </DialogHeader>
                        <PersetujuanInformasiPribadiForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsPersetujuanDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isSuratPesertaStep ? (
                    <Dialog open={isSuratPesertaDialogOpen} onOpenChange={setIsSuratPesertaDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Surat Pernyataan Peserta Magang</DialogTitle>
                        </DialogHeader>
                        <SuratPernyataanPesertaMagangForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsSuratPesertaDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isBiayaStep ? (
                    <Dialog open={isBiayaDialogOpen} onOpenChange={setIsBiayaDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Pernyataan Biaya Persiapan Pemagangan</DialogTitle>
                        </DialogHeader>
                        <PernyataanBiayaPersiapanForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsBiayaDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isRekomendasiStep ? (
                    <Dialog open={isRekomendasiDialogOpen} onOpenChange={setIsRekomendasiDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Surat Rekomendasi</DialogTitle>
                        </DialogHeader>
                        <SuratRekomendasiForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsRekomendasiDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isHakenjouStep ? (
                    <Dialog open={isHakenjouDialogOpen} onOpenChange={setIsHakenjouDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Hakenjou dari Perusahaan Asal</DialogTitle>
                        </DialogHeader>
                        <HakenjouForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsHakenjouDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isLaporanStep ? (
                    <Dialog open={isLaporanDialogOpen} onOpenChange={setIsLaporanDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Laporan Akhir Pelatihan</DialogTitle>
                        </DialogHeader>
                        <LaporanAkhirPelatihanForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsLaporanDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isPembelajaranStep ? (
                    <Dialog open={isPembelajaranDialogOpen} onOpenChange={setIsPembelajaranDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Jadwal Pembelajaran Sebelum Masuk Jepang</DialogTitle>
                        </DialogHeader>
                        <JadwalPembelajaranForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsPembelajaranDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isJadwalJepangStep ? (
                    <Dialog open={isJadwalJepangDialogOpen} onOpenChange={setIsJadwalJepangDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Jadwal Rencana Masuk Jepang</DialogTitle>
                        </DialogHeader>
                        <JadwalRencanaMasukJepangForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsJadwalJepangDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isPerjanjianStep ? (
                    <Dialog open={isPerjanjianDialogOpen} onOpenChange={setIsPerjanjianDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Surat Perjanjian Mediasi Praktek Keterampilan</DialogTitle>
                        </DialogHeader>
                        <SuratPerjanjianMediasiForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsPerjanjianDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : isJanjiStep ? (
                    <Dialog open={isJanjiDialogOpen} onOpenChange={setIsJanjiDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant={status === 'completed' ? 'outline' : 'default'}>
                          <Edit className="w-4 h-4 mr-2" />
                          {status === 'completed' ? 'Edit Form' : 'Isi Form'}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-5xl max-h-[90vh] overflow-auto">
                        <DialogHeader>
                          <DialogTitle>Surat Janji</DialogTitle>
                        </DialogHeader>
                        <SuratJanjiForm
                          siswaMagangId={siswaId}
                          onSave={() => setIsJanjiDialogOpen(false)}
                        />
                      </DialogContent>
                    </Dialog>
                  ) : (
                    <>
                      <Button size="sm" onClick={() => handleUploadClick(step.stepId)} disabled={isUploading}>
                        <Upload className="w-4 h-4 mr-2" />
                        {isUploading ? 'Mengupload...' : 'Upload'}
                      </Button>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        className="hidden"
                        ref={(el) => {
                          fileInputsRef.current[step.stepId] = el;
                        }}
                        onChange={(e) => handleFileChange(step.stepId, e)}
                      />

                      {step.fileUrl && step.documentInstanceId && (
                        <>
                          {status !== 'completed' ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => updateDocumentStatus({ documentId: step.documentInstanceId as string, status: 'approved', siswaId })}
                              disabled={isUpdating}
                            >
                              {isUpdating ? 'Menyimpan…' : 'Tandai Selesai'}
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateDocumentStatus({ documentId: step.documentInstanceId as string, status: 'in_review', siswaId })}
                              disabled={isUpdating}
                            >
                              {isUpdating ? 'Menyimpan…' : 'Batalkan Selesai'}
                            </Button>
                          )}
                        </>
                      )}
                    </>
                  )}
                </>
              )}
            />
          );
        })}

      </div>

      {/* Hidden file inputs for upload */}
      {documentStatus.map((step: any) => (
        <input
          key={step.stepId}
          ref={(el) => (fileInputsRef.current[step.stepId] = el)}
          type="file"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={(e) => handleFileChange(step.stepId, e)}
          style={{ display: 'none' }}
        />
      ))}
    </div>
  );
}
