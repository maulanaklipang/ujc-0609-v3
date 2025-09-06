
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Users, BookOpen } from "lucide-react";
import type { SiswaMagang } from "@/types/siswaMagang";

interface SiswaMagangStatsProps {
  siswaMagang: SiswaMagang[];
}

export function SiswaMagangStats({ siswaMagang }: SiswaMagangStatsProps) {
  const totalSiswaMagang = siswaMagang.length;
  const aktiveSiswaMagang = siswaMagang.filter(item => item.status_magang === 'Aktif').length;
  const uniquePrograms = new Set(siswaMagang.map(item => item.program_id).filter(Boolean)).size;

  const stats = [
    {
      title: "Total Siswa Magang",
      value: totalSiswaMagang,
      icon: GraduationCap,
      bgGradient: "bg-gradient-to-br from-blue-500 to-blue-600",
      subtitle: `${aktiveSiswaMagang} siswa aktif`
    },
    {
      title: "Siswa Aktif",
      value: aktiveSiswaMagang,
      icon: Users,
      bgGradient: "bg-gradient-to-br from-green-500 to-green-600",
      subtitle: `${totalSiswaMagang > 0 ? Math.round((aktiveSiswaMagang / totalSiswaMagang) * 100) : 0}% dari total siswa`
    },
    {
      title: "Program Aktif",
      value: uniquePrograms,
      icon: BookOpen,
      bgGradient: "bg-gradient-to-br from-purple-500 to-purple-600",
      subtitle: "Program pembelajaran"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat, index) => (
        <Card key={index} className={`relative overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-modern-lg ${stat.bgGradient} text-white border-0`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-semibold text-white">{stat.title}</CardTitle>
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
              <stat.icon className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
            <p className="text-xs text-white/90">
              {stat.subtitle}
            </p>
          </CardContent>
          
          {/* Background decoration */}
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-white/5 rounded-full blur-xl"></div>
        </Card>
      ))}
    </div>
  );
}
