import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import {
  MOST_VIEWED_WRAPPEDS_TAG,
  MOST_REACTED_WRAPPEDS_TAG,
  mostReactedWrappedsYearTag,
  mostViewedWrappedsYearTag,
  wrappedReactionsCacheTag,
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

export type MostReactedWrapped = {
  username: string;
  year: number;
  totalReactions: number;
};

export type ReactionKind = "fogo" | "palmas" | "uau";

export type ReactionCounts = Record<ReactionKind, number>;

const reactionKinds: ReactionKind[] = ["fogo", "palmas", "uau"];
const SUPABASE_PAGE_SIZE = 1000;
const REACTION_ID_BATCH_SIZE = 50;

export class WrappedRecordNotFoundError extends Error {
  constructor() {
    super("O Wrapped de destino não existe.");
    this.name = "WrappedRecordNotFoundError";
  }
}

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

/** Increments views for the current-year Wrapped resolved by its public key. */
export async function incrementWrappedViews(
  username: string,
  year: number,
): Promise<boolean> {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("id")
    .eq("username", username.toLowerCase())
    .eq("year", year)
    .maybeSingle();

  if (error) {
    console.error("Falha ao localizar Wrapped para visualização no Supabase:", {
      code: error.code,
    });
    throw new SupabaseWrappedDataError("leitura");
  }

  if (!data || typeof data.id !== "string") {
    return false;
  }

  const { error: incrementError } = await supabase.rpc("increment_views", {
    p_wrapped_id: data.id,
  });

  if (incrementError) {
    console.error("Falha ao incrementar visualização no Supabase:", {
      code: incrementError.code,
    });
    throw new SupabaseWrappedDataError("gravação");
  }

  return true;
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

/** Caches exact reaction totals for the current year's public ranking. */
export async function findMostReactedWrappeds(
  year: number,
): Promise<MostReactedWrapped[]> {
  "use cache";

  cacheLife({ stale: 5, revalidate: 30, expire: 300 });
  cacheTag(MOST_REACTED_WRAPPEDS_TAG, mostReactedWrappedsYearTag(year));

  const supabase = createSupabaseServerClient();
  const wrappedRows: Array<{ id: string; username: string; year: number }> = [];

  for (let offset = 0; ; offset += SUPABASE_PAGE_SIZE) {
    const { data, error } = await supabase
      .from("wrapped")
      .select("id,username,year")
      .eq("year", year)
      .order("username", { ascending: true })
      .range(offset, offset + SUPABASE_PAGE_SIZE - 1);

    if (error) {
      console.error("Falha ao consultar Wrappeds para o ranking de reações:", {
        code: error.code,
      });
      throw new SupabaseWrappedDataError("leitura");
    }

    if (!data) break;

    for (const row of data) {
      if (
        typeof row.id !== "string" ||
        typeof row.username !== "string" ||
        row.year !== year
      ) {
        console.error("O Supabase retornou uma linha inválida para o ranking de reações.");
        throw new SupabaseWrappedDataError("leitura");
      }
      wrappedRows.push({ id: row.id, username: row.username, year: row.year });
    }

    if (data.length < SUPABASE_PAGE_SIZE) break;
  }

  const reactionTotals = new Map<string, number>();

  for (
    let wrappedOffset = 0;
    wrappedOffset < wrappedRows.length;
    wrappedOffset += REACTION_ID_BATCH_SIZE
  ) {
    const batch = wrappedRows.slice(
      wrappedOffset,
      wrappedOffset + REACTION_ID_BATCH_SIZE,
    );
    const ids = batch.map(({ id }) => id);

    for (let offset = 0; ; offset += SUPABASE_PAGE_SIZE) {
      const { data, error } = await supabase
        .from("reactions")
        .select("wrapped_id")
        .in("wrapped_id", ids)
        .order("wrapped_id", { ascending: true })
        .order("id", { ascending: true })
        .range(offset, offset + SUPABASE_PAGE_SIZE - 1);

      if (error) {
        console.error("Falha ao consultar reações para o ranking:", {
          code: error.code,
        });
        throw new SupabaseWrappedDataError("leitura");
      }

      if (!data) break;

      for (const reaction of data) {
        if (typeof reaction.wrapped_id !== "string") {
          console.error("O Supabase retornou uma reação inválida para o ranking.");
          throw new SupabaseWrappedDataError("leitura");
        }
        reactionTotals.set(
          reaction.wrapped_id,
          (reactionTotals.get(reaction.wrapped_id) ?? 0) + 1,
        );
      }

      if (data.length < SUPABASE_PAGE_SIZE) break;
    }
  }

  return wrappedRows
    .map(({ id, username, year: wrappedYear }) => ({
      username,
      year: wrappedYear,
      totalReactions: reactionTotals.get(id) ?? 0,
    }))
    .filter(({ totalReactions }) => totalReactions > 0)
    .sort(
      (a, b) =>
        b.totalReactions - a.totalReactions ||
        a.username.localeCompare(b.username),
    )
    .slice(0, 10);
}

async function findWrappedId(username: string, year: number) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("wrapped")
    .select("id")
    .eq("username", username.toLowerCase())
    .eq("year", year)
    .maybeSingle();

  if (error) {
    console.error("Falha ao localizar Wrapped para reação no Supabase:", {
      code: error.code,
    });
    throw new SupabaseWrappedDataError("leitura");
  }

  if (!data || typeof data.id !== "string") {
    throw new WrappedRecordNotFoundError();
  }

  return data.id;
}

/** Counts public reactions without exposing the internal Wrapped ID. */
export async function findReactionCounts(
  username: string,
  year: number,
): Promise<ReactionCounts> {
  "use cache";

  cacheLife({ stale: 5, revalidate: 30, expire: 300 });
  cacheTag(wrappedReactionsCacheTag(username, year));

  const wrappedId = await findWrappedId(username, year);
  const supabase = createSupabaseServerClient();
  const counts = await Promise.all(
    reactionKinds.map(async (kind) => {
      const { count, error } = await supabase
        .from("reactions")
        .select("id", { count: "exact", head: true })
        .eq("wrapped_id", wrappedId)
        .eq("kind", kind);

      if (error) {
        console.error("Falha ao consultar reações no Supabase:", {
          code: error.code,
        });
        throw new SupabaseWrappedDataError("leitura");
      }

      return [kind, count ?? 0] as const;
    }),
  );

  return Object.fromEntries(counts) as ReactionCounts;
}

/** Persists a reaction after resolving the destination from username + year. */
export async function saveWrappedReaction(
  username: string,
  year: number,
  kind: ReactionKind,
): Promise<void> {
  const wrappedId = await findWrappedId(username, year);
  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("reactions")
    .insert({ wrapped_id: wrappedId, kind });

  if (error) {
    console.error("Falha ao salvar reação no Supabase:", {
      code: error.code,
    });
    throw new SupabaseWrappedDataError("gravação");
  }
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
