import "server-only";

import { createClient } from "@supabase/supabase-js";
import { isWrappedData, type WrappedData } from "@/lib/metrics";

export class SupabaseWrappedDataError extends Error {
  constructor(operation: "leitura" | "gravação") {
    super(`Não foi possível concluir a ${operation} do Wrapped no Supabase.`);
    this.name = "SupabaseWrappedDataError";
  }
}

/** Cria um cliente Supabase para uso exclusivo no servidor. */
export function createSupabaseServerClient() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl || !supabaseSecretKey) {
    throw new Error(
      "Configure SUPABASE_URL e SUPABASE_SECRET_KEY no ambiente do servidor.",
    );
  }

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
}

/** Reads a saved Wrapped using the normalized GitHub username and year. */
export async function findWrapped(
  username: string,
  year: number,
): Promise<WrappedData | null> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("data")
    .eq("username", username.toLowerCase())
    .eq("year", year)
    .maybeSingle();

  if (error) {
    console.error("Falha ao ler Wrapped no Supabase:", {
      code: error.code,
    });
    throw new SupabaseWrappedDataError("leitura");
  }

  if (!data) {
    return null;
  }

  if (!isWrappedData(data.data)) {
    console.error("O Supabase contém um payload de Wrapped inválido.");
    throw new SupabaseWrappedDataError("leitura");
  }

  return data.data;
}

/** Persists only the public profile projection and calculated metrics. */
export async function saveWrapped(
  username: string,
  data: WrappedData,
): Promise<void> {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("wrapped").upsert(
    {
      username: username.toLowerCase(),
      year: data.year,
      data,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "username,year" },
  );

  if (error) {
    console.error("Falha ao gravar Wrapped no Supabase:", {
      code: error.code,
    });
    throw new SupabaseWrappedDataError("gravação");
  }
}
