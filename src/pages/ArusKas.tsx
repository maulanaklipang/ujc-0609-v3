
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { ArusKasContent } from '@/components/ArusKas/ArusKasContent';

export default function ArusKas() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-3">
        <TrendingUp className="h-8 w-8 text-purple-600" />
        <div>
          <h1 className="text-2xl font-bold">Arus Kas</h1>
          <p className="text-gray-600">Kelola data pemasukan dan pengeluaran</p>
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Data Arus Kas</CardTitle>
        </CardHeader>
        <CardContent>
          <ArusKasContent />
        </CardContent>
      </Card>
    </div>
  );
}
