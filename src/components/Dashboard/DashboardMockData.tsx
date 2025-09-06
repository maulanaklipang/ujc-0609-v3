import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MockDataGenerator } from "@/components/MockDataGenerator/MockDataGenerator";
import { Database } from "lucide-react";

export function DashboardMockData() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Database className="h-6 w-6" />
        <div>
          <h2 className="text-2xl font-bold">Development Tools</h2>
          <p className="text-muted-foreground">Generate mock data for testing and development</p>
        </div>
      </div>
      
      <MockDataGenerator />
    </div>
  );
}