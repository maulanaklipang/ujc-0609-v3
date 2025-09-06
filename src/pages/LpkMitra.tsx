
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useLpkMitra } from '@/hooks/useLpkMitra';
import { LpkMitraForm } from '@/components/LpkMitraForm';
import { LpkMitra as LpkMitraType } from '@/types/lpkMitra';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function LpkMitra() {
  const { lpkMitras, isLoading, create, update, delete: deleteLpkMitra, isCreating, isUpdating, isDeleting, syncData, isSyncing } = useLpkMitra();
  const [selectedLpkMitra, setSelectedLpkMitra] = useState<LpkMitraType | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLpkMitras = lpkMitras.filter(lpk => 
    lpk.nama_lpk.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lpk.kode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lpk.pic_nama?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = (data: any) => {
    if (selectedLpkMitra) {
      update({ id: selectedLpkMitra.id, data });
    } else {
      create(data);
    }
    setShowForm(false);
    setSelectedLpkMitra(null);
  };

  const handleDelete = (id: string) => {
    deleteLpkMitra(id);
  };

  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedLpkMitra ? 'Edit LPK Mitra' : 'Tambah LPK Mitra'}
            </h1>
            <p className="text-gray-600">
              {selectedLpkMitra ? 'Edit data LPK Mitra' : 'Tambah data LPK Mitra baru'}
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setShowForm(false);
              setSelectedLpkMitra(null);
            }}
          >
            Kembali ke Daftar
          </Button>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <LpkMitraForm
              lpkMitra={selectedLpkMitra || undefined}
              onSave={handleSave}
              onCancel={() => {
                setShowForm(false);
                setSelectedLpkMitra(null);
              }}
              isLoading={isCreating || isUpdating}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">LPK Mitra</h1>
          <p className="text-gray-600">Kelola data LPK Mitra</p>
        </div>
        <Button 
          onClick={() => {
            setSelectedLpkMitra(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Tambah LPK Mitra
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Daftar LPK Mitra</CardTitle>
              <CardDescription>
                Daftar semua LPK Mitra yang terdaftar dalam sistem
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={syncData}
              disabled={isSyncing}
              className="flex items-center gap-2"
            >
              <Search className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing ? 'Syncing...' : 'Refresh'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Cari LPK Mitra..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <div className="text-sm text-gray-600">
                Total: {lpkMitras.length} LPK Mitra
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama LPK</TableHead>
                    <TableHead>PIC</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Dibuat</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLpkMitras.map((lpk) => (
                    <TableRow key={lpk.id}>
                      <TableCell className="font-medium">{lpk.kode}</TableCell>
                      <TableCell>{lpk.nama_lpk}</TableCell>
                      <TableCell>{lpk.pic_nama || '-'}</TableCell>
                      <TableCell>{lpk.email || '-'}</TableCell>
                      <TableCell>{lpk.phone || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={lpk.status === 'Aktif' ? "default" : "secondary"}>
                          {lpk.status || 'Aktif'}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(lpk.created_at)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedLpkMitra(lpk);
                              setShowForm(true);
                            }}
                            disabled={isUpdating}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={isDeleting}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus LPK Mitra</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus LPK Mitra "{lpk.nama_lpk}"? 
                                  Tindakan ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(lpk.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Hapus
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
