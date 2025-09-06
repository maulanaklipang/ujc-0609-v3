
import { FileX, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyDataMessageProps {
  title: string;
  message: string;
  onAction?: () => void;
  actionLabel?: string;
}

export function EmptyDataMessage({ 
  title, 
  message, 
  onAction, 
  actionLabel = "Tambah Data" 
}: EmptyDataMessageProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] space-y-4 text-center">
      <FileX className="h-16 w-16 text-muted-foreground" />
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-muted-foreground max-w-md">{message}</p>
      </div>
      
      {onAction && (
        <Button onClick={onAction} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
