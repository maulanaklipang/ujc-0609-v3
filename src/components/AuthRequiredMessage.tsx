
import { AlertCircle, RefreshCw, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useNavigate } from "react-router-dom";

interface AuthRequiredMessageProps {
  onRetry?: () => void;
  message?: string;
}

export function AuthRequiredMessage({ 
  onRetry, 
  message = "Silakan login untuk melihat data." 
}: AuthRequiredMessageProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <Alert className="max-w-md">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="text-center">
          {message}
        </AlertDescription>
      </Alert>
      
      <div className="flex gap-3">
        <Button 
          variant="default" 
          onClick={() => navigate('/auth')}
          className="flex items-center gap-2"
        >
          <LogIn className="h-4 w-4" />
          Login
        </Button>
        
        {onRetry && (
          <Button 
            variant="outline" 
            onClick={onRetry}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        )}
      </div>
    </div>
  );
}
