import { getSupabaseClient } from "@/lib/supabase/client";
import { Order, OrderItem, OrderStatus } from "@/lib/types";

interface OrderRow {
  id: string;
  establishment_id: string;
  delivery_person_id: string | null;
  customer_name: string;
  address: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  created_at_label: string;
  delivery_fee: number;
}

function mapRow(row: OrderRow): Order {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    customerName: row.customer_name,
    address: row.address,
    items: row.items,
    total: row.total,
    status: row.status,
    createdAt: row.created_at_label,
    deliveryFee: row.delivery_fee,
  };
}

/** Lista os pedidos de um estabelecimento (usado no painel do estabelecimento). */
export async function getOrdersByEstablishment(establishmentId: string): Promise<Order[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("establishment_id", establishmentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data as OrderRow[]).map(mapRow);
}

/** Pedidos prontos e ainda sem entregador — a fila de "entregas disponíveis". */
export async function getAvailableOrders(): Promise<Order[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("status", "Pronto")
    .is("delivery_person_id", null)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as OrderRow[]).map(mapRow);
}

/** Pedido que um entregador está levando agora. */
export async function getCurrentDelivery(deliveryPersonId: string): Promise<Order | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("delivery_person_id", deliveryPersonId)
    .eq("status", "Saiu para entrega")
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data as OrderRow) : null;
}

/** Cria um novo pedido (usado no checkout do cliente). */
export async function createOrder(input: {
  establishmentId: string;
  customerName: string;
  address: string;
  items: OrderItem[];
  total: number;
  deliveryFee: number;
}): Promise<Order> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .insert({
      establishment_id: input.establishmentId,
      customer_name: input.customerName,
      address: input.address,
      items: input.items,
      total: input.total,
      delivery_fee: input.deliveryFee,
      status: "Recebido",
    })
    .select()
    .single();

  if (error) throw error;
  return mapRow(data as OrderRow);
}

/** Avança o status de um pedido (Recebido → Em preparo → ... → Entregue). */
export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw error;
}

/** Um entregador aceita uma entrega disponível. */
export async function acceptOrderDelivery(id: string, deliveryPersonId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("orders")
    .update({ status: "Saiu para entrega", delivery_person_id: deliveryPersonId })
    .eq("id", id);
  if (error) throw error;
}

/** Remove um pedido (usado para limpar pedidos já concluídos na demonstração). */
export async function deleteOrder(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw error;
}
