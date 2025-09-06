import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

interface LoadingState {
  id: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  progress?: number;
  startTime: number;
}

interface LoadingStateContextType {
  loadingStates: LoadingState[];
  isLoading: boolean;
  globalProgress: number;
  currentLoadingMessage: string;
  addLoading: (id: string, message: string, priority?: 'low' | 'medium' | 'high' | 'critical') => void;
  removeLoading: (id: string) => void;
  updateProgress: (id: string, progress: number) => void;
  clearAllLoading: () => void;
  getLoadingById: (id: string) => LoadingState | undefined;
}

const LoadingStateContext = createContext<LoadingStateContextType | undefined>(undefined);

export function LoadingStateProvider({ children }: { children: React.ReactNode }) {
  const [loadingStates, setLoadingStates] = useState<LoadingState[]>([]);

  const addLoading = useCallback((
    id: string, 
    message: string, 
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ) => {
    setLoadingStates(prev => {
      // Remove existing loading state with same id
      const filtered = prev.filter(state => state.id !== id);
      // Add new loading state
      const newState: LoadingState = {
        id,
        message,
        priority,
        startTime: Date.now(),
      };
      return [...filtered, newState].sort((a, b) => {
        // Sort by priority: critical > high > medium > low
        const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });
    });
  }, []);

  const removeLoading = useCallback((id: string) => {
    setLoadingStates(prev => prev.filter(state => state.id !== id));
  }, []);

  const updateProgress = useCallback((id: string, progress: number) => {
    setLoadingStates(prev => 
      prev.map(state => 
        state.id === id 
          ? { ...state, progress: Math.max(0, Math.min(100, progress)) }
          : state
      )
    );
  }, []);

  const clearAllLoading = useCallback(() => {
    setLoadingStates([]);
  }, []);

  const getLoadingById = useCallback((id: string) => {
    return loadingStates.find(state => state.id === id);
  }, [loadingStates]);

  // Computed values
  const isLoading = loadingStates.length > 0;
  const currentLoadingMessage = loadingStates[0]?.message || '';
  
  const globalProgress = loadingStates.length > 0 
    ? loadingStates.reduce((sum, state) => sum + (state.progress || 0), 0) / loadingStates.length
    : 0;

  // Auto-cleanup long-running loading states (after 5 minutes)
  useEffect(() => {
    const cleanup = setInterval(() => {
      const now = Date.now();
      setLoadingStates(prev => 
        prev.filter(state => now - state.startTime < 5 * 60 * 1000)
      );
    }, 60000); // Check every minute

    return () => clearInterval(cleanup);
  }, []);

  const value: LoadingStateContextType = {
    loadingStates,
    isLoading,
    globalProgress,
    currentLoadingMessage,
    addLoading,
    removeLoading,
    updateProgress,
    clearAllLoading,
    getLoadingById,
  };

  return (
    <LoadingStateContext.Provider value={value}>
      {children}
    </LoadingStateContext.Provider>
  );
}

export function useLoadingState() {
  const context = useContext(LoadingStateContext);
  if (context === undefined) {
    throw new Error('useLoadingState must be used within a LoadingStateProvider');
  }
  return context;
}

// Custom hook for managed loading states
export function useManagedLoading(id: string) {
  const { addLoading, removeLoading, updateProgress, getLoadingById } = useLoadingState();

  const startLoading = useCallback((
    message: string, 
    priority?: 'low' | 'medium' | 'high' | 'critical'
  ) => {
    addLoading(id, message, priority);
  }, [id, addLoading]);

  const stopLoading = useCallback(() => {
    removeLoading(id);
  }, [id, removeLoading]);

  const setProgress = useCallback((progress: number) => {
    updateProgress(id, progress);
  }, [id, updateProgress]);

  const currentState = getLoadingById(id);

  return {
    startLoading,
    stopLoading,
    setProgress,
    isLoading: !!currentState,
    currentState,
  };
}