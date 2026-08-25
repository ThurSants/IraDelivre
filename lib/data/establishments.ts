import { getSupabaseClient } from "@/lib/supabase/client";
import { Establishment } from "@/lib/types";

/**
 * Camada de acesso a dados da tabela `establishments`.
 * Mantém o formato (camelCase) que os componentes já esperam — quem
 * chama estas funções não precisa saber que por trás existe um banco.
 *
 * Para adicionar uma nova tabela no futuro, copie este arquivo como
 * modelo: 1 função por operação, e uma função `mapRow` para traduzir
 * as colunas do banco (snake_case) para o tipo usado no app (camelCase).
 */

interface EstablishmentRow {
  id: string;
  name: string;
  segment: string;
  category: string;
  logo: string;
  banner: string;
  rating: number;
  delivery_time: string;
  delivery_fee: number;
  hours: string;
  open: boolean;
}

function mapRow(row: EstablishmentRow): Establishment {
  return {
    id: row.id,
    name: row.name,
    segment: row.segment,
    category: row.category,
    logo: row.logo,
    banner: row.banner,
    rating: row.rating,
    deliveryTime: row.delivery_time,
    deliveryFee: row.delivery_fee,
    hours: row.hours,
    open: row.open,
  };
}

/** Lista todos os estabelecimentos, do mais recente para o mais antigo. */
export async function getEstablishments(): Promise<Establishment[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("establishments")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data as EstablishmentRow[]).map(mapRow);
}

/** Busca um único estabelecimento pelo id. Retorna null se não existir. */
export async function getEstablishment(id: string): Promise<Establishment | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("establishments")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapRow(data as EstablishmentRow) : null;
}

/** Atualiza se a loja está aberta ou fechada. */
export async function setEstablishmentOpen(id: string, open: boolean): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("establishments").update({ open }).eq("id", id);
  if (error) throw error;
}
