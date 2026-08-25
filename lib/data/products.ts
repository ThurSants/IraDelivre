import { getSupabaseClient } from "@/lib/supabase/client";
import { Catalog, Product } from "@/lib/types";

interface ProductRow {
  id: string;
  establishment_id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  emoji: string;
  available: boolean;
}

function mapRow(row: ProductRow): Product {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    name: row.name,
    desc: row.description,
    price: row.price,
    emoji: row.emoji,
    available: row.available,
  };
}

/**
 * Busca o catálogo completo de um estabelecimento, já agrupado por
 * categoria — o mesmo formato que o app usava com os dados mockados.
 * `onlyAvailable` esconde produtos marcados como indisponíveis (usado
 * na área do cliente; a área do estabelecimento mostra tudo).
 */
export async function getCatalog(
  establishmentId: string,
  { onlyAvailable = false }: { onlyAvailable?: boolean } = {}
): Promise<Catalog> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from("products")
    .select("*")
    .eq("establishment_id", establishmentId)
    .order("category", { ascending: true });

  if (onlyAvailable) {
    query = query.eq("available", true);
  }

  const { data, error } = await query;
  if (error) throw error;

  const catalog: Catalog = {};
  for (const row of data as ProductRow[]) {
    const product = mapRow(row);
    if (!catalog[row.category]) catalog[row.category] = [];
    catalog[row.category].push(product);
  }
  return catalog;
}

/** Atualiza a disponibilidade ("Disponível"/"Indisponível") de um produto. */
export async function setProductAvailability(id: string, available: boolean): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("products").update({ available }).eq("id", id);
  if (error) throw error;
}

/** Cria um novo produto no catálogo de um estabelecimento. */
export async function createProduct(input: {
  id: string;
  establishmentId: string;
  category: string;
  name: string;
  desc: string;
  price: number;
  emoji: string;
}): Promise<Product> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      id: input.id,
      establishment_id: input.establishmentId,
      category: input.category,
      name: input.name,
      description: input.desc,
      price: input.price,
      emoji: input.emoji,
    })
    .select()
    .single();

  if (error) throw error;
  return mapRow(data as ProductRow);
}

/** Remove um produto do catálogo. */
export async function deleteProduct(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}
