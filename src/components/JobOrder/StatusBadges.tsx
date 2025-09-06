
import React from 'react';
import { Badge } from "@/components/ui/badge";

export function StatusBadges() {
  const statuses = [
    { label: 'Inactive', variant: 'outline' },
    { label: 'RECRUITING', variant: 'default' },
    { label: 'CETAK', variant: 'secondary' },
    { label: 'PELATIHAN', variant: 'default' },
    { label: 'WAWANCARA', variant: 'destructive' },
    { label: 'SELESAI', variant: 'secondary' },
    { label: 'CANCEL', variant: 'outline' }
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => (
        <Badge 
          key={status.label}
          variant={status.variant as any}
          className="px-3 py-1 text-sm"
        >
          {status.label}
        </Badge>
      ))}
    </div>
  );
}
