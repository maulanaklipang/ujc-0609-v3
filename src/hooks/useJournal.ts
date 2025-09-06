
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface JournalEntry {
  id: string;
  tanggal: string;
  kode_jurnal: string;
  deskripsi: string;
  referensi?: string;
  total_debit: number;
  total_kredit: number;
  status: string;
  created_at?: string;
  updated_at?: string;
}

export interface ChartOfAccount {
  id: string;
  kode_akun: string;
  nama_akun: string;
  jenis_akun: string;
  kategori: string;
  saldo_normal: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export function useJournal() {
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [chartOfAccounts, setChartOfAccounts] = useState<ChartOfAccount[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchJournalEntries = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // For now, return empty array since journal table doesn't exist yet
      setJournalEntries([]);
      
    } catch (err: any) {
      console.error('Error fetching journal entries:', err);
      setError(err.message || 'Failed to fetch journal entries');
      toast({
        title: "Error",
        description: "Failed to load journal entries",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchChartOfAccounts = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // For now, return empty array since chart_of_accounts table doesn't exist yet
      setChartOfAccounts([]);
      
    } catch (err: any) {
      console.error('Error fetching chart of accounts:', err);
      setError(err.message || 'Failed to fetch chart of accounts');
      toast({
        title: "Error",
        description: "Failed to load chart of accounts",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createJournalEntry = async (entry: Omit<JournalEntry, 'id'>) => {
    try {
      setIsLoading(true);
      
      // Placeholder for journal creation - table doesn't exist yet
      toast({
        title: "Info",
        description: "Journal functionality not yet implemented",
      });
      
    } catch (err: any) {
      console.error('Error creating journal entry:', err);
      toast({
        title: "Error",
        description: err.message || "Failed to create journal entry",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getJournalDetails = async (id: string) => {
    // Placeholder function for getting journal details
    return null;
  };

  useEffect(() => {
    fetchJournalEntries();
    fetchChartOfAccounts();
  }, []);

  return {
    journals: journalEntries, // Alias for compatibility
    journalEntries,
    chartOfAccounts,
    loading: isLoading, // Alias for compatibility
    isLoading,
    error,
    fetchJournalEntries,
    fetchChartOfAccounts,
    createJournal: createJournalEntry, // Alias for compatibility
    createJournalEntry,
    updateJournal: createJournalEntry, // Placeholder - same as create for now
    deleteJournal: async (id: string) => { // Placeholder delete function
      toast({
        title: "Info",
        description: "Delete functionality not yet implemented",
      });
    },
    getJournalDetails,
  };
}
