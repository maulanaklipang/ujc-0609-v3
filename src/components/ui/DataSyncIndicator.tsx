import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertCircle, RefreshCw, Wifi, WifiOff, Clock } from 'lucide-react';
import { useLoadingState } from '@/contexts/LoadingStateProvider';
import { useErrorRecovery } from '@/contexts/ErrorRecoveryProvider';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface DataSyncIndicatorProps {
  queryKey?: string[];
  className?: string;
  showDetails?: boolean;
  compact?: boolean;
}

export function DataSyncIndicator({ 
  queryKey,
  className,
  showDetails = false,
  compact = false 
}: DataSyncIndicatorProps) {
  const { isLoading, loadingStates, globalProgress } = useLoadingState();
  const { isOnline, hasErrors, errors, retryAll } = useErrorRecovery();
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);

  // Update last sync time when loading completes
  useEffect(() => {
    if (!isLoading && loadingStates.length === 0) {
      setLastSyncTime(new Date());
    }
  }, [isLoading, loadingStates.length]);

  // Get sync status
  const getSyncStatus = () => {
    if (!isOnline) return 'offline';
    if (hasErrors) return 'error';
    if (isLoading) return 'syncing';
    return 'synced';
  };

  const status = getSyncStatus();

  // Get status display info
  const getStatusInfo = () => {
    switch (status) {
      case 'offline':
        return {
          icon: WifiOff,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          message: 'Offline',
          description: 'No internet connection',
        };
      case 'error':
        return {
          icon: AlertCircle,
          color: 'text-destructive',
          bgColor: 'bg-destructive/10',
          message: `${errors.length} Error${errors.length > 1 ? 's' : ''}`,
          description: 'Sync errors occurred',
        };
      case 'syncing':
        return {
          icon: RefreshCw,
          color: 'text-primary',
          bgColor: 'bg-primary/10',
          message: 'Syncing...',
          description: `${loadingStates.length} operation${loadingStates.length > 1 ? 's' : ''} in progress`,
        };
      case 'synced':
        return {
          icon: CheckCircle,
          color: 'text-success',
          bgColor: 'bg-success/10',
          message: 'Synced',
          description: lastSyncTime ? `Last synced ${formatRelativeTime(lastSyncTime)}` : 'Data is up to date',
        };
      default:
        return {
          icon: Clock,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          message: 'Unknown',
          description: 'Unknown sync status',
        };
    }
  };

  const statusInfo = getStatusInfo();
  const Icon = statusInfo.icon;

  if (compact) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn("flex items-center space-x-1", className)}>
            <Icon 
              className={cn(
                "h-4 w-4",
                statusInfo.color,
                status === 'syncing' && "animate-spin"
              )} 
            />
            {showDetails && (
              <span className={cn("text-xs", statusInfo.color)}>
                {statusInfo.message}
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-center">
            <p className="font-medium">{statusInfo.message}</p>
            <p className="text-xs text-muted-foreground">{statusInfo.description}</p>
            {globalProgress > 0 && status === 'syncing' && (
              <div className="mt-2">
                <div className="w-24 bg-muted rounded-full h-1">
                  <div 
                    className="bg-primary h-1 rounded-full transition-all duration-300"
                    style={{ width: `${globalProgress}%` }}
                  />
                </div>
                <p className="text-xs mt-1">{Math.round(globalProgress)}%</p>
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <Badge 
        variant="outline"
        className={cn(
          "flex items-center space-x-1 px-2 py-1",
          statusInfo.bgColor,
          statusInfo.color
        )}
      >
        <Icon 
          className={cn(
            "h-3 w-3",
            status === 'syncing' && "animate-spin"
          )} 
        />
        <span className="text-xs font-medium">{statusInfo.message}</span>
      </Badge>

      {showDetails && (
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <span>{statusInfo.description}</span>
          
          {globalProgress > 0 && status === 'syncing' && (
            <div className="flex items-center space-x-1">
              <div className="w-16 bg-muted rounded-full h-1">
                <div 
                  className="bg-primary h-1 rounded-full transition-all duration-300"
                  style={{ width: `${globalProgress}%` }}
                />
              </div>
              <span>{Math.round(globalProgress)}%</span>
            </div>
          )}

          {hasErrors && (
            <Button
              size="sm"
              variant="outline"
              onClick={retryAll}
              className="h-6 px-2 text-xs"
            >
              Retry All
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

// Helper function to format relative time
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  if (seconds > 30) return `${seconds}s ago`;
  return 'just now';
}

// Specialized sync indicators for specific use cases
export const GlobalSyncIndicator = () => (
  <DataSyncIndicator showDetails className="fixed bottom-4 right-4 z-50" />
);

export const CompactSyncIndicator = ({ className }: { className?: string }) => (
  <DataSyncIndicator compact className={className} />
);

export const DetailedSyncIndicator = ({ className }: { className?: string }) => (
  <DataSyncIndicator showDetails className={className} />
);