import React from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SiswaMagangDetailEnhanced } from "@/components/SiswaMagang/SiswaMagangDetailEnhanced";
import { useSiswaMagangWithDetails } from "@/hooks/useSiswaMagangWithDetails";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface SiswaRegulerDetailViewProps {
  siswaMagangId: string;
  onBack: () => void;
  onEdit: () => void;
  isInline?: boolean;
}

export function SiswaRegulerDetailView({ siswaMagangId, onBack, onEdit, isInline = true }: SiswaRegulerDetailViewProps) {
  const { siswaMagang, isLoading, error } = useSiswaMagangWithDetails(siswaMagangId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Memuat detail siswa magang...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">Error: {error.message}</p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
      </div>
    );
  }

  if (!siswaMagang) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">Data siswa magang tidak ditemukan</p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Back Button */}
      <div className="flex items-center gap-3 mb-6">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali
        </Button>
        <h2 className="text-2xl font-bold">Detail Siswa Magang</h2>
      </div>

      {/* Enhanced Detail View with all information */}
      <SiswaMagangDetailEnhanced 
        siswaMagang={siswaMagang}
        onClose={onBack}
        isInline={isInline}
      />
    </div>
  );
}