
import React from 'react';
import { Form } from '@/components/ui/form';
import { TableCell, TableRow } from '@/components/ui/table';
import { useSiswaMagang, type SiswaMagang } from '@/hooks/useSiswaMagang';
import { useSiswaForMagang } from '@/hooks/useSiswa';
import { useKumiai } from '@/hooks/useKumiai';
import { usePerusahaan } from '@/hooks/usePerusahaan';
import { useProgram } from '@/hooks/useProgram';
import { useJenisKerja } from '@/hooks/useJenisKerja';
import { usePosisiKerja } from '@/hooks/usePosisiKerja';
import { useSiswaMagangForm, FormData } from '@/hooks/useSiswaMagangForm';
import { SiswaMagangFormHeader } from '@/components/SiswaMagang/SiswaMagangFormHeader';
import { SiswaMagangFormFields } from '@/components/SiswaMagang/SiswaMagangFormFields';
import { SiswaMagangFormActions } from '@/components/SiswaMagang/SiswaMagangFormActions';
import { ColumnConfig } from "@/hooks/useColumnVisibility";

interface SiswaMagangInlineFormProps {
  siswaMagang?: SiswaMagang;
  onSave: () => void;
  onCancel: () => void;
  visibleColumns?: ColumnConfig[];
}

export function SiswaMagangInlineForm({ siswaMagang, onSave, onCancel, visibleColumns }: SiswaMagangInlineFormProps) {
  console.log('SiswaMagangInlineForm render:', { siswaMagang: siswaMagang?.id, mode: siswaMagang ? 'edit' : 'create' });
  
  const { createSiswaMagang, updateSiswaMagang, isCreating, isUpdating } = useSiswaMagang();
  const { siswa, isLoading: siswaLoading } = useSiswaForMagang();
  const { kumiai, isLoading: kumiaiLoading } = useKumiai();
  const { perusahaan, isLoading: perusahaanLoading } = usePerusahaan();
  const { program, isLoading: programLoading } = useProgram();
  const { jenisKerja, isLoading: jenisKerjaLoading } = useJenisKerja();
  const { posisiKerja, isLoading: posisiKerjaLoading } = usePosisiKerja();

  const { form, formatDataForSubmission, isEditMode, isPrefillingData, hasUnsavedChanges, markAsSaved } = useSiswaMagangForm(siswaMagang, siswa);

  console.log('Available data for inline form:', {
    siswa: siswa?.length || 0,
    isEditMode,
    isPrefillingData,
    hasUnsavedChanges,
    program: program?.length || 0,
    jenisKerja: jenisKerja?.length || 0,
    posisiKerja: posisiKerja?.length || 0,
    programData: program,
    jenisKerjaData: jenisKerja,
    posisiKerjaData: posisiKerja,
    formValues: form.getValues()
  });

  const onSubmit = async (data: FormData) => {
    try {
      console.log('Form submission started with data:', data);
      
      // Validate required fields
      if (!data.siswa_id) {
        form.setError('siswa_id', {
          type: 'required',
          message: 'Siswa harus dipilih'
        });
        return;
      }
      
      const formattedData = formatDataForSubmission(data);
      console.log('Formatted data for submission:', formattedData);

      if (siswaMagang) {
        console.log('Updating existing siswa magang:', siswaMagang.id);
        await updateSiswaMagang({ id: siswaMagang.id, ...formattedData });
      } else {
        console.log('Creating new siswa magang');
        await createSiswaMagang(formattedData);
      }
      
      console.log('Form submission completed successfully');
      
      // Mark form as saved and call onSave
      markAsSaved();
      form.reset();
      onSave();
    } catch (error) {
      console.error('Form submission error:', error);
      
      // Show error message in form if validation fails
      if (error instanceof Error) {
        form.setError('root', {
          type: 'submit',
          message: error.message
        });
      }
    }
  };

  const handleCancel = () => {
    console.log('Form cancelled, resetting form');
    form.reset();
    onCancel();
  };

  const isDataLoading = siswaLoading || kumiaiLoading || perusahaanLoading || programLoading || jenisKerjaLoading || posisiKerjaLoading;
  const isFormLoading = isCreating || isUpdating;
  const isLoadingData = isDataLoading || isPrefillingData;

  // Calculate total visible columns correctly
  const totalVisibleColumns = visibleColumns?.filter(col => col.visible).length || 12;

  if (isLoadingData) {
    return (
      <TableRow className="bg-muted/30 border-l-4 border-primary">
        <TableCell colSpan={totalVisibleColumns} className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            {isPrefillingData ? 'Memuat data untuk edit...' : 'Memuat data...'}
          </p>
        </TableCell>
      </TableRow>
    );
  }

  return (
    <TableRow className="bg-muted/30 border-l-4 border-primary">
      <TableCell colSpan={totalVisibleColumns} className="p-3">
        <div className="bg-background rounded-lg p-4 shadow-sm border max-w-4xl mx-auto">
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold text-foreground">
                  {siswaMagang ? 'Edit Siswa Magang' : 'Tambah Siswa Magang Baru'}
                </h3>
                {isEditMode && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 bg-primary rounded-full"></div>
                    <span className="text-sm text-muted-foreground">Mode Edit</span>
                    {hasUnsavedChanges && (
                      <div className="flex items-center gap-1">
                        <div className="h-2 w-2 bg-warning rounded-full"></div>
                        <span className="text-xs text-warning">Belum disimpan</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {siswaMagang ? 'Perbarui informasi siswa magang' : 'Lengkapi form untuk menambah siswa magang baru'}
            </p>
            {!siswaMagang && siswa && siswa.length === 0 && (
              <div className="mt-2 p-3 bg-warning/10 border border-warning/20 rounded-md">
                <p className="text-sm text-warning-foreground">
                  <strong>Informasi:</strong> Semua siswa sudah terdaftar di Siswa Magang. 
                  Tidak ada siswa yang tersedia untuk ditambahkan.
                </p>
              </div>
            )}
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <SiswaMagangFormHeader form={form} />

              <SiswaMagangFormFields
                form={form}
                siswa={siswa}
                kumiai={kumiai}
                perusahaan={perusahaan}
                program={program}
                jenisKerja={jenisKerja}
                posisiKerja={posisiKerja}
                visibleColumns={visibleColumns}
                selectedSiswaName={siswaMagang?.siswa?.nama}
              />

              {/* Show form-level errors */}
              {form.formState.errors.root && (
                <div className="text-destructive text-sm p-3 bg-destructive/10 rounded border border-destructive/20">
                  <strong>Error:</strong> {form.formState.errors.root.message}
                </div>
              )}

              <SiswaMagangFormActions
                isLoading={isFormLoading}
                onCancel={handleCancel}
                disabled={!siswaMagang && siswa && siswa.length === 0}
                isEditMode={isEditMode}
                hasUnsavedChanges={hasUnsavedChanges}
              />
            </form>
          </Form>
        </div>
      </TableCell>
    </TableRow>
  );
}
