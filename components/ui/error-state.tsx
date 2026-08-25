import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  className?: string;
}

/** Estado de erro simples e reutilizável, com opção de tentar de novo. */
export function ErrorState({
  message = "Não foi possível carregar os dados.",
  onRetry,
  className = "",
}: ErrorStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 text-center px-4 ${className}`}>
      <div className="w-11 h-11 rounded-full bg-[#fbeee7] flex items-center justify-center">
        <AlertTriangle size={20} className="text-terracota" />
      </div>
      <p className="text-sm text-black/55 max-w-xs">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}
