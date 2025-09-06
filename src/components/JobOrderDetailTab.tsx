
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
    <div className="space-y-8">
      {/* Main Job Order Details Card */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-accent/30 rounded-3xl blur opacity-25 group-hover:opacity-75 transition duration-1000"></div>
        <Card className="relative bg-card/80 backdrop-blur-xl border border-border/50 shadow-xl hover:shadow-2xl transition-all duration-500">
          <CardHeader className="relative overflow-hidden rounded-t-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/80"></div>
            <div className="absolute inset-0 opacity-30">
              <div className="w-full h-full bg-white/10 bg-[radial-gradient(circle_at_30%_30%,white_2px,transparent_2px)] bg-[size:20px_20px]"></div>
            </div>
            <CardTitle className="relative flex items-center gap-4 text-2xl font-bold text-primary-foreground">
              <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30 shadow-lg">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <div className="text-2xl font-bold">Detail Job Order</div>
                <div className="text-primary-foreground/80 text-sm font-normal mt-1">Informasi lengkap job order</div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Left Column - Basic Information */}
              <div className="space-y-6">
                <JobOrderBasicInfo 
                  jobOrder={jobOrder} 
                  getStatusBadgeVariant={getStatusBadgeVariant} 
                />
              </div>

              {/* Right Column - Timeline Information */}
              <div className="space-y-6">
                <JobOrderTimeline jobOrder={jobOrder} />
              </div>
            </div>

            {/* Status Section */}
            <div className="relative mt-12 pt-8">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-success to-success/80 rounded-xl shadow-lg">
                    <Activity className="w-6 h-6 text-success-foreground" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-foreground">Status Proses</h3>
                    <p className="text-muted-foreground text-sm">Status aktual dari proses job order</p>
                  </div>
                </div>
                <div className="p-6 bg-muted/30 rounded-2xl border border-border/50">
                  <StatusBadges />
                </div>
              </div>
            </div>

            {/* Notes Section */}
            {jobOrder.catatan && (
              <div className="relative mt-12 pt-8">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"></div>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-br from-warning to-warning/80 rounded-xl shadow-lg">
                      <FileText className="w-6 h-6 text-warning-foreground" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-foreground">Catatan</h3>
                      <p className="text-muted-foreground text-sm">Informasi tambahan untuk job order ini</p>
                    </div>
                  </div>
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-warning/20 to-accent/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-300"></div>
                    <div className="relative p-6 bg-card/50 backdrop-blur-sm rounded-2xl border border-border/50 shadow-lg">
                      <p className="text-foreground leading-relaxed text-base">
                        {jobOrder.catatan}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
