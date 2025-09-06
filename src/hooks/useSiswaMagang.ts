
import { useSiswaMagangUnified, useSiswaMagangById as useSiswaMagangByIdUnified } from './useSiswaMagangUnified';

export function useSiswaMagang() {
  const {
    siswaMagang,
    stats,
    isLoading,
    error,
    refetch,
    createSiswaMagang,
    updateSiswaMagang,
    deleteSiswaMagang,
    isCreating,
    isUpdating,
    isDeleting,
    connectionStatus,
  } = useSiswaMagangUnified({
    mode: 'full',
    enableRealtime: true,
    enableStats: true,
    initialLimit: 50,
  });

  // Enhanced debugging logs for consistency tracking
  console.log('useSiswaMagang: Unified hook state:', {
    dataCount: siswaMagang?.length || 0,
    isLoading,
    hasError: !!error,
    errorMessage: error?.message,
    connectionStatus,
    stats
  });

  return {
    siswaMagang,
    stats,
    isLoading,
    error,
    refetch,
    createSiswaMagang,
    updateSiswaMagang,
    deleteSiswaMagang,
    isCreating,
    isUpdating,
    isDeleting,
    connectionStatus,
  };
}

export function useSiswaMagangById(id: string) {
  const { data: siswaMagang, isLoading, error, refetch } = useSiswaMagangByIdUnified(id);

  // Enhanced debugging logs for individual record tracking
  console.log('useSiswaMagangById: Unified hook state for ID', id, {
    hasData: !!siswaMagang,
    isLoading,
    hasError: !!error,
    errorMessage: error?.message
  });

  return {
    siswaMagang,
    isLoading,
    error,
    refetch,
  };
}

// Re-export types for backward compatibility
export type { SiswaMagang, CreateSiswaMagangData, UpdateSiswaMagangData } from '@/types/siswaMagang';
