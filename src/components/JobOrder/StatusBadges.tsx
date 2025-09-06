
import React from 'react';
import { Badge } from "@/components/ui/badge";

export function StatusBadges() {
  const statuses = [
    { label: 'Inactive', variant: 'outline', gradient: 'from-muted to-muted/80', textColor: 'text-muted-foreground' },
    { label: 'RECRUITING', variant: 'default', gradient: 'from-primary to-primary/80', textColor: 'text-primary-foreground' },
    { label: 'CETAK', variant: 'secondary', gradient: 'from-accent to-accent/80', textColor: 'text-accent-foreground' },
    { label: 'PELATIHAN', variant: 'default', gradient: 'from-secondary to-secondary/80', textColor: 'text-secondary-foreground' },
    { label: 'WAWANCARA', variant: 'default', gradient: 'from-destructive to-destructive/80', textColor: 'text-destructive-foreground' },
    { label: 'SELESAI', variant: 'secondary', gradient: 'from-success to-success/80', textColor: 'text-success-foreground' },
    { label: 'CANCEL', variant: 'outline', gradient: 'from-warning to-warning/80', textColor: 'text-warning-foreground' }
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {statuses.map((status) => (
        <div key={status.label} className="group relative">
          <div className={`absolute -inset-0.5 bg-gradient-to-r ${status.gradient} rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-300`}></div>
          <Badge 
            variant={status.variant as any}
            className={`relative bg-gradient-to-r ${status.gradient} ${status.textColor} border-0 px-4 py-2 text-sm font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-default`}
          >
            {status.label}
          </Badge>
        </div>
      ))}
    </div>
  );
}
