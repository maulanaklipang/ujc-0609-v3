import React from 'react';
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SiswaMagangDetailEnhanced } from "@/components/SiswaMagang/SiswaMagangDetailEnhanced";
import type { SiswaMagang } from "@/types/siswaMagang";

interface SiswaRegulerInlineDetailProps {
  siswaMagang: SiswaMagang;
  onBack: () => void;
  onEdit: () => void;
}

export function SiswaRegulerInlineDetail({ siswaMagang, onBack, onEdit }: SiswaRegulerInlineDetailProps) {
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
        isInline={true}
      />
    </div>
  );
}