
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  FileText, 
  Download, 
  Edit2, 
  Trash2, 
  Eye, 
  X, 
  Save,
  ExternalLink,
  Calendar,
  HardDrive
} from 'lucide-react';
import { ATTACHMENT_CATEGORIES, type SiswaAttachment } from '@/types/attachment';
import { useSiswaAttachments } from '@/hooks/useSiswaAttachments';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface AttachmentListProps {
  siswaId: string;
}

interface EditingAttachment {
  id: string;
  kategori: string;
  keterangan: string;
}

export function AttachmentList({ siswaId }: AttachmentListProps) {
  const { attachments, isLoading, updateAttachment, deleteAttachment, isUpdating, isDeleting } = useSiswaAttachments(siswaId);
  const [editingAttachment, setEditingAttachment] = useState<EditingAttachment | null>(null);

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="w-5 h-5" />;
    
    if (fileType.startsWith('image/')) {
      return <FileText className="w-5 h-5 text-green-600" />;
    }
    if (fileType.includes('pdf')) {
      return <FileText className="w-5 h-5 text-red-600" />;
    }
    if (fileType.includes('word') || fileType.includes('document')) {
      return <FileText className="w-5 h-5 text-blue-600" />;
    }
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) {
      return <FileText className="w-5 h-5 text-green-600" />;
    }
    
    return <FileText className="w-5 h-5" />;
  };

  const getCategoryColor = (kategori: string) => {
    const colors: Record<string, string> = {
      'Dokumen': 'bg-blue-100 text-blue-800',
      'Sertifikat': 'bg-green-100 text-green-800',
      'KTP': 'bg-yellow-100 text-yellow-800',
      'Kartu Keluarga': 'bg-purple-100 text-purple-800',
      'Ijazah': 'bg-indigo-100 text-indigo-800',
      'Transkrip': 'bg-pink-100 text-pink-800',
      'Paspor': 'bg-red-100 text-red-800',
      'Foto': 'bg-orange-100 text-orange-800',
      'Lainnya': 'bg-gray-100 text-gray-800',
    };
    return colors[kategori] || colors['Lainnya'];
  };

  const handleEdit = (attachment: SiswaAttachment) => {
    setEditingAttachment({
      id: attachment.id,
      kategori: attachment.kategori,
      keterangan: attachment.keterangan || '',
    });
  };

  const handleSaveEdit = () => {
    if (!editingAttachment) return;
    
    updateAttachment({
      id: editingAttachment.id,
      kategori: editingAttachment.kategori,
      keterangan: editingAttachment.keterangan,
    });
    
    setEditingAttachment(null);
  };

  const handleCancelEdit = () => {
    setEditingAttachment(null);
  };

  const handleDelete = (id: string, fileName: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus file "${fileName}"?`)) {
      deleteAttachment(id);
    }
  };

  const handleDownload = (fileUrl: string, fileName: string) => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Memuat lampiran...</p>
        </CardContent>
      </Card>
    );
  }

  if (!attachments.length) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Belum ada file yang diunggah</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="w-5 h-5" />
          ATTACHMENT 添付ファイル
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-50">
                <th className="border border-gray-300 px-4 py-2 text-left font-medium">
                  NAMA ファイルネーム
                </th>
                <th className="border border-gray-300 px-4 py-2 text-center font-medium">
                  URUTAN
                </th>
                <th className="border border-gray-300 px-4 py-2 text-center font-medium">
                  OPSI
                </th>
              </tr>
            </thead>
            <tbody>
              {attachments.map((attachment, index) => (
                <tr key={attachment.id} className="hover:bg-gray-50">
                  {editingAttachment?.id === attachment.id ? (
                    // Edit Mode
                    <>
                      <td className="border border-gray-300 px-4 py-2">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {getFileIcon(attachment.file_type)}
                            <span className="font-medium text-sm">{attachment.file_name}</span>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <Select
                              value={editingAttachment.kategori}
                              onValueChange={(value) => setEditingAttachment({ ...editingAttachment, kategori: value })}
                            >
                              <SelectTrigger className="h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {ATTACHMENT_CATEGORIES.map((kategori) => (
                                  <SelectItem key={kategori} value={kategori}>
                                    {kategori}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Input
                              value={editingAttachment.keterangan}
                              onChange={(e) => setEditingAttachment({ ...editingAttachment, keterangan: e.target.value })}
                              placeholder="Keterangan"
                              className="h-8"
                            />
                          </div>
                        </div>
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-center">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <div className="flex justify-center gap-1">
                          <Button 
                            size="sm" 
                            onClick={handleSaveEdit}
                            disabled={isUpdating}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={handleCancelEdit}
                            disabled={isUpdating}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </>
                  ) : (
                    // View Mode
                    <>
                      <td className="border border-gray-300 px-4 py-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getFileIcon(attachment.file_type)}
                            <span className="font-medium text-sm">{attachment.file_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getCategoryColor(attachment.kategori)}>
                              {attachment.kategori}
                            </Badge>
                            {attachment.keterangan && (
                              <span className="text-xs text-muted-foreground">
                                {attachment.keterangan}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {formatFileSize(attachment.file_size)} • {format(new Date(attachment.created_at), 'PP', { locale: id })}
                          </div>
                        </div>
                      </td>
                      <td className="border border-gray-300 px-4 py-2 text-center">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        <div className="flex justify-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.open(attachment.file_url, '_blank')}
                            title="Lihat file"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEdit(attachment)}
                            title="Edit"
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDelete(attachment.id, attachment.file_name)}
                            disabled={isDeleting}
                            title="Hapus"
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
