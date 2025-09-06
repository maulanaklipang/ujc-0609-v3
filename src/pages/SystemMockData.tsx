import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Database, AlertTriangle } from "lucide-react";
import { MockDataGenerator } from "@/components/MockDataGenerator/MockDataGenerator";
import { useAuth } from "@/hooks/useAuth";
import { hasRole } from "@/utils/auth";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SystemMockData() {
  const { user } = useAuth();

  // Check if user is admin
  if (!user || !hasRole(user, 'admin')) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-red-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mock Data Generator</h1>
            <p className="text-muted-foreground">Generate test data untuk development</p>
          </div>
        </div>

        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>Access Denied:</strong> Hanya administrator yang dapat mengakses Mock Data Generator. 
            Fitur ini digunakan untuk generate data test dan memerlukan privilege admin.
          </AlertDescription>
        </Alert>

        <Card>
          <CardContent className="pt-6 text-center">
            <Shield className="h-12 w-12 text-red-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Administrator Access Required</h3>
            <p className="text-muted-foreground">
              Silakan hubungi administrator untuk mendapatkan akses ke fitur Mock Data Generator.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Database className="h-6 w-6 text-blue-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mock Data Generator</h1>
          <p className="text-muted-foreground">Generate test data untuk development dan testing</p>
        </div>
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          <strong>Peringatan:</strong> Mock Data Generator ini digunakan untuk development dan testing. 
          Data yang di-generate bersifat dummy dan tidak boleh digunakan di production environment. 
          Pastikan untuk backup data existing sebelum menggunakan opsi "Clear existing data".
        </AlertDescription>
      </Alert>

      <MockDataGenerator />
    </div>
  );
}