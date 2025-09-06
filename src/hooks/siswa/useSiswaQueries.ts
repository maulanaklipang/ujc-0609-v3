import { useQuery } from '@tanstack/react-query';
import { siswaService } from '@/services/siswaService';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Siswa } from './types';
import { isAuthError, getAuthErrorMessage, getErrorTitle, shouldRetryQuery } from '@/utils/authErrorHandler';

const SISWA_QUERY_KEY = 'siswa';

export function useSiswaQueries() {
  const { toast } = useToast();
  const { user, session } = useAuth();

  const {
    data: siswa,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [SISWA_QUERY_KEY],
    queryFn: async (): Promise<Siswa[]> => {
      try {
        console.log('Fetching siswa data...');
        const result = await siswaService.fetchAll();
        console.log('Siswa data fetched successfully:', result?.length || 0, 'records');
        return result;
      } catch (error) {
        console.error('Error fetching siswa:', error);
        
        toast({
          title: getErrorTitle(error as Error),
          description: getAuthErrorMessage(error as Error),
          variant: "destructive",
        });
        
        throw error;
      }
    },
    enabled: !!user && !!session, // Only run query if user is authenticated
    staleTime: 1000 * 30, // Reduced from 5 minutes to 30 seconds for better sync
    gcTime: 1000 * 60 * 5, // 5 minutes
    retry: (failureCount, error) => {
      return shouldRetryQuery(error as Error) && failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnMount: true, // Always refetch on mount
  });

  return {
    siswa,
    isLoading,
    error,
    refetch,
  };
}

export function useSiswaAvailableForMagang() {
  const { toast } = useToast();
  const { user, session } = useAuth();

  const {
    data: availableSiswa,
    isLoading: isLoadingAvailable,
    error: errorAvailable,
    refetch: refetchAvailable,
  } = useQuery({
    queryKey: [SISWA_QUERY_KEY, 'available-for-magang'],
    queryFn: async (): Promise<Siswa[]> => {
      try {
        console.log('Fetching available siswa for magang...');
        const result = await siswaService.fetchAvailableForMagang();
        console.log('Available siswa for magang fetched successfully:', result?.length || 0, 'records');
        return result;
      } catch (error) {
        console.error('Error fetching available siswa for magang:', error);
        
        toast({
          title: getErrorTitle(error as Error),
          description: getAuthErrorMessage(error as Error),
          variant: "destructive",
        });
        
        throw error;
      }
    },
    enabled: !!user && !!session, // Only run query if user is authenticated
    staleTime: 1000 * 15, // 15 seconds - even shorter for real-time accuracy
    gcTime: 1000 * 60 * 2, // 2 minutes
    retry: (failureCount, error) => {
      return shouldRetryQuery(error as Error) && failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  return {
    availableSiswa,
    isLoadingAvailable,
    errorAvailable,
    refetchAvailable,
  };
}

export function useSiswaById(id: string) {
  const { user, session } = useAuth();
  
  return useQuery({
    queryKey: [SISWA_QUERY_KEY, id],
    queryFn: async (): Promise<Siswa | null> => {
      if (!id) return null;
      console.log('Fetching siswa by ID:', id);
      return await siswaService.fetchById(id);
    },
    enabled: !!user && !!session && !!id, // Only run query if user is authenticated and ID is provided
    staleTime: 1000 * 30, // 30 seconds for individual records
    gcTime: 1000 * 60 * 5,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    retry: (failureCount, error) => {
      return shouldRetryQuery(error as Error) && failureCount < 3;
    },
  });
}