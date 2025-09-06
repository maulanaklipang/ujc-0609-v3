
import React from 'react';
import { Clock, CalendarDays, GraduationCap, User } from "lucide-react";
import { JobOrder } from '@/types/jobOrder';
import { format } from 'date-fns';
import { DetailRow } from './DetailRow';

interface JobOrderTimelineProps {
  jobOrder: JobOrder;
}

export function JobOrderTimeline({ jobOrder }: JobOrderTimelineProps) {
  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return 'Tidak tersedia';
    try {
      return format(new Date(dateString), 'EEE, dd-MMM-yyyy HH:mm:ss');
    } catch {
      return 'Tidak tersedia';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 mb-6">
        <div className="p-3 bg-gradient-to-br from-accent to-accent/80 rounded-xl shadow-lg">
          <Clock className="w-6 h-6 text-accent-foreground" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-foreground">Timeline Proses</h3>
          <p className="text-muted-foreground text-sm">Riwayat waktu proses</p>
        </div>
      </div>
      
      <div className="space-y-2 bg-muted/20 rounded-xl p-4 border border-border/50">
        <DetailRow 
          label="Tanggal Recruiting" 
          value="Thu, 09-Mar-2023 15:10:18"
          icon={CalendarDays}
        />
        
        <DetailRow 
          label="Tanggal Pelatihan" 
          value="Wed, 09-Apr-2025 09:10:27"
          icon={GraduationCap}
        />
        
        <DetailRow 
          label="Tanggal Wawancara" 
          value="Mon, 12-Jun-2023 13:09:37"
          icon={User}
        />
        
        <DetailRow 
          label="Tanggal Selesai" 
          value="Mon, 12-Jun-2023 13:14:20"
          icon={CalendarDays}
        />
        
        <DetailRow 
          label="Tanggal Dibuat" 
          value={jobOrder.created_at 
            ? formatDate(jobOrder.created_at)
            : 'Tidak tersedia'
          }
          icon={CalendarDays}
        />
        
        <DetailRow 
          label="Terakhir Diperbarui" 
          value={jobOrder.updated_at 
            ? formatDate(jobOrder.updated_at)
            : 'Tidak tersedia'
          }
          icon={CalendarDays}
        />
      </div>
    </div>
  );
}
