
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import * as z from 'zod';
import type { SiswaMagang } from '@/types/siswaMagang';

const formSchema = z.object({
  siswa_id: z.string().min(1, "Siswa harus dipilih"),
  kumiai_id: z.string().optional(),
  perusahaan_id: z.string().optional(),
  program_id: z.string().optional(),
  jenis_kerja_id: z.string().optional(),
  posisi_kerja_id: z.string().optional(),
  lpk_mitra_id: z.string().optional(),
  demografi_province_id: z.string().min(1, "Provinsi wajib dipilih"),
  demografi_regency_id: z.string().optional(),
  lokasi: z.string().min(1, "Lokasi kerja wajib diisi"),
  tanggal_mulai_kerja: z.string().optional(),
  tanggal_pulang_kerja: z.string().optional(),
  gaji: z.string().optional().refine((val) => {
    if (!val || val === '') return true;
    const num = parseFloat(val);
    return !isNaN(num) && num >= 0;
  }, "Gaji harus berupa angka positif"),
  status_magang: z.string().default('Aktif'),
  avatar_url: z.string().optional(),
});

export type FormData = z.infer<typeof formSchema>;

export function useSiswaMagangForm(siswaMagang?: SiswaMagang, siswa?: Array<{ id: string; nama: string; nik: string }>) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [isPrefillingData, setIsPrefillingData] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  console.log('useSiswaMagangForm with siswaMagang:', siswaMagang, 'siswa options:', siswa?.length || 0);

  // Create memoized default values for create mode (empty form)
  const defaultValues = useMemo(() => {
    const values = {
      siswa_id: '',
      kumiai_id: '',
      perusahaan_id: '',
      program_id: '',
      jenis_kerja_id: '',
      posisi_kerja_id: '',
      lpk_mitra_id: '',
      demografi_province_id: '',
      demografi_regency_id: '',
      lokasi: '',
      tanggal_mulai_kerja: '',
      tanggal_pulang_kerja: '',
      gaji: '',
      status_magang: 'Aktif',
      avatar_url: '',
    };
    
    console.log('Form default values (create mode):', values);
    return values;
  }, []);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  // Watch for form changes to detect unsaved changes
  const watchedValues = form.watch();
  
  useEffect(() => {
    if (isEditMode) {
      const hasChanges = JSON.stringify(watchedValues) !== JSON.stringify(defaultValues);
      setHasUnsavedChanges(hasChanges);
    }
  }, [watchedValues, defaultValues, isEditMode]);

  // Enhanced form reset with edit mode detection and prefilling states
  useEffect(() => {
    if (siswaMagang) {
      setIsEditMode(true);
      setIsPrefillingData(true);
      
      console.log('Prefilling form with siswaMagang data:', siswaMagang.id, 'siswa available:', !!siswa);
      
      // Create enhanced form values with better data handling
      const newValues = {
        siswa_id: siswaMagang.siswa_id || '',
        kumiai_id: siswaMagang.kumiai_id || '',
        perusahaan_id: siswaMagang.perusahaan_id || '',
        program_id: siswaMagang.program_id || '',
        jenis_kerja_id: siswaMagang.jenis_kerja_id || '',
        posisi_kerja_id: siswaMagang.posisi_kerja_id || '',
        lpk_mitra_id: siswaMagang.lpk_mitra_id || '',
        demografi_province_id: siswaMagang.demografi_province_id || '',
        demografi_regency_id: siswaMagang.demografi_regency_id || '',
        lokasi: siswaMagang.lokasi || '',
        tanggal_mulai_kerja: siswaMagang.tanggal_mulai_kerja || '',
        tanggal_pulang_kerja: siswaMagang.tanggal_pulang_kerja || '',
        gaji: siswaMagang.gaji?.toString() || '',
        status_magang: siswaMagang.status_magang || 'Aktif',
        avatar_url: siswaMagang.avatar_url || '',
      };
      
      console.log('Prefilled form values:', newValues);
      form.reset(newValues);
      
      // Wait for siswa options to be available before hiding loading state
      // This prevents the select from showing placeholder when value should be pre-filled
      const checkSiswaAvailable = () => {
        if (siswa && siswa.length > 0) {
          console.log('Siswa options available, form prefilling complete');
          setIsPrefillingData(false);
          setHasUnsavedChanges(false);
        } else {
          console.log('Waiting for siswa options...');
          setTimeout(checkSiswaAvailable, 50);
        }
      };
      
      // If no siswa_id in the data or siswa is already available, complete immediately
      if (!siswaMagang.siswa_id || (siswa && siswa.length > 0)) {
        setTimeout(() => {
          setIsPrefillingData(false);
          setHasUnsavedChanges(false);
        }, 100);
      } else {
        checkSiswaAvailable();
      }
    } else {
      setIsEditMode(false);
      setIsPrefillingData(false);
      setHasUnsavedChanges(false);
      console.log('Clearing form for create mode');
      form.reset(defaultValues);
    }
  }, [siswaMagang, form, defaultValues, siswa]);

  const formatDataForSubmission = (data: FormData) => {
    console.log('Formatting data for submission:', data);
    
    const formattedData = {
      siswa_id: data.siswa_id && data.siswa_id !== '' ? data.siswa_id : null,
      kumiai_id: data.kumiai_id && data.kumiai_id !== '' ? data.kumiai_id : null,
      perusahaan_id: data.perusahaan_id && data.perusahaan_id !== '' ? data.perusahaan_id : null,
      program_id: data.program_id && data.program_id !== '' ? data.program_id : null,
      jenis_kerja_id: data.jenis_kerja_id && data.jenis_kerja_id !== '' ? data.jenis_kerja_id : null,
      posisi_kerja_id: data.posisi_kerja_id && data.posisi_kerja_id !== '' ? data.posisi_kerja_id : null,
      lpk_mitra_id: data.lpk_mitra_id && data.lpk_mitra_id !== '' ? data.lpk_mitra_id : null,
      demografi_province_id: data.demografi_province_id && data.demografi_province_id !== '' ? data.demografi_province_id : null,
      demografi_regency_id: data.demografi_regency_id && data.demografi_regency_id !== '' ? data.demografi_regency_id : null,
      lokasi: data.lokasi && data.lokasi !== '' ? data.lokasi : null,
      tanggal_mulai_kerja: data.tanggal_mulai_kerja && data.tanggal_mulai_kerja !== '' ? data.tanggal_mulai_kerja : null,
      tanggal_pulang_kerja: data.tanggal_pulang_kerja && data.tanggal_pulang_kerja !== '' ? data.tanggal_pulang_kerja : null,
      gaji: data.gaji && data.gaji !== '' ? parseFloat(data.gaji) : null,
      status_magang: data.status_magang || 'Aktif',
      avatar_url: data.avatar_url && data.avatar_url !== '' ? data.avatar_url : null,
    };

    // Validate required fields
    if (!formattedData.siswa_id) {
      throw new Error('Siswa ID is required');
    }

    console.log('Formatted result:', formattedData);
    return formattedData;
  };

  // Enhanced reset form with state management
  const resetForm = (newData?: SiswaMagang) => {
    console.log('resetForm called with newData:', newData?.id || 'none');
    
    setIsPrefillingData(true);
    
    if (newData) {
      setIsEditMode(true);
      // Reset with specific data
      const resetValues = {
        siswa_id: newData.siswa_id || '',
        kumiai_id: newData.kumiai_id || '',
        perusahaan_id: newData.perusahaan_id || '',
        program_id: newData.program_id || '',
        jenis_kerja_id: newData.jenis_kerja_id || '',
        posisi_kerja_id: newData.posisi_kerja_id || '',
        lpk_mitra_id: newData.lpk_mitra_id || '',
        demografi_province_id: newData.demografi_province_id || '',
        demografi_regency_id: newData.demografi_regency_id || '',
        lokasi: newData.lokasi || '',
        tanggal_mulai_kerja: newData.tanggal_mulai_kerja || '',
        tanggal_pulang_kerja: newData.tanggal_pulang_kerja || '',
        gaji: newData.gaji?.toString() || '',
        status_magang: newData.status_magang || 'Aktif',
        avatar_url: newData.avatar_url || '',
      };
      form.reset(resetValues);
      setTimeout(() => {
        setIsPrefillingData(false);
        setHasUnsavedChanges(false);
      }, 100);
    } else {
      setIsEditMode(false);
      // Reset to default empty state
      form.reset(defaultValues);
      setTimeout(() => {
        setIsPrefillingData(false);
        setHasUnsavedChanges(false);
      }, 100);
    }
  };

  // Function to check if form has unsaved changes
  const checkUnsavedChanges = () => {
    return hasUnsavedChanges;
  };

  // Function to mark form as saved
  const markAsSaved = () => {
    setHasUnsavedChanges(false);
  };

  return {
    form,
    formatDataForSubmission,
    resetForm,
    isEditMode,
    isPrefillingData,
    hasUnsavedChanges,
    checkUnsavedChanges,
    markAsSaved,
  };
}
