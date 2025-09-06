import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Eye, Edit, Trash2, Building2 } from "lucide-react";
import { useKumiai, type Kumiai } from "@/hooks/useKumiai";
import { KumiaiInlineForm } from "@/components/KumiaiInlineForm";
import { KumiaiInlineDetail } from "@/components/KumiaiInlineDetail";
import { KumiaiCardRenderer } from "@/components/KumiaiCardRenderer";
import { useInlineEdit } from "@/hooks/useInlineEdit";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { GridControls } from "@/components/GridControls";
import { GridView } from "@/components/GridView";
import { useGridView } from "@/hooks/useGridView";
import { ErrorBoundary, DataErrorFallback } from "@/components/ErrorBoundary";
import { AuthRequiredMessage } from "@/components/AuthRequiredMessage";
import { EmptyDataMessage } from "@/components/EmptyDataMessage";
import { useAuth } from "@/hooks/useAuth";

type KumiaiWithPerusahaan = Kumiai;

function KumiaiContent() {
  const { kumiai, isLoading, deleteKumiai, isDeleting, error, refetch } = useKumiai();
  const { session } = useAuth();
  const {
    editingItem,
    isCreating,
    viewingItem,
    startEdit,
    startCreate,
    startView,
    cancelEdit,
    isEditing,
    isViewing,
  } = useInlineEdit<KumiaiWithPerusahaan>();
  const { viewMode, setViewMode, sortField, sortDirection, handleSortChange, sortData } = useGridView();

  console.log('Kumiai render:', { 
    kumiaiCount: kumiai?.length || 0, 
    isLoading, 
    error: error?.message || null,
    isCreating,
    isEditing,
    isViewing,
    hasSession: !!session
  });

  // Show authentication required message if no session
  if (!session && !isLoading) {
    return <AuthRequiredMessage onRetry={() => refetch()} />;
  }

  // Show error state if there's an authentication error
  if (error && error.message?.includes('Authentication required')) {
    return <AuthRequiredMessage onRetry={() => refetch()} message={error.message} />;
  }

  // Show general error state if there's another error
  if (error && !isLoading) {
    return <DataErrorFallback error={error} retry={() => refetch()} />;
  }

  const sortOptions = [
    { value: 'nama', label: 'Nama' },
    { value: 'kode', label: 'Kode' },
    { value: 'jumlah_perusahaan', label: 'Jumlah Perusahaan' },
    { value: 'tanggal_kerjasama', label: 'Tanggal Kerjasama' }
  ];

  const sortedKumiai = sortData(kumiai || []);

  const handleDelete = (id: string) => {
    deleteKumiai(id);
  };

  const handleSuccess = () => {
    cancelEdit();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading kumiai data...</p>
        </div>
      </div>
    );
  }

  const totalKumiai = kumiai?.length || 0;
  const totalPerusahaan = kumiai?.reduce((sum, k) => sum + (k.jumlah_perusahaan || 0), 0) || 0;
  const avgPerusahaan = totalKumiai > 0 ? Math.round(totalPerusahaan / totalKumiai) : 0;

  // Show form when creating or editing
  if (isCreating || isEditing) {
    return (
      <div className="space-y-6">
        <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
          <KumiaiInlineForm
            kumiai={editingItem || undefined}
            onCancel={cancelEdit}
            onSuccess={handleSuccess}
          />
        </ErrorBoundary>
      </div>
    );
  }

  // Show detail view
  if (isViewing && viewingItem) {
    return (
      <div className="space-y-6">
        <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
          <KumiaiInlineDetail
            kumiai={viewingItem as KumiaiWithPerusahaan}
            onEdit={() => startEdit(viewingItem)}
            onBack={cancelEdit}
          />
        </ErrorBoundary>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Data Kumiai</h1>
          <p className="text-muted-foreground">Kelola data kumiai dan perusahaan mitra</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={startCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Kumiai
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Building2 className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{totalKumiai}</p>
                <p className="text-sm text-muted-foreground">Total Kumiai</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Building2 className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{totalPerusahaan}</p>
                <p className="text-sm text-muted-foreground">Total Perusahaan</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Building2 className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{avgPerusahaan}</p>
                <p className="text-sm text-muted-foreground">Rata-rata Perusahaan</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Kumiai</CardTitle>
          <GridControls
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortField={sortField}
            sortDirection={sortDirection}
            onSortChange={handleSortChange}
            sortOptions={sortOptions}
            totalItems={sortedKumiai?.length || 0}
          />
        </CardHeader>
        <CardContent>
          <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
            {sortedKumiai?.length === 0 ? (
              <EmptyDataMessage
                title="Belum ada data kumiai"
                message="Mulai dengan menambahkan kumiai pertama untuk mengelola data perusahaan mitra."
                onAction={startCreate}
                actionLabel="Tambah Kumiai"
              />
            ) : viewMode === 'table' ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama Kumiai</TableHead>
                    <TableHead>Perusahaan</TableHead>
                    <TableHead>PIC</TableHead>
                    <TableHead>Tanggal Kerjasama</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedKumiai?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.kode}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.nama}</div>
                          <div className="text-sm text-muted-foreground">{item.alamat}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{item.jumlah_perusahaan || 0}</span>
                          <span className="text-sm text-muted-foreground">perusahaan</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.pic_nama || '-'}</div>
                          <div className="text-sm text-muted-foreground">{item.pic_telepon || '-'}</div>
                        </div>
                      </TableCell>
                      <TableCell>{item.tanggal_kerjasama || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => startView(item)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => startEdit(item)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Hapus Kumiai</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus kumiai "{item.nama}"? Tindakan ini tidak dapat dibatalkan.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Batal</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(item.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                  disabled={isDeleting}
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
            ) : (
              <GridView
                viewMode={viewMode}
                items={sortedKumiai}
                renderCard={(item) => (
                  <KumiaiCardRenderer
                    key={item.id}
                    item={item}
                    onEdit={startEdit}
                    onView={startView}
                    onDelete={handleDelete}
                  />
                )}
              />
            )}
          </ErrorBoundary>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Kumiai() {
  return (
    <ErrorBoundary>
      <KumiaiContent />
    </ErrorBoundary>
  );
}
