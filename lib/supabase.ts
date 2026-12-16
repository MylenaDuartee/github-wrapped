import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  MOST_VIEWED_WRAPPEDS_TAG,
  mostViewedWrappedsYearTag,
} from "@/lib/cache-tags";
import { isWrappedData, type WrappedData } from "@/lib/metrics";

export type MostViewedWrapped = {
  username: string;
  year: number;
  views: number;
  name: string | null;
  followers: number;
  publicRepositories: number;
  starsReceived: number;
};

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

/** Caches the public ranking projection for one year, not user-specific reads. */
export async function findMostViewedWrappeds(
  year: number,
): Promise<MostViewedWrapped[]> {
  "use cache";

  cacheLife({ stale: 5, revalidate: 30, expire: 300 });
  cacheTag(MOST_VIEWED_WRAPPEDS_TAG, mostViewedWrappedsYearTag(year));

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("username,year,data,views")
    .eq("year", year)
    .order("views", { ascending: false })
    .order("username", { ascending: true })
    .limit(10);

  if (error) {
    console.error("Falha ao consultar o ranking no Supabase:", {
      code: error.code,
    });
    throw new SupabaseWrappedDataError("leitura");
  }

  if (!data) {
    return [];
  }

  return data.map((row) => {
    if (
      typeof row.username !== "string" ||
      typeof row.year !== "number" ||
      !Number.isInteger(row.views) ||
      row.views < 0 ||
      row.year !== year ||
      !isWrappedData(row.data)
    ) {
      console.error("O Supabase retornou uma linha inválida para o ranking.");
      throw new SupabaseWrappedDataError("leitura");
    }

    return {
      username: row.username,
      year: row.year,
      views: row.views,
      name: row.data.profile.name,
      followers: row.data.metrics.followers,
      publicRepositories: row.data.metrics.publicRepositories,
      starsReceived: row.data.metrics.starsReceived,
    };
  });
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
