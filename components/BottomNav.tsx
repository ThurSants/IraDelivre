"use client";

import { useState } from "react";
import { Home, Search, Receipt, Heart, User } from "lucide-react";

interface BottomNavProps {
  active: "inicio" | "buscar";
  onHome: () => void;
  onSearch: () => void;
}

const SOON_TABS = [
  { key: "pedidos", label: "Pedidos", icon: Receipt },
  { key: "favoritos", label: "Favoritos", icon: Heart },
  { key: "perfil", label: "Perfil", icon: User },
];

/**
 * Navegação inferior só visível em telas pequenas, no mesmo espírito do
 * mockup mobile (Início · Buscar · Pedidos · Favoritos · Perfil).
 * Pedidos/Favoritos/Perfil ainda não têm tela própria nesta demonstração.
 */
export function BottomNav({ active, onHome, onSearch }: BottomNavProps) {
  const [toast, setToast] = useState<string | null>(null);

  const showSoon = (label: string) => {
    setToast(`${label} — em breve`);
    setTimeout(() => setToast(null), 1800);
  };

  return (
    <>
      {toast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-ink text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg md:hidden">
          {toast}
        </div>
      )}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-black/5 flex items-center justify-around py-2 md:hidden">
        <button
          onClick={onHome}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
            active === "inicio" ? "text-azul" : "text-black/40"
          }`}
        >
          <Home size={20} />
          Início
        </button>
        <button
          onClick={onSearch}
          className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
            active === "buscar" ? "text-azul" : "text-black/40"
          }`}
        >
          <Search size={20} />
          Buscar
        </button>
        {SOON_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => showSoon(t.label)}
              className="flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold text-black/40"
            >
              <Icon size={20} />
              {t.label}
            </button>
          );
        })}
      </nav>
    </>
  );
}
