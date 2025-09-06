
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormData } from '@/hooks/useSiswaMagangForm';
import { BaseFormField } from './BaseFormField';

interface StudentFieldsProps {
  form: UseFormReturn<FormData>;
  siswa: Array<{ id: string; nama: string; nik: string }> | undefined;
  selectedSiswaName?: string; // Add this to pass the pre-selected student name
}

export function StudentFields({ form, siswa, selectedSiswaName }: StudentFieldsProps) {
  const currentValue = form.watch('siswa_id');
  
  console.log('StudentFields render:', { 
    siswaCount: siswa?.length || 0,
    currentValue,
    selectedSiswaName,
    siswaData: siswa
  });
  
  const siswaOptions = siswa?.map(item => ({
    id: item.id,
    label: `${item.nama} - ${item.nik}`,
    value: item.id
  })) || [];

  console.log('Processed siswa options:', {
    optionsCount: siswaOptions.length,
    options: siswaOptions,
    currentValueExists: siswaOptions.some(opt => opt.value === currentValue)
  });

  return (
    <BaseFormField
      form={form}
      name="siswa_id"
      label="Siswa"
      required
      type="select"
      placeholder="Pilih siswa"
      options={siswaOptions}
      selectedLabel={selectedSiswaName} // Pass the pre-selected name
    />
  );
}
