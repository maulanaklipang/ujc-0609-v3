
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
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-gradient-to-br from-primary to-primary/80 rounded-xl shadow-lg">
          <Briefcase className="w-6 h-6 text-primary-foreground" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-foreground">Informasi Umum</h3>
          <p className="text-muted-foreground text-sm">Data dasar job order</p>
        </div>
      </div>
      
      <div className="space-y-2 bg-muted/20 rounded-xl p-4 border border-border/50">{/* ... keep existing code */}
      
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
              className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground border-0 px-4 py-1.5 text-sm shadow-lg hover:shadow-xl transition-shadow duration-200"
            >
              {jobOrder.status || 'Tidak Aktif'}
            </Badge>
          }
        />
      </div>
    </div>
  );
}
