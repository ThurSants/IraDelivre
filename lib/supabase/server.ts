import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase para código que roda SOMENTE no servidor (Route
 * Handlers, Server Actions, Server Components). Usa a Service Role Key,
 * que ignora Row Level Security — por isso nunca deve ser importado por
 * um componente "use client" nem ter seu valor prefixado com NEXT_PUBLIC_.
 *
 * O import "server-only" no topo faz o build falhar caso este arquivo
 * seja acidentalmente importado por código de cliente.
 *
 * Nada no app usa este client ainda (todas as páginas hoje são "use
 * client" e usam lib/supabase/client.ts). Ele fica pronto para quando
 * o projeto adicionar autenticação, um painel administrativo ou rotas
 * de API que precisem de acesso privilegiado ao banco.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let client: SupabaseClient | null = null;

export function getSupabaseServerClient(): SupabaseClient {
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Supabase (servidor) não configurado: defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  if (!client) {
    client = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });
  }
  return client;
}
