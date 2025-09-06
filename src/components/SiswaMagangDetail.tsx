
import React from 'react';
import { SiswaMagangDetailEnhanced } from "@/components/SiswaMagang/SiswaMagangDetailEnhanced";
import { SiswaMagang } from "@/types/siswaMagang";

interface SiswaMagangDetailProps {
  siswaMagang: SiswaMagang;
  onClose: () => void;
}

export function SiswaMagangDetail({ siswaMagang, onClose }: SiswaMagangDetailProps) {
  return (
    <SiswaMagangDetailEnhanced 
      siswaMagang={siswaMagang}
      onClose={onClose}
    />
  );
}
