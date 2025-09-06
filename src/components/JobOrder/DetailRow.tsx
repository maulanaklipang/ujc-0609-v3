
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface DetailRowProps {
  label: string;
  value: string | number | React.ReactNode;
  icon?: LucideIcon;
}

export function DetailRow({ label, value, icon: Icon }: DetailRowProps) {
  return (
    <div className="group relative flex items-start gap-4 py-4 px-4 rounded-xl transition-all duration-300 hover:bg-muted/30 hover:shadow-sm last:border-0">
      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="relative flex items-center gap-4 min-w-[200px] text-sm font-semibold text-muted-foreground">
        {Icon && (
          <div className="p-2.5 bg-gradient-to-br from-primary to-primary/80 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-200">
            <Icon className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
        <span className="group-hover:text-foreground transition-colors duration-200">{label}</span>
      </div>
      <div className="relative flex-1 text-sm font-medium text-foreground">
        {value}
      </div>
    </div>
  );
}
