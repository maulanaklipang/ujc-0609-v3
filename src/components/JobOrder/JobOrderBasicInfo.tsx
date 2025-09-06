
import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Briefcase, Building, Target, Users, Tag } from "lucide-react";
import { JobOrder } from '@/types/jobOrder';
import { DetailRow } from './DetailRow';

interface JobOrderBasicInfoProps {
  jobOrder: JobOrder;
  getStatusBadgeVariant: (status: string) => "default" | "destructive" | "secondary" | "outline";
}

export function JobOrderBasicInfo({ jobOrder, getStatusBadgeVariant }: JobOrderBasicInfoProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="flat-icon-container bg-primary text-primary-foreground">
          <Briefcase className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Informasi Umum</h3>
          <p className="text-muted-foreground text-sm">Data dasar job order</p>
        </div>
      </div>
      
      <div className="space-y-2 bg-muted/20 rounded-lg p-4 border border-border">
      
      <DetailRow 
        label="Nama Job Order" 
        value={jobOrder.nama_job_order}
        icon={Tag}
      />
      
      <DetailRow 
        label="Jenis Kerja" 
        value={jobOrder.jenis_kerja?.nama || 'Tidak ditentukan'}
        icon={Briefcase}
      />
      
      <DetailRow 
        label="Kumiai" 
        value={jobOrder.kumiai?.nama || 'Tidak ditentukan'}
        icon={Building}
      />
      
      <DetailRow 
        label="Kuota" 
        value={`${jobOrder.kuota || 0} posisi`}
        icon={Target}
      />
      
      <DetailRow 
        label="Jumlah Peserta" 
        value={`${jobOrder.peserta_count || 0} peserta`}
        icon={Users}
      />
      
        <DetailRow 
          label="Status Job Order" 
          value={
            <Badge 
              variant={getStatusBadgeVariant(jobOrder.status || 'Tidak Aktif')}
            >
              {jobOrder.status || 'Tidak Aktif'}
            </Badge>
          }
        />
      </div>
    </div>
  );
}
