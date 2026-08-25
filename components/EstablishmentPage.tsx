"use client";

import { useCallback, useEffect, useState } from "react";
import { Establishment, Product, Catalog } from "@/lib/types";
import { getCatalog } from "@/lib/data/products";
import { EstablishmentBanner } from "@/components/EstablishmentBanner";
import { CategorySection } from "@/components/CategorySection";
import { ProductCard } from "@/components/ProductCard";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";

interface EstablishmentPageProps {
  establishment: Establishment;
  onBack: () => void;
  onAdd: (product: Product, establishment: Establishment) => void;
}

export function EstablishmentPage({ establishment, onBack, onAdd }: EstablishmentPageProps) {
  const [catalog, setCatalog] = useState<Catalog>({});
  const [activeCat, setActiveCat] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getCatalog(establishment.id, { onlyAvailable: true })
      .then((data) => {
        setCatalog(data);
        setActiveCat((prev) => (prev && data[prev] ? prev : Object.keys(data)[0] ?? ""));
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erro ao carregar o catálogo.")
      )
      .finally(() => setLoading(false));
  }, [establishment.id]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = Object.keys(catalog);

  return (
    <div className="max-w-6xl mx-auto pb-16">
      <EstablishmentBanner establishment={establishment} onBack={onBack} />

      {loading ? (
        <LoadingState label="Carregando cardápio..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          <CategorySection categories={categories} active={activeCat} onChange={setActiveCat} />

          <div className="px-4 md:px-6 mt-4 grid sm:grid-cols-2 gap-3">
            {(catalog[activeCat] || []).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onAdd={(prod) => onAdd(prod, establishment)}
              />
            ))}
            {categories.length === 0 && (
              <p className="text-sm text-black/45 col-span-full text-center py-10">
                Este estabelecimento ainda não tem itens disponíveis.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
