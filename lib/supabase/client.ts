import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Cliente Supabase usado nos componentes do app (todos "use client" hoje).
 * Usa a URL e a chave "anon" públicas — são seguras para expor no browser
 * por design: o acesso real aos dados é controlado pelas políticas de Row
 * Level Security definidas em supabase/schema.sql, não pelo sigilo da chave.
 *
 * Nunca coloque a Service Role Key aqui — ela vai em lib/supabase/server.ts
 * e só pode ser usada em código que roda no servidor.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/** Erro lançado quando as variáveis de ambiente do Supabase não estão configuradas. */
export class SupabaseConfigError extends Error {
  constructor() {
    super(
      "Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY (veja .env.local.example)."
    );
    this.name = "SupabaseConfigError";
  }
}

/**
 * Retorna o client Supabase (singleton). Lança SupabaseConfigError se as
 * variáveis de ambiente não estiverem definidas, para dar um erro claro
 * em vez de uma falha genérica de rede.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new SupabaseConfigError();
  }
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}
