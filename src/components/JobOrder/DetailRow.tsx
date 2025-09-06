
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface DetailRowProps {
  label: string;
  value: string | number | React.ReactNode;
  icon?: LucideIcon;
}

export function DetailRow({ label, value, icon: Icon }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3 py-3 px-3 rounded-lg transition-colors hover:bg-muted/30">
      <div className="flex items-center gap-3 min-w-[180px] text-sm font-medium text-muted-foreground">
        {Icon && (
          <div className="p-2 bg-muted rounded-lg">
            <Icon className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
        <span>{label}</span>
      </div>
      <div className="flex-1 text-sm font-medium text-foreground">
        {value}
      </div>
    </div>
  );
}
