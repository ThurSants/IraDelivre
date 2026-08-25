"use client";

import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { DeliveryPerson, Establishment, Order } from "@/lib/types";
import { getEstablishments } from "@/lib/data/establishments";
import { getDeliveryPerson, registerCompletedDelivery } from "@/lib/data/delivery";
import {
  getAvailableOrders,
  getCurrentDelivery,
  acceptOrderDelivery,
  updateOrderStatus,
} from "@/lib/data/orders";
import { DeliveryCard } from "@/components/delivery-area/DeliveryCard";
import { EarningsSummary } from "@/components/delivery-area/EarningsSummary";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";

export default function EntregadorArea() {
  const [person, setPerson] = useState<DeliveryPerson | null>(null);
  const [establishments, setEstablishments] = useState<Establishment[]>([]);
  const [available, setAvailable] = useState<Order[]>([]);
  const [current, setCurrent] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const establishmentOf = (order: Order) =>
    establishments.find((e) => e.id === order.establishmentId);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const deliveryPerson = await getDeliveryPerson();
      setPerson(deliveryPerson);
      const [ests, avail] = await Promise.all([getEstablishments(), getAvailableOrders()]);
      setEstablishments(ests);
      setAvailable(avail);
      if (deliveryPerson) {
        setCurrent(await getCurrentDelivery(deliveryPerson.id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar os dados do entregador.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const acceptDelivery = async (id: string) => {
    if (!person) return;
    const order = available.find((o) => o.id === id);
    if (!order) return;

    setBusyId(id);
    try {
      await acceptOrderDelivery(id, person.id);
      setAvailable((prev) => prev.filter((o) => o.id !== id));
      setCurrent({ ...order, status: "Saiu para entrega" });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Não foi possível aceitar essa entrega.");
    } finally {
      setBusyId(null);
    }
  };

  const completeDelivery = async () => {
    if (!current || !person) return;
    setBusyId(current.id);
    try {
      await updateOrderStatus(current.id, "Entregue");
      const updatedPerson = await registerCompletedDelivery(
        person.id,
        person.todayDeliveries,
        person.todayEarnings,
        current.deliveryFee
      );
      setPerson(updatedPerson);
      setCurrent(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Não foi possível confirmar a entrega.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <LoadingState label="Carregando painel do entregador..." />
      </div>
    );
  }

  if (error || !person) {
    return (
      <div className="min-h-screen bg-cream">
        <ErrorState message={error ?? "Entregador não encontrado."} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-ink text-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 py-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shrink-0">
            {person.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-extrabold text-xl md:text-2xl">{person.name}</h1>
            <div className="flex items-center gap-3 text-xs text-white/50 mt-1">
              <span className="flex items-center gap-1">
                <Star size={12} className="fill-terracota text-terracota" />
                {person.rating}
              </span>
              <span>{person.vehicle}</span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-5 space-y-6">
        <EarningsSummary person={person} />

        <section>
          <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-2.5">
            Entrega atual
          </h2>
          {current ? (
            <DeliveryCard
              order={current}
              establishment={establishmentOf(current)}
              actionLabel="Confirmar entrega"
              onAction={completeDelivery}
              busy={busyId === current.id}
            />
          ) : (
            <p className="text-sm text-black/45 bg-white border border-dashed border-black/10 rounded-xl py-6 text-center">
              Você não está com nenhuma entrega em andamento. Aceite uma entrega disponível abaixo.
            </p>
          )}
        </section>

        <section>
          <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-2.5">
            Entregas disponíveis ({available.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {available.map((o) => (
              <DeliveryCard
                key={o.id}
                order={o}
                establishment={establishmentOf(o)}
                actionLabel="Aceitar entrega"
                onAction={acceptDelivery}
                busy={busyId === o.id}
              />
            ))}
            {available.length === 0 && (
              <p className="text-sm text-black/45 col-span-full py-6 text-center">
                Nenhuma entrega disponível no momento.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
