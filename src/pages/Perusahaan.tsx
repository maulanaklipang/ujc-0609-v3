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
import { Plus, Eye, Edit, Trash2, Briefcase } from "lucide-react";
import { usePerusahaan } from "@/hooks/usePerusahaan";
import { PerusahaanInlineForm } from "@/components/PerusahaanInlineForm";
import { PerusahaanDetail } from "@/components/PerusahaanDetail";
import { PerusahaanCardRenderer } from "@/components/PerusahaanCardRenderer";
import { useInlineEdit } from "@/hooks/useInlineEdit";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { GridControls } from "@/components/GridControls";
import { GridView } from "@/components/GridView";
import { useGridView } from "@/hooks/useGridView";
import { ErrorBoundary, DataErrorFallback } from "@/components/ErrorBoundary";
import { useAuth } from "@/hooks/useAuth";

// Define a consistent type for perusahaan with status
type PerusahaanItem = {
  id: string;
  nama: string;
  kode: string;
  alamat: string | null;
  telepon: string | null;
  email: string | null;
  bidang_usaha: string | null;
  kapasitas: number | null;
  status: "Aktif" | "Nonaktif";
  tanggal_kerjasama: string | null;
  created_at: string | null;
  updated_at: string | null;
  kumiai_id: string | null;
  kumiai: {
    id: string;
    nama: string;
    kode: string;
  } | null;
};

function PerusahaanContent() {
  const { perusahaan, isLoading, deletePerusahaan, isDeleting, error } = usePerusahaan();
  const { user } = useAuth();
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
  } = useInlineEdit<PerusahaanItem>();
  const { viewMode, setViewMode, sortField, sortDirection, handleSortChange, sortData } = useGridView();

  console.log('Perusahaan render:', { 
    perusahaanCount: perusahaan?.length || 0, 
    isLoading, 
    error: error?.message || null,
    isCreating,
    isEditing,
    isViewing
  });

  // Show error state if there's an error
  if (error && !isLoading) {
    return <DataErrorFallback error={error} retry={() => window.location.reload()} />;
  }

  const getStatusBadge = (status: string) => {
    return status === "Aktif" 
      ? "bg-green-100 text-green-800" 
      : "bg-red-100 text-red-800";
  };

  const sortOptions = [
    { value: 'nama', label: 'Nama' },
    { value: 'kode', label: 'Kode' },
    { value: 'kumiai.nama', label: 'Kumiai' },
    { value: 'bidang_usaha', label: 'Bidang Usaha' },
    { value: 'kapasitas', label: 'Kapasitas' },
    { value: 'status', label: 'Status' }
  ];

  // Transform perusahaan data to include default status and ensure kumiai is not null
  const perusahaanWithStatus = perusahaan?.map((item): PerusahaanItem => ({
    ...item,
    status: "Aktif" as const,
    kumiai: item.kumiai || null,
  })) || [];

  const sortedPerusahaan = sortData(perusahaanWithStatus);

  const handleDelete = (id: string) => {
    deletePerusahaan(id);
  };

  const handleSuccess = () => {
    cancelEdit();
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading perusahaan data...</p>
        </div>
      </div>
    );
  }

  const totalPerusahaan = perusahaanWithStatus?.length || 0;
  const perusahaanAktif = perusahaanWithStatus?.filter(p => p.status === 'Aktif').length || 0;
  const totalKapasitas = perusahaanWithStatus?.reduce((sum, p) => sum + (p.kapasitas || 0), 0) || 0;
  const bidangUsaha = new Set(perusahaanWithStatus?.map(p => p.bidang_usaha).filter(Boolean)).size;

  // Show form when creating or editing
  if (isCreating || isEditing) {
    return (
      <div className="space-y-6">
        <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
          <PerusahaanInlineForm
            perusahaan={editingItem || undefined}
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
          <PerusahaanDetail
            perusahaan={viewingItem}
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
          <h1 className="text-2xl font-bold text-gray-900">Data Perusahaan</h1>
          <p className="text-muted-foreground">Kelola data perusahaan mitra</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700" onClick={startCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Perusahaan
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Briefcase className="w-8 h-8 text-blue-600" />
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
              <Briefcase className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{perusahaanAktif}</p>
                <p className="text-sm text-muted-foreground">Perusahaan Aktif</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Briefcase className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{totalKapasitas}</p>
                <p className="text-sm text-muted-foreground">Total Kapasitas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <Briefcase className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{bidangUsaha}</p>
                <p className="text-sm text-muted-foreground">Bidang Usaha</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Perusahaan</CardTitle>
          <GridControls
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            sortField={sortField}
            sortDirection={sortDirection}
            onSortChange={handleSortChange}
            sortOptions={sortOptions}
            totalItems={sortedPerusahaan?.length || 0}
          />
        </CardHeader>
        <CardContent>
          <ErrorBoundary fallback={({ error, retry }) => <DataErrorFallback error={error} retry={retry} />}>
            {viewMode === 'table' ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Kode</TableHead>
                    <TableHead>Nama Perusahaan</TableHead>
                    <TableHead>Kumiai</TableHead>
                    <TableHead>Bidang Usaha</TableHead>
                    <TableHead>Kapasitas</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedPerusahaan?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.kode}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.nama}</div>
                          <div className="text-sm text-muted-foreground">{item.alamat}</div>
                        </div>
                      </TableCell>
                      <TableCell>{item.kumiai?.nama || '-'}</TableCell>
                      <TableCell>{item.bidang_usaha || '-'}</TableCell>
                      <TableCell>{item.kapasitas}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(item.status)}>
                          {item.status}
                        </Badge>
                      </TableCell>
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
                                <AlertDialogTitle>Hapus Perusahaan</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Apakah Anda yakin ingin menghapus perusahaan "{item.nama}"? Tindakan ini tidak dapat dibatalkan.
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
                items={sortedPerusahaan}
                renderCard={(item) => (
                  <PerusahaanCardRenderer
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

export default function Perusahaan() {
  return (
    <ErrorBoundary>
      <PerusahaanContent />
    </ErrorBoundary>
  );
}
