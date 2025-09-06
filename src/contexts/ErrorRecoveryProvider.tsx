import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface ErrorState {
  id: string;
  error: Error;
  context: string;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
  recoveryStrategy: 'retry' | 'refresh' | 'fallback' | 'ignore';
  isRecovering: boolean;
}

interface ErrorRecoveryContextType {
  errors: ErrorState[];
  isOnline: boolean;
  hasErrors: boolean;
  addError: (error: Error, context: string, options?: Partial<Pick<ErrorState, 'maxRetries' | 'recoveryStrategy'>>) => string;
  removeError: (id: string) => void;
  retryError: (id: string) => Promise<void>;
  retryAll: () => Promise<void>;
  clearErrors: () => void;
  getErrorById: (id: string) => ErrorState | undefined;
}

const ErrorRecoveryContext = createContext<ErrorRecoveryContextType | undefined>(undefined);

export function ErrorRecoveryProvider({ children }: { children: React.ReactNode }) {
  const [errors, setErrors] = useState<ErrorState[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Auto-retry failed requests when back online
      if (errors.length > 0) {
        toast({
          title: "Connection Restored",
          description: "Attempting to retry failed operations...",
        });
        retryAll();
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast({
        title: "Connection Lost",
        description: "You're currently offline. Changes will be synced when connection is restored.",
        variant: "destructive",
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [errors.length]);

  const addError = useCallback((
    error: Error, 
    context: string, 
    options: Partial<Pick<ErrorState, 'maxRetries' | 'recoveryStrategy'>> = {}
  ): string => {
    const id = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const errorState: ErrorState = {
      id,
      error,
      context,
      timestamp: Date.now(),
      retryCount: 0,
      maxRetries: options.maxRetries || 3,
      recoveryStrategy: options.recoveryStrategy || 'retry',
      isRecovering: false,
    };

    setErrors(prev => [...prev, errorState]);

    // Show error toast based on context
    const isAuthError = error.message.includes('JWT') || 
                       error.message.includes('not authenticated') ||
                       error.message.includes('row-level security');

    if (!isAuthError) {
      toast({
        title: `Error in ${context}`,
        description: getErrorMessage(error),
        variant: "destructive",
        action: errorState.recoveryStrategy === 'retry' && errorState.retryCount < errorState.maxRetries 
          ? (<button onClick={() => retryError(id)} className="text-xs">Retry</button>)
          : undefined,
      });
    }

    return id;
  }, [toast]);

  const removeError = useCallback((id: string) => {
    setErrors(prev => prev.filter(error => error.id !== id));
  }, []);

  const retryError = useCallback(async (id: string) => {
    const errorState = errors.find(e => e.id === id);
    if (!errorState) return;

    if (errorState.retryCount >= errorState.maxRetries) {
      toast({
        title: "Retry Limit Reached",
        description: `Maximum retry attempts reached for ${errorState.context}`,
        variant: "destructive",
      });
      return;
    }

    setErrors(prev => 
      prev.map(error => 
        error.id === id 
          ? { ...error, isRecovering: true, retryCount: error.retryCount + 1 }
          : error
      )
    );

    try {
      // Implement recovery strategies
      switch (errorState.recoveryStrategy) {
        case 'retry':
          // Invalidate and refetch related queries
          await queryClient.invalidateQueries();
          break;
        case 'refresh':
          // Force refresh the page
          window.location.reload();
          break;
        case 'fallback':
          // Use cached data or show fallback UI
          // This is handled by individual components
          break;
        case 'ignore':
          // Just remove the error
          break;
      }

      // Remove error if recovery was successful
      setTimeout(() => {
        removeError(id);
        toast({
          title: "Recovery Successful",
          description: `${errorState.context} has been restored.`,
        });
      }, 1000);

    } catch (retryError) {
      setErrors(prev => 
        prev.map(error => 
          error.id === id 
            ? { ...error, isRecovering: false, error: retryError as Error }
            : error
        )
      );

      toast({
        title: "Recovery Failed",
        description: `Failed to recover ${errorState.context}. Will retry later.`,
        variant: "destructive",
      });
    }
  }, [errors, queryClient, toast, removeError]);

  const retryAll = useCallback(async () => {
    const retryableErrors = errors.filter(
      error => error.retryCount < error.maxRetries && !error.isRecovering
    );

    if (retryableErrors.length === 0) return;

    toast({
      title: "Retrying Operations",
      description: `Attempting to retry ${retryableErrors.length} failed operations...`,
    });

    // Retry all errors concurrently
    const retryPromises = retryableErrors.map(error => retryError(error.id));
    await Promise.allSettled(retryPromises);
  }, [errors, retryError, toast]);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  const getErrorById = useCallback((id: string) => {
    return errors.find(error => error.id === id);
  }, [errors]);

  // Auto-cleanup old errors (after 10 minutes)
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      setErrors(prev => 
        prev.filter(error => now - error.timestamp < 10 * 60 * 1000)
      );
    }, 60000); // Check every minute

    return () => clearInterval(cleanup);
  }, []);

  // Auto-retry errors when connection is restored
  useEffect(() => {
    if (isOnline && errors.length > 0) {
      const timer = setTimeout(() => {
        retryAll();
      }, 2000); // Wait 2 seconds after connection is restored

      return () => clearTimeout(timer);
    }
  }, [isOnline, errors.length, retryAll]);

  const value: ErrorRecoveryContextType = {
    errors,
    isOnline,
    hasErrors: errors.length > 0,
    addError,
    removeError,
    retryError,
    retryAll,
    clearErrors,
    getErrorById,
  };

  return (
    <ErrorRecoveryContext.Provider value={value}>
      {children}
    </ErrorRecoveryContext.Provider>
  );
}

export function useErrorRecovery() {
  const context = useContext(ErrorRecoveryContext);
  if (context === undefined) {
    throw new Error('useErrorRecovery must be used within an ErrorRecoveryProvider');
  }
  return context;
}

// Helper function to get user-friendly error messages
function getErrorMessage(error: Error): string {
  if (error.message.includes('fetch')) {
    return 'Network connection error. Please check your internet connection.';
  }
  if (error.message.includes('JWT') || error.message.includes('not authenticated')) {
    return 'Session expired. Please log in again.';
  }
  if (error.message.includes('row-level security')) {
    return 'Access denied. You may not have permission for this operation.';
  }
  if (error.message.includes('timeout')) {
    return 'Request timed out. Please try again.';
  }
  return error.message || 'An unexpected error occurred.';
}

// Custom hook for managed error handling
export function useManagedError(context: string) {
  const { addError, removeError, getErrorById } = useErrorRecovery();

  const handleError = useCallback((
    error: Error, 
    options?: Partial<Pick<ErrorState, 'maxRetries' | 'recoveryStrategy'>>
  ) => {
    return addError(error, context, options);
  }, [addError, context]);

  const clearError = useCallback((id: string) => {
    removeError(id);
  }, [removeError]);

  return {
    handleError,
    clearError,
    getErrorById,
  };
}