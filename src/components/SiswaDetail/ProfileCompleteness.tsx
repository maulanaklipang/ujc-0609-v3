
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle } from "lucide-react";
import { Siswa } from "@/hooks/siswa/types";
import { useSiswaProfileCompleteness } from "@/hooks/useSiswaProfileCompleteness";

interface ProfileCompletenessProps {
  siswa: Siswa;
}

export function ProfileCompleteness({ siswa }: ProfileCompletenessProps) {
  // Get real-time data from hooks
  const { 
    pendidikan, 
    pengalamanKerja, 
    kontakKeluarga, 
    keluargaIndonesia, 
    keluargaJepang 
  } = useSiswaProfileCompleteness(siswa.id);

  // Check completion status for each section
  const isDataPribadiComplete = siswa.nama && siswa.nik && siswa.jenis_kelamin && siswa.tempat_lahir && siswa.tanggal_lahir;
  const isDataPendidikanComplete = pendidikan && pendidikan.length > 0;
  const isDataPengalamanKerjaComplete = pengalamanKerja && pengalamanKerja.length > 0;
  const isDataKeluargaContactComplete = kontakKeluarga && kontakKeluarga.length > 0;
  const isDataKeluargaIndonesiaComplete = keluargaIndonesia && keluargaIndonesia.length > 0;
  const isDataKeluargaJepangComplete = keluargaJepang && keluargaJepang.length > 0;

  const profileSections = [
    { 
      name: 'Data Pribadi', 
      completed: isDataPribadiComplete,
      description: 'Nama, NIK, jenis kelamin, tempat & tanggal lahir'
    },
    { 
      name: 'Data Pendidikan', 
      completed: isDataPendidikanComplete,
      description: 'Riwayat pendidikan formal'
    },
    { 
      name: 'Data Pengalaman Kerja', 
      completed: isDataPengalamanKerjaComplete,
      description: 'Riwayat pekerjaan sebelumnya'
    },
    { 
      name: 'Data Keluarga Yang Bisa Dihubungi', 
      completed: isDataKeluargaContactComplete,
      description: 'Kontak keluarga darurat'
    },
    { 
      name: 'Data Keluarga di Indonesia', 
      completed: isDataKeluargaIndonesiaComplete,
      description: 'Informasi keluarga kandung'
    },
    { 
      name: 'Data Keluarga/Saudara/Teman di Jepang', 
      completed: isDataKeluargaJepangComplete,
      description: 'Kontak di Jepang (jika ada)'
    },
  ];

  // Calculate completion percentage
  const completedSections = profileSections.filter(section => section.completed).length;
  const completionPercentage = Math.round((completedSections / profileSections.length) * 100);

  // Determine overall status
  const getStatusBadge = () => {
    if (siswa.status === 'Diterima') {
      return <Badge variant="default" className="bg-green-100 text-green-800 border-green-300">VERIFIED</Badge>;
    }
    if (completionPercentage === 100) {
      return <Badge variant="default" className="bg-blue-100 text-blue-800 border-blue-300">COMPLETE</Badge>;
    }
    if (completionPercentage >= 50) {
      return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">IN PROGRESS</Badge>;
    }
    return <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">INCOMPLETE</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-orange-500"></div>
          <span>Kelengkapan Profil</span>
          {getStatusBadge()}
        </CardTitle>
        <div className="text-sm text-gray-600">
          {completedSections} dari {profileSections.length} bagian selesai ({completionPercentage}%)
        </div>
        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-orange-500 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {profileSections.map((section, index) => (
          <div key={index} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
            <div className="w-5 h-5 rounded-full border-2 border-gray-300 flex items-center justify-center mt-0.5 flex-shrink-0">
              {section.completed ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className={`text-sm font-medium ${section.completed ? 'text-green-700' : 'text-gray-700'}`}>
                {section.name}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {section.description}
              </div>
            </div>
            <div className="flex-shrink-0">
              {section.completed ? (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 text-xs">
                  ✓
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs">
                  ✗
                </Badge>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
