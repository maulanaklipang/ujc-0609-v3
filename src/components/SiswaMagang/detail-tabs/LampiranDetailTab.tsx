import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Trash2, Upload, Eye } from "lucide-react";
import { useSiswaAttachments } from "@/hooks/useSiswaAttachments";

interface LampiranDetailTabProps {
  siswaId: string;
  onAddLampiran: () => void;
}

export function LampiranDetailTab({ siswaId, onAddLampiran }: LampiranDetailTabProps) {
  const { attachments, isLoading, deleteAttachment } = useSiswaAttachments(siswaId);

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) {
      deleteAttachment(id);
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '-';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileTypeIcon = (type: string | null) => {
    if (!type) return <FileText className="w-4 h-4" />;
    
    if (type.includes('pdf')) return <FileText className="w-4 h-4 text-red-500" />;
    if (type.includes('image')) return <Eye className="w-4 h-4 text-blue-500" />;
    if (type.includes('doc')) return <FileText className="w-4 h-4 text-blue-600" />;
    
    return <FileText className="w-4 h-4" />;
  };

  const getKategoriVariant = (kategori: string | undefined) => {
    switch (kategori?.toLowerCase()) {
      case 'ktp': return 'default';
      case 'ijazah': return 'secondary';
      case 'sertifikat': return 'outline';
      case 'foto': return 'destructive';
      case 'dokumen': return 'secondary';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Dokumen & Lampiran</CardTitle>
          <Button onClick={onAddLampiran} size="sm">
            <Upload className="w-4 h-4 mr-2" />
            Upload Dokumen
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Memuat dokumen...
            </div>
          ) : attachments && attachments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dokumen</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Ukuran</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Tanggal Upload</TableHead>
                  <TableHead className="w-32">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attachments.map((attachment) => (
                  <TableRow key={attachment.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getFileTypeIcon(attachment.file_type)}
                        <span className="font-medium">{attachment.file_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {attachment.kategori ? (
                        <Badge variant={getKategoriVariant(attachment.kategori)}>
                          {attachment.kategori}
                        </Badge>
                      ) : '-'}
                    </TableCell>
                    <TableCell>{formatFileSize(attachment.file_size)}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {attachment.keterangan || '-'}
                    </TableCell>
                    <TableCell>
                      {attachment.created_at 
                        ? new Date(attachment.created_at).toLocaleDateString('id-ID')
                        : '-'
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          asChild
                          title="Download"
                        >
                          <a 
                            href={attachment.file_url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <Download className="w-3 h-3" />
                          </a>
                        </Button>
                        {attachment.file_type?.includes('image') && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            asChild
                            title="Preview"
                          >
                            <a 
                              href={attachment.file_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <Eye className="w-3 h-3" />
                            </a>
                          </Button>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleDelete(attachment.id)}
                          title="Hapus"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">Belum ada dokumen</h3>
              <p className="text-sm mb-4">Upload dokumen seperti KTP, Ijazah, Sertifikat, dan lainnya</p>
              <Button onClick={onAddLampiran} variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Upload Dokumen Pertama
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}