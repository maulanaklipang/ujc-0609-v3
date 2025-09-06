
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Activity } from "lucide-react";
import { JobOrder } from '@/types/jobOrder';
import { JobOrderBasicInfo } from './JobOrder/JobOrderBasicInfo';
import { JobOrderTimeline } from './JobOrder/JobOrderTimeline';
import { StatusBadges } from './JobOrder/StatusBadges';

interface JobOrderDetailTabProps {
  jobOrder: JobOrder;
}

export function JobOrderDetailTab({ jobOrder }: JobOrderDetailTabProps) {
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'Aktif': return 'default';
      case 'Tidak Aktif': return 'destructive';
      case 'Selesai': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Job Order Details Card */}
      <Card className="flat-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="flat-icon-container bg-primary text-primary-foreground">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xl font-bold">Detail Job Order</div>
              <div className="text-muted-foreground text-sm font-normal">Informasi lengkap job order</div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Basic Information */}
            <div>
              <JobOrderBasicInfo 
                jobOrder={jobOrder} 
                getStatusBadgeVariant={getStatusBadgeVariant} 
              />
            </div>

            {/* Right Column - Timeline Information */}
            <div>
              <JobOrderTimeline jobOrder={jobOrder} />
            </div>
          </div>

          {/* Status Section */}
          <div className="mt-8 pt-6 border-t border-border">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flat-icon-container bg-success text-success-foreground">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Status Proses</h3>
                  <p className="text-muted-foreground text-sm">Status aktual dari proses job order</p>
                </div>
              </div>
              <div className="p-4 bg-muted/20 rounded-lg border border-border">
                <StatusBadges />
              </div>
            </div>
          </div>

          {/* Notes Section */}
          {jobOrder.catatan && (
            <div className="mt-8 pt-6 border-t border-border">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flat-icon-container bg-warning text-warning-foreground">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Catatan</h3>
                    <p className="text-muted-foreground text-sm">Informasi tambahan untuk job order ini</p>
                  </div>
                </div>
                <div className="p-4 bg-muted/20 rounded-lg border border-border">
                  <p className="text-foreground leading-relaxed">
                    {jobOrder.catatan}
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
