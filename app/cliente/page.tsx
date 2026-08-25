"use client";

import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { MapPin, Bell, Bike } from "lucide-react";
import { Establishment, Product, CartItem, OrderItem } from "@/lib/types";
import { getEstablishments } from "@/lib/data/establishments";
import { createOrder } from "@/lib/data/orders";
import { Header } from "@/components/Header";
import { CategoryGrid } from "@/components/CategoryGrid";
import { EstablishmentCard } from "@/components/EstablishmentCard";
import { EstablishmentPage } from "@/components/EstablishmentPage";
import { Cart } from "@/components/Cart";
import { CheckoutModal, CheckoutForm } from "@/components/CheckoutModal";
import { BottomNav } from "@/components/BottomNav";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";

type View = "list" | "establishment";

export default function ClienteArea() {
  const [view, setView] = useState<View>("list");
  const [selected, setSelected] = useState<Establishment | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartEstablishment, setCartEstablishment] = useState<Establishment | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [establishments, setEstablishments] = useState<Establishment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadEstablishments = useCallback(() => {
    setLoading(true);
    setLoadError(null);
    getEstablishments()
      .then(setEstablishments)
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Erro ao carregar dados."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadEstablishments();
  }, [loadEstablishments]);

  const filtered = useMemo(
    () =>
      establishments.filter(
        (e) =>
          (e.name + e.category + e.segment).toLowerCase().includes(query.toLowerCase()) &&
          (categoryFilter === null || e.segment === categoryFilter)
      ),
    [establishments, query, categoryFilter]
  );

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const total =
    subtotal + (cart.length > 0 && cartEstablishment ? cartEstablishment.deliveryFee : 0);

  const handleSelect = (e: Establishment) => {
    setSelected(e);
    setView("establishment");
  };

  const handleAdd = (product: Product, establishment: Establishment) => {
    if (
      cartEstablishment &&
      cartEstablishment.id !== establishment.id &&
      cart.length > 0
    ) {
      const ok = window.confirm(
        `Seu carrinho já tem itens de ${cartEstablishment.name}. Deseja limpar e adicionar itens de ${establishment.name}?`
      );
      if (!ok) return;
      setCart([]);
    }
    setCartEstablishment(establishment);
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const handleConfirmOrder = async (form: CheckoutForm) => {
    if (!cartEstablishment) return;
    setPlacingOrder(true);
    setOrderError(null);
    try {
      const items: OrderItem[] = cart.map((i) => ({ name: i.name, qty: i.qty }));
      await createOrder({
        establishmentId: cartEstablishment.id,
        customerName: form.name,
        address: form.address,
        items,
        total,
        deliveryFee: cartEstablishment.deliveryFee,
      });
      setSuccess(true);
    } catch (err) {
      setOrderError(
        err instanceof Error ? err.message : "Não foi possível enviar o pedido. Tente novamente."
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  const closeCheckout = () => {
    setCheckoutOpen(false);
    if (success) {
      setCart([]);
      setCartEstablishment(null);
      setCartOpen(false);
    }
    setSuccess(false);
    setOrderError(null);
  };

  const goHome = () => {
    setView("list");
    setSelected(null);
  };

  return (
    <div className="min-h-screen bg-cream pb-16 md:pb-0">
      <Header
        query={query}
        setQuery={setQuery}
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        searchInputRef={searchInputRef}
      />

      {view === "list" ? (
        <main className="max-w-6xl mx-auto px-4 md:px-6 py-6 space-y-8">
          {/* Localização + saudação */}
          <div>
            <p className="flex items-center gap-1 text-xs font-semibold text-azul">
              <MapPin size={13} /> Irará - BA
              <Bell size={13} className="ml-auto md:hidden text-black/30" />
            </p>
            <h1 className="font-display font-extrabold text-2xl md:text-3xl text-ink mt-1.5">
              O que você precisa hoje?
            </h1>
          </div>

          {/* Banner de frete grátis */}
          <div className="bg-azul rounded-2xl p-5 md:p-6 flex items-center justify-between gap-4 overflow-hidden relative">
            <div>
              <p className="text-white/70 text-xs font-bold uppercase tracking-wide">
                Promoção do dia
              </p>
              <p className="font-display font-extrabold text-white text-xl md:text-2xl mt-1 leading-tight">
                Frete GRÁTIS
                <br />
                acima de R$ 30
              </p>
              <button
                onClick={() => searchInputRef.current?.focus()}
                className="mt-3 bg-verde hover:bg-[#358f42] text-white text-sm font-bold px-4 py-2 rounded-full transition-colors"
              >
                Peça agora
              </button>
            </div>
            <Bike size={64} className="text-white/20 shrink-0 hidden sm:block" />
          </div>

          {/* Categorias */}
          <div>
            <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-3">
              Categorias
            </h2>
            <CategoryGrid active={categoryFilter} onSelect={setCategoryFilter} />
          </div>

          {/* Estabelecimentos em destaque */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide">
                {categoryFilter ? categoryFilter : "Estabelecimentos"} em destaque
              </h2>
              {categoryFilter && (
                <button
                  onClick={() => setCategoryFilter(null)}
                  className="text-xs font-semibold text-azul"
                >
                  Ver todos
                </button>
              )}
            </div>

            {loading ? (
              <LoadingState label="Carregando estabelecimentos..." />
            ) : loadError ? (
              <ErrorState message={loadError} onRetry={loadEstablishments} />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((e) => (
                  <EstablishmentCard key={e.id} establishment={e} onSelect={handleSelect} />
                ))}
                {filtered.length === 0 && (
                  <p className="text-sm text-black/45 col-span-full text-center py-10">
                    Nenhum estabelecimento encontrado{query && ` para "${query}"`}.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Super ofertas */}
          <div>
            <h2 className="text-sm font-bold text-black/45 uppercase tracking-wide mb-3">
              Super ofertas
            </h2>
            <div className="bg-terracota rounded-2xl p-5 flex items-center justify-between gap-4">
              <div>
                <p className="font-display font-extrabold text-white text-lg md:text-xl">
                  Combo Família
                </p>
                <p className="text-white/80 text-xs mt-0.5">
                  Válido em restaurantes selecionados
                </p>
              </div>
              <span className="bg-white text-terracota font-display font-extrabold text-xl px-3 py-1.5 rounded-xl shrink-0">
                20% OFF
              </span>
            </div>
          </div>
        </main>
      ) : (
        selected && (
          <EstablishmentPage
            establishment={selected}
            onBack={goHome}
            onAdd={handleAdd}
          />
        )
      )}

      <Cart
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        establishment={cartEstablishment}
        onCheckout={() => setCheckoutOpen(true)}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={closeCheckout}
        total={total}
        onConfirm={handleConfirmOrder}
        success={success}
        submitting={placingOrder}
        error={orderError}
      />

      <BottomNav
        active={view === "list" ? "inicio" : "inicio"}
        onHome={goHome}
        onSearch={() => searchInputRef.current?.focus()}
      />
    </div>
  );
}
