import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  label?: string;
  className?: string;
}

/** Estado de carregamento simples e reutilizável para qualquer tela. */
export function LoadingState({ label = "Carregando...", className = "" }: LoadingStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 py-16 text-black/40 ${className}`}>
      <Loader2 size={26} className="animate-spin text-azul" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
