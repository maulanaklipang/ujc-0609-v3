import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSiswaPendidikan } from './useSiswaPendidikan';
import { useSiswaPengalamanKerja } from './useSiswaPengalamanKerja';
import { useSiswaKontakKeluarga } from './useSiswaKontakKeluarga';
import { useSiswaKeluargaIndonesia } from './useSiswaKeluargaIndonesia';
import { useSiswaKeluargaJepang } from './useSiswaKeluargaJepang';

export function useSiswaProfileCompleteness(siswaId: string) {
  const { pendidikan } = useSiswaPendidikan(siswaId);
  const { pengalamanKerja } = useSiswaPengalamanKerja(siswaId);
  const { kontakKeluarga } = useSiswaKontakKeluarga(siswaId);
  const { keluargaIndonesia } = useSiswaKeluargaIndonesia(siswaId);
  const { keluargaJepang } = useSiswaKeluargaJepang(siswaId);

  // Set up real-time subscriptions for all tables
  useEffect(() => {
    if (!siswaId) return;

    const channels = [
      supabase
        .channel('siswa_pendidikan_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'siswa_pendidikan',
            filter: `siswa_id=eq.${siswaId}`
          },
          () => {
            // Data will be refetched automatically by the individual hooks
          }
        )
        .subscribe(),

      supabase
        .channel('siswa_pengalaman_kerja_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'siswa_pengalaman_kerja',
            filter: `siswa_id=eq.${siswaId}`
          },
          () => {
            // Data will be refetched automatically by the individual hooks
          }
        )
        .subscribe(),

      supabase
        .channel('siswa_kontak_keluarga_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'siswa_kontak_keluarga',
            filter: `siswa_id=eq.${siswaId}`
          },
          () => {
            // Data will be refetched automatically by the individual hooks
          }
        )
        .subscribe(),

      supabase
        .channel('siswa_keluarga_indonesia_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'siswa_keluarga_indonesia',
            filter: `siswa_id=eq.${siswaId}`
          },
          () => {
            // Data will be refetched automatically by the individual hooks
          }
        )
        .subscribe(),

      supabase
        .channel('siswa_keluarga_jepang_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'siswa_keluarga_jepang',
            filter: `siswa_id=eq.${siswaId}`
          },
          () => {
            // Data will be refetched automatically by the individual hooks
          }
        )
        .subscribe()
    ];

    return () => {
      channels.forEach(channel => {
        supabase.removeChannel(channel);
      });
    };
  }, [siswaId]);

  return {
    pendidikan,
    pengalamanKerja,
    kontakKeluarga,
    keluargaIndonesia,
    keluargaJepang
  };
}