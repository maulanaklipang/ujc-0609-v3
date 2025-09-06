import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface GenerationConfig {
  entities: Record<string, number>;
  clearExisting?: boolean;
}

interface GenerationResult {
  success: boolean;
  message: string;
  generatedCounts: Record<string, number>;
}

export function useMockDataGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastGenerated, setLastGenerated] = useState<Date | null>(null);
  const queryClient = useQueryClient();

  const generateMockData = useCallback(async (config: GenerationConfig): Promise<GenerationResult> => {
    setIsGenerating(true);
    setProgress(0);

    try {
      // Call the edge function
      const { data, error } = await supabase.functions.invoke('generate-mock-data', {
        body: config
      });

      if (error) {
        throw error;
      }

      // Simulate progress updates while generation happens
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + Math.random() * 10;
        });
      }, 500);

      // Wait for completion
      await new Promise(resolve => setTimeout(resolve, 2000));
      clearInterval(progressInterval);
      setProgress(100);

      // Invalidate all related queries to refresh data
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['kumiai'] }),
        queryClient.invalidateQueries({ queryKey: ['perusahaan'] }),
        queryClient.invalidateQueries({ queryKey: ['program'] }),
        queryClient.invalidateQueries({ queryKey: ['jenis_kerja'] }),
        queryClient.invalidateQueries({ queryKey: ['posisi_kerja'] })
      ]);

      setLastGenerated(new Date());
      
      return data as GenerationResult;
    } catch (error) {
      console.error('Mock data generation failed:', error);
      throw error;
    } finally {
      setIsGenerating(false);
      setTimeout(() => setProgress(0), 2000);
    }
  }, [queryClient]);

  return {
    generateMockData,
    isGenerating,
    progress,
    lastGenerated
  };
}