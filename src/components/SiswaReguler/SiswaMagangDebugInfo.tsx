import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RefreshCw, Database, AlertCircle, CheckCircle2, TrendingUp } from 'lucide-react';
import { useDataQuality, useIncompleteRecords } from '@/hooks/useDataQuality';
import type { SiswaMagang } from '@/types/siswaMagang';

interface SiswaMagangDebugInfoProps {
  siswaMagang: SiswaMagang[];
  isLoading: boolean;
  error: Error | null;
  onRefresh: () => void;
  showDebugInfo?: boolean;
}

export function SiswaMagangDebugInfo({ 
  siswaMagang, 
  isLoading, 
  error, 
  onRefresh,
  showDebugInfo = false 
}: SiswaMagangDebugInfoProps) {
  const { data: qualityMetrics, isLoading: qualityLoading, refetch: refetchQuality } = useDataQuality();
  const { data: incompleteRecords, isLoading: incompleteLoading } = useIncompleteRecords();

  if (!showDebugInfo) return null;

  // Use database metrics if available, otherwise calculate from client data
  const totalRecords = qualityMetrics?.total_records || siswaMagang.length;
  const recordsWithSiswa = qualityMetrics?.records_with_siswa || siswaMagang.filter(item => 
    item.siswa && 
    item.siswa.nama !== 'Data Siswa Tidak Ditemukan' && 
    item.siswa.nama !== 'Data Siswa Tidak Tersedia'
  ).length;
  const recordsWithKumiai = qualityMetrics?.records_with_kumiai || siswaMagang.filter(item => 
    item.kumiai && 
    item.kumiai.nama !== '-' && 
    item.kumiai.nama !== ''
  ).length;
  const recordsWithPerusahaan = qualityMetrics?.records_with_perusahaan || siswaMagang.filter(item => 
    item.perusahaan && 
    item.perusahaan.nama !== '-' && 
    item.perusahaan.nama !== ''
  ).length;
  const recordsWithProvinsi = qualityMetrics?.records_with_province || siswaMagang.filter(item => 
    item.provinsi && 
    item.provinsi.nama !== '-' && 
    item.provinsi.nama !== '' &&
    item.demografi_province_id
  ).length;

  // Use database-calculated score if available
  const dataQualityScore = qualityMetrics?.data_quality_score || 
    (totalRecords > 0 ? Math.round(((recordsWithSiswa + recordsWithProvinsi) / (totalRecords * 2)) * 100) : 0);

  const handleRefresh = async () => {
    await Promise.all([onRefresh(), refetchQuality()]);
  };

  return (
    <Card className="mb-6 border-blue-200 bg-blue-50">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            Debug Information - Data Quality Monitor
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading || qualityLoading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading || qualityLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Loading State */}
        {(isLoading || qualityLoading) && (
          <div className="flex items-center gap-2 p-2 bg-yellow-100 rounded-lg">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading data from Supabase...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex items-center gap-2 p-2 bg-red-100 rounded-lg">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span className="text-sm text-red-700">Error: {error.message}</span>
          </div>
        )}

        {/* Data Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-xs text-gray-500">Total Records</div>
            <div className="text-lg font-semibold">{totalRecords}</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-xs text-gray-500">With Siswa Data</div>
            <div className="text-lg font-semibold">{recordsWithSiswa}</div>
            <Badge variant={recordsWithSiswa === totalRecords ? "default" : "destructive"} className="text-xs">
              {totalRecords > 0 ? Math.round((recordsWithSiswa / totalRecords) * 100) : 0}%
            </Badge>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-xs text-gray-500">With Kumiai Data</div>
            <div className="text-lg font-semibold">{recordsWithKumiai}</div>
            <Badge variant={recordsWithKumiai === totalRecords ? "default" : "secondary"} className="text-xs">
              {totalRecords > 0 ? Math.round((recordsWithKumiai / totalRecords) * 100) : 0}%
            </Badge>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-xs text-gray-500">Data Quality Score</div>
            <div className="text-lg font-semibold flex items-center gap-2">
              {dataQualityScore}%
              {dataQualityScore >= 80 ? (
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600" />
              )}
            </div>
          </div>
        </div>

        {/* Relationship Analysis */}
        <div className="p-3 bg-white rounded-lg border">
          <div className="text-sm font-medium mb-2">Relationship Status</div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            <div>
              <span className="text-gray-500">Perusahaan:</span>
              <Badge variant={recordsWithPerusahaan > 0 ? "default" : "secondary"} className="ml-1">
                {recordsWithPerusahaan}/{totalRecords}
              </Badge>
            </div>
            <div>
              <span className="text-gray-500">Provinsi:</span>
              <Badge variant={recordsWithProvinsi > 0 ? "default" : "secondary"} className="ml-1">
                {recordsWithProvinsi}/{totalRecords}
              </Badge>
            </div>
          </div>
        </div>

        {/* Sample Data Structure (first record) */}
        {siswaMagang.length > 0 && (
          <details className="p-3 bg-white rounded-lg border">
            <summary className="text-sm font-medium cursor-pointer">
              Sample Data Structure (Click to expand)
            </summary>
            <pre className="mt-2 text-xs overflow-auto max-h-40 bg-gray-50 p-2 rounded">
              {JSON.stringify({
                id: siswaMagang[0].id,
                siswa_id: siswaMagang[0].siswa_id,
                siswa: siswaMagang[0].siswa ? {
                  id: siswaMagang[0].siswa.id,
                  nama: siswaMagang[0].siswa.nama,
                  nik: siswaMagang[0].siswa.nik
                } : null,
                kumiai: siswaMagang[0].kumiai,
                perusahaan: siswaMagang[0].perusahaan,
                provinsi: siswaMagang[0].provinsi,
                // Show only key relationships for brevity
              }, null, 2)}
            </pre>
          </details>
        )}

        {/* Recommendations */}
        {dataQualityScore < 80 && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="text-sm font-medium text-amber-800 mb-1">
              Recommendations to improve data quality:
            </div>
            <ul className="text-xs text-amber-700 space-y-1">
              {recordsWithSiswa < totalRecords && (
                <li>• Some siswa magang records are missing siswa data relationships</li>
              )}
              {recordsWithKumiai < totalRecords / 2 && (
                <li>• Many records are missing kumiai assignments</li>
              )}
              {recordsWithPerusahaan < totalRecords / 2 && (
                <li>• Many records are missing perusahaan assignments</li>
              )}
              {recordsWithProvinsi < totalRecords / 2 && (
                <li>• Many records are missing location data (provinsi)</li>
              )}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}