import { getSupabaseClient } from "@/lib/supabase/client";
import { DeliveryPerson } from "@/lib/types";

interface DeliveryPersonRow {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  vehicle: string;
  today_deliveries: number;
  today_earnings: number;
}

function mapRow(row: DeliveryPersonRow): DeliveryPerson {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    rating: row.rating,
    vehicle: row.vehicle,
    todayDeliveries: row.today_deliveries,
    todayEarnings: row.today_earnings,
  };
}

/**
 * Busca o entregador "logado" nesta demonstração (sem autenticação real,
 * sempre o primeiro registro). Quando o login por usuário existir, troque
 * por uma busca pelo id do usuário autenticado.
 */
export async function getDeliveryPerson(): Promise<DeliveryPerson | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("delivery_people")
    .select("*")
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data as DeliveryPersonRow) : null;
}

/** Soma uma entrega concluída aos contadores do dia do entregador. */
export async function registerCompletedDelivery(
  id: string,
  currentDeliveries: number,
  currentEarnings: number,
  fee: number
): Promise<DeliveryPerson> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("delivery_people")
    .update({
      today_deliveries: currentDeliveries + 1,
      today_earnings: currentEarnings + fee,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return mapRow(data as DeliveryPersonRow);
}
