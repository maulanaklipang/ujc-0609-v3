
import React from 'react';
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { SiswaRegulerContentOptimized } from "@/components/SiswaReguler/SiswaRegulerContentOptimized";

export default function SiswaReguler() {
  return (
    <ErrorBoundary>
      <SiswaRegulerContentOptimized />
    </ErrorBoundary>
  );
}
