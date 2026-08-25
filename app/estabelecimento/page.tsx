"use client";

import { useCallback, useEffect, useState } from "react";
import { Star, Clock } from "lucide-react";
import { Establishment, Order, OrderStatus, Catalog } from "@/lib/types";
import { getEstablishments, setEstablishmentOpen } from "@/lib/data/establishments";
import { getCatalog, setProductAvailability } from "@/lib/data/products";
import { getOrdersByEstablishment, updateOrderStatus, deleteOrder } from "@/lib/data/orders";
import { OrderCard } from "@/components/establishment-area/OrderCard";
import { MenuItemRow } from "@/components/establishment-area/MenuItemRow";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";

const STATUS_FLOW: OrderStatus[] = [
  "Recebido",
  "Em preparo",
  "Pronto",
  "Saiu para entrega",
  "Entregue",
];

type Tab = "pedidos" | "catalogo";

export default function EstabelecimentoArea() {
  const [tab, setTab] = useState<Tab>("pedidos");

  const [establishment, setEstablishment] = useState<Establishment | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [catalog, setCatalog] = useState<Catalog>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [togglingOpen, setTogglingOpen] = useState(false);

  const setBusy = (id: string, busy: boolean) => {
    setBusyIds((prev) => {
      const next = new Set(prev);
      busy ? next.add(id) : next.delete(id);
      return next;
    });
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Estabelecimento "logado" nesta demonstração (sem autenticação real):
      // sempre o primeiro da lista.
      const establishments = await getEstablishments();
      const current = establishments[0] ?? null;
      setEstablishment(current);
      if (current) {
        const [orderList, catalogData] = await Promise.all([
          getOrdersByEstablishment(current.id),
          getCatalog(current.id),
        ]);
        setOrders(orderList);
        setCatalog(catalogData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar os dados do estabelecimento.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleOpen = async () => {
    if (!establishment) return;
    const next = !establishment.open;
    setTogglingOpen(true);
    setEstablishment({ ...establishment, open: next }); // otimista
    try {
      await setEstablishmentOpen(establishment.id, next);
    } catch (err) {
      setEstablishment({ ...establishment, open: !next }); // desfaz em caso de erro
      alert(err instanceof Error ? err.message : "Não foi possível atualizar a loja.");
    } finally {
      setTogglingOpen(false);
    }
  };

  const advanceOrder = async (id: string) => {
    const order = orders.find((o) => o.id === id);
    if (!order) return;
    const idx = STATUS_FLOW.indexOf(order.status);
    const next = STATUS_FLOW[idx + 1];
    if (!next) return;

    setBusy(id, true);
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: next } : o))); // otimista
    try {
      await updateOrderStatus(id, next);
    } catch (err) {
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: order.status } : o))); // desfaz
      alert(err instanceof Error ? err.message : "Não foi possível atualizar o pedido.");
    } finally {
      setBusy(id, false);
    }
  };

  const removeOrder = async (id: string) => {
    setBusy(id, true);
    try {
      await deleteOrder(id);
      setOrders((prev) => prev.filter((o) => o.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Não foi possível remover o pedido.");
    } finally {
      setBusy(id, false);
    }
  };

  const toggleAvailability = async (id: string) => {
    const category = Object.keys(catalog).find((cat) => catalog[cat].some((p) => p.id === id));
    if (!category) return;
    const product = catalog[category].find((p) => p.id === id);
    if (!product) return;
    const nextAvailable = !product.available;

    setBusy(id, true);
    setCatalog((prev) => ({
      ...prev,
      [category]: prev[category].map((p) => (p.id === id ? { ...p, available: nextAvailable } : p)),
    })); // otimista
    try {
      await setProductAvailability(id, nextAvailable);
    } catch (err) {
      setCatalog((prev) => ({
        ...prev,
        [category]: prev[category].map((p) => (p.id === id ? { ...p, available: !nextAvailable } : p)),
      })); // desfaz
      alert(err instanceof Error ? err.message : "Não foi possível atualizar a disponibilidade.");
    } finally {
      setBusy(id, false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <LoadingState label="Carregando painel do estabelecimento..." />
      </div>
    );
  }

  if (error || !establishment) {
    return (
      <div className="min-h-screen bg-cream">
        <ErrorState message={error ?? "Estabelecimento não encontrado."} onRetry={load} />
      </div>
    );
  }

  const activeOrders = orders.filter((o) => o.status !== "Entregue");
  const doneOrders = orders.filter((o) => o.status === "Entregue");
  const categories = Object.keys(catalog);

  return (
    <div className="min-h-screen bg-cream">
      {/* Cabeçalho do estabelecimento */}
      <div className="bg-ink text-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shrink-0">
            {establishment.logo}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-extrabold text-xl md:text-2xl">
                {establishment.name}
              </h1>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10">
                {establishment.segment}
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-white/50 mt-1">
              <span className="flex items-center gap-1">
                <Star size={12} className="fill-terracota text-terracota" /> {establishment.rating}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} /> {establishment.deliveryTime}
              </span>
            </div>
          </div>
          <button
            onClick={toggleOpen}
            disabled={togglingOpen}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold border-2 transition-colors shrink-0 disabled:opacity-60 ${
              establishment.open
                ? "bg-verde text-white border-verde"
                : "bg-transparent text-white/60 border-white/20"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${establishment.open ? "bg-white" : "bg-white/50"}`} />
            {establishment.open ? "Loja aberta" : "Loja fechada"}
          </button>
        </div>
      </div>

      {/* Abas */}
      <div className="max-w-6xl mx-auto px-4 md:px-6 pt-4 flex gap-2">
        {(["pedidos", "catalogo"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-bold border-b-2 -mb-px transition-colors ${
              tab === t ? "text-azul border-azul" : "text-black/45 border-transparent hover:text-ink"
            }`}
          >
            {t === "pedidos" ? `Pedidos (${activeOrders.length})` : "Catálogo"}
          </button>
        ))}
      </div>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-5">
        {tab === "pedidos" ? (
          <div className="space-y-6">
            <section>
              <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-2.5">
                Em andamento
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {activeOrders.map((o) => (
                  <OrderCard
                    key={o.id}
                    order={o}
                    onAdvance={advanceOrder}
                    busy={busyIds.has(o.id)}
                  />
                ))}
                {activeOrders.length === 0 && (
                  <p className="text-sm text-black/45 col-span-full py-6 text-center">
                    Nenhum pedido em andamento no momento.
                  </p>
                )}
              </div>
            </section>

            {doneOrders.length > 0 && (
              <section>
                <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-2.5">
                  Concluídos hoje
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {doneOrders.map((o) => (
                    <OrderCard
                      key={o.id}
                      order={o}
                      onAdvance={advanceOrder}
                      onDelete={removeOrder}
                      busy={busyIds.has(o.id)}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {categories.map((cat) => (
              <section key={cat}>
                <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-2.5">
                  {cat}
                </h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {(catalog[cat] || []).map((p) => (
                    <MenuItemRow
                      key={p.id}
                      product={p}
                      available={p.available}
                      onToggle={toggleAvailability}
                      busy={busyIds.has(p.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
            {categories.length === 0 && (
              <p className="text-sm text-black/45 text-center py-10">
                Nenhum produto cadastrado ainda.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
