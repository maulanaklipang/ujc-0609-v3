
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';
import { PengaturanContent } from '@/components/Pengaturan/PengaturanContent';
import { AuthGuard } from '@/components/AuthGuard';

export default function Pengaturan() {
  return (
    <AuthGuard>
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex items-center gap-3">
          <Settings className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold">Pengaturan</h1>
            <p className="text-gray-600">Pengaturan Internal Payment dan Pengeluaran</p>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Manajemen Pengaturan</CardTitle>
          </CardHeader>
          <CardContent>
            <PengaturanContent />
          </CardContent>
        </Card>
      </div>
    </AuthGuard>
  );
}
