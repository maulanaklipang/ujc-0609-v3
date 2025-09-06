import React from 'react';
import { cn } from '@/lib/utils';

interface SmartSkeletonProps {
  variant?: 'card' | 'list' | 'table' | 'profile' | 'dashboard' | 'form';
  rows?: number;
  columns?: number;
  showAvatar?: boolean;
  showImage?: boolean;
  className?: string;
  animate?: boolean;
}

const SkeletonBase = ({ className, animate = true, ...props }: React.HTMLAttributes<HTMLDivElement> & { animate?: boolean }) => (
  <div
    className={cn(
      "rounded-md bg-muted",
      animate && "animate-pulse",
      className
    )}
    {...props}
  />
);

export function SmartSkeleton({
  variant = 'card',
  rows = 3,
  columns = 1,
  showAvatar = false,
  showImage = false,
  className,
  animate = true,
}: SmartSkeletonProps) {
  
  const renderCardSkeleton = () => (
    <div className={cn("p-6 border rounded-lg space-y-4", className)}>
      {showImage && <SkeletonBase className="h-48 w-full" animate={animate} />}
      <div className="space-y-2">
        <SkeletonBase className="h-4 w-3/4" animate={animate} />
        <SkeletonBase className="h-4 w-1/2" animate={animate} />
      </div>
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, i) => (
          <SkeletonBase key={i} className="h-3 w-full" animate={animate} />
        ))}
      </div>
    </div>
  );

  const renderListSkeleton = () => (
    <div className={cn("space-y-3", className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 border rounded">
          {showAvatar && <SkeletonBase className="h-10 w-10 rounded-full" animate={animate} />}
          <div className="flex-1 space-y-2">
            <SkeletonBase className="h-4 w-3/4" animate={animate} />
            <SkeletonBase className="h-3 w-1/2" animate={animate} />
          </div>
          <SkeletonBase className="h-8 w-20" animate={animate} />
        </div>
      ))}
    </div>
  );

  const renderTableSkeleton = () => (
    <div className={cn("border rounded-lg", className)}>
      {/* Table Header */}
      <div className="border-b p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, i) => (
            <SkeletonBase key={i} className="h-4 w-20" animate={animate} />
          ))}
        </div>
      </div>
      
      {/* Table Rows */}
      <div className="space-y-0">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="border-b last:border-b-0 p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <SkeletonBase 
                  key={colIndex} 
                  className={cn(
                    "h-4",
                    colIndex === 0 && showAvatar ? "w-full" : "w-3/4"
                  )} 
                  animate={animate} 
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderProfileSkeleton = () => (
    <div className={cn("p-6 border rounded-lg", className)}>
      <div className="flex items-start space-x-4">
        <SkeletonBase className="h-20 w-20 rounded-full" animate={animate} />
        <div className="flex-1 space-y-3">
          <div className="space-y-2">
            <SkeletonBase className="h-6 w-48" animate={animate} />
            <SkeletonBase className="h-4 w-32" animate={animate} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1">
                <SkeletonBase className="h-3 w-16" animate={animate} />
                <SkeletonBase className="h-4 w-24" animate={animate} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderDashboardSkeleton = () => (
    <div className={cn("space-y-6", className)}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-6 border rounded-lg space-y-2">
            <SkeletonBase className="h-4 w-20" animate={animate} />
            <SkeletonBase className="h-8 w-16" animate={animate} />
            <SkeletonBase className="h-3 w-24" animate={animate} />
          </div>
        ))}
      </div>
      
      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 border rounded-lg space-y-4">
          <SkeletonBase className="h-6 w-32" animate={animate} />
          <SkeletonBase className="h-64 w-full" animate={animate} />
        </div>
        <div className="p-6 border rounded-lg space-y-4">
          <SkeletonBase className="h-6 w-32" animate={animate} />
          <SkeletonBase className="h-64 w-full" animate={animate} />
        </div>
      </div>
    </div>
  );

  const renderFormSkeleton = () => (
    <div className={cn("p-6 border rounded-lg space-y-6", className)}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <SkeletonBase className="h-4 w-24" animate={animate} />
          <SkeletonBase className="h-10 w-full" animate={animate} />
        </div>
      ))}
      <div className="flex space-x-2 pt-4">
        <SkeletonBase className="h-10 w-20" animate={animate} />
        <SkeletonBase className="h-10 w-20" animate={animate} />
      </div>
    </div>
  );

  switch (variant) {
    case 'card':
      return renderCardSkeleton();
    case 'list':
      return renderListSkeleton();
    case 'table':
      return renderTableSkeleton();
    case 'profile':
      return renderProfileSkeleton();
    case 'dashboard':
      return renderDashboardSkeleton();
    case 'form':
      return renderFormSkeleton();
    default:
      return renderCardSkeleton();
  }
}

// Specific skeleton components for common use cases
export const TableSkeleton = ({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) => (
  <SmartSkeleton variant="table" rows={rows} columns={columns} />
);

export const CardSkeleton = ({ showImage = false }: { showImage?: boolean }) => (
  <SmartSkeleton variant="card" showImage={showImage} />
);

export const ListSkeleton = ({ rows = 5, showAvatar = true }: { rows?: number; showAvatar?: boolean }) => (
  <SmartSkeleton variant="list" rows={rows} showAvatar={showAvatar} />
);

export const ProfileSkeleton = () => (
  <SmartSkeleton variant="profile" />
);

export const DashboardSkeleton = () => (
  <SmartSkeleton variant="dashboard" />
);

export const FormSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <SmartSkeleton variant="form" rows={rows} />
);