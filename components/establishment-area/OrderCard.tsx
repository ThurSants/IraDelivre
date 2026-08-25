"use client";

import { Clock, MapPin, ChevronRight, Trash2, Loader2 } from "lucide-react";
import { Order, OrderStatus } from "@/lib/types";
import { currency } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const STATUS_FLOW: OrderStatus[] = [
  "Recebido",
  "Em preparo",
  "Pronto",
  "Saiu para entrega",
  "Entregue",
];

const STATUS_STYLES: Record<OrderStatus, string> = {
  Recebido: "bg-terracota/10 text-terracota",
  "Em preparo": "bg-[#fdeee3] text-terracota",
  Pronto: "bg-azul/10 text-azul",
  "Saiu para entrega": "bg-verde/10 text-verde",
  Entregue: "bg-black/5 text-black/50",
};

interface OrderCardProps {
  order: Order;
  onAdvance: (id: string) => void;
  onDelete?: (id: string) => void;
  /** true enquanto uma ação (avançar status ou remover) está em andamento. */
  busy?: boolean;
}

export function OrderCard({ order, onAdvance, onDelete, busy = false }: OrderCardProps) {
  const currentIndex = STATUS_FLOW.indexOf(order.status);
  const nextStatus = STATUS_FLOW[currentIndex + 1];

  return (
    <div className="bg-white border border-black/5 rounded-xl p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display font-bold text-ink text-sm">{order.id}</p>
          <p className="text-xs text-black/45 flex items-center gap-1 mt-0.5">
            <Clock size={12} /> {order.createdAt}
          </p>
        </div>
        <span
          className={`text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLES[order.status]}`}
        >
          {order.status}
        </span>
      </div>

      <div className="mt-2.5 space-y-0.5">
        {order.items.map((it, idx) => (
          <p key={idx} className="text-sm text-black/55">
            <span className="font-semibold text-ink">{it.qty}x</span> {it.name}
          </p>
        ))}
      </div>

      <p className="text-xs text-black/45 flex items-center gap-1 mt-2">
        <MapPin size={12} /> {order.customerName} · {order.address}
      </p>

      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-dashed border-black/10">
        <span className="font-bold text-ink text-sm">{currency(order.total)}</span>
        {nextStatus ? (
          <Button size="sm" variant="dark" disabled={busy} onClick={() => onAdvance(order.id)}>
            {busy ? <Loader2 size={13} className="animate-spin" /> : <>Marcar {nextStatus} <ChevronRight size={13} /></>}
          </Button>
        ) : onDelete ? (
          <button
            onClick={() => onDelete(order.id)}
            disabled={busy}
            className="flex items-center gap-1 text-xs text-black/40 hover:text-[#b3441f] font-semibold disabled:opacity-40"
          >
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
            Remover
          </button>
        ) : (
          <span className="text-xs text-black/45 font-semibold">Pedido concluído</span>
        )}
      </div>
    </div>
  );
}
