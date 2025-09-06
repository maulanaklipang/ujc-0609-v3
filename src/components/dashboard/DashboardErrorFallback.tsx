import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface DashboardErrorFallbackProps {
  error: Error;
  onRetry: () => void;
  title?: string;
}

export function DashboardErrorFallback({ 
  error, 
  onRetry, 
  title = "Failed to load data" 
}: DashboardErrorFallbackProps) {
  return (
    <Card className="border-destructive/50 bg-destructive/5">
      <CardContent className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          <div>
            <p className="font-medium text-destructive">{title}</p>
            <p className="text-sm text-muted-foreground">
              {error.message || "Something went wrong"}
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onRetry}
          className="shrink-0"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </CardContent>
    </Card>
  );
}

export function MinimalErrorFallback({ 
  onRetry 
}: { 
  onRetry: () => void 
}) {
  return (
    <div className="flex items-center justify-center p-8 text-muted-foreground">
      <div className="text-center">
        <AlertTriangle className="h-8 w-8 mx-auto mb-2" />
        <p className="text-sm mb-3">Failed to load</p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    </div>
  );
}