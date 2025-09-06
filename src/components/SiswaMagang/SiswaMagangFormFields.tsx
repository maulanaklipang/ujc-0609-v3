
import React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { FormData } from '@/hooks/useSiswaMagangForm';
import { ColumnConfig } from '@/hooks/useColumnVisibility';
import { StudentFields } from './FormFields/StudentFields';
import { OrganizationFields } from './FormFields/OrganizationFields';
import { WorkFields } from './FormFields/WorkFields';
import { DetailsFields } from './FormFields/DetailsFields';
import { LocationSelector } from './LocationSelector';

interface SiswaMagangFormFieldsProps {
  form: UseFormReturn<FormData>;
  siswa: Array<{ id: string; nama: string; nik: string }> | undefined;
  kumiai: Array<{ id: string; nama: string; kode: string }> | undefined;
  perusahaan: Array<{ id: string; nama: string; kode: string }> | undefined;
  program: Array<{ id: string; nama: string; kode: string }> | undefined;
  jenisKerja: Array<{ id: string; nama: string; kode: string }> | undefined;
  posisiKerja: Array<{ id: string; posisi: string; kode: string }> | undefined;
  visibleColumns?: ColumnConfig[];
  selectedSiswaName?: string; // Add this for pre-selected student name
}

export function SiswaMagangFormFields({
  form,
  siswa,
  kumiai,
  perusahaan,
  program,
  jenisKerja,
  posisiKerja,
  visibleColumns,
  selectedSiswaName
}: SiswaMagangFormFieldsProps) {
  return (
    <div className="space-y-4">
      {/* Basic Information */}
      <div className="border-b pb-3">
        <h3 className="text-base font-medium mb-3">Informasi Dasar</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StudentFields 
            form={form} 
            siswa={siswa}
            selectedSiswaName={selectedSiswaName}
          />
        </div>
      </div>

      {/* Organization Information */}
      <div className="border-b pb-3">
        <h3 className="text-base font-medium mb-3">Organisasi</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <OrganizationFields 
            form={form} 
            kumiai={kumiai} 
            perusahaan={perusahaan}
            visibleColumns={visibleColumns}
          />
        </div>
      </div>

      {/* Work Information */}
      <div className="border-b pb-3">
        <h3 className="text-base font-medium mb-3">Detail Pekerjaan</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <WorkFields 
            form={form} 
            program={program} 
            jenisKerja={jenisKerja} 
            posisiKerja={posisiKerja}
            visibleColumns={visibleColumns}
          />
        </div>
      </div>

      {/* Location Information */}
      <div className="border-b pb-3">
        <h3 className="text-base font-medium mb-3">Lokasi</h3>
        <LocationSelector form={form} />
      </div>

      {/* Additional Details */}
      <div>
        <h3 className="text-base font-medium mb-3">Detail Tambahan</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <DetailsFields 
            form={form} 
            visibleColumns={visibleColumns}
          />
        </div>
      </div>
    </div>
  );
}
