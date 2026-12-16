import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import { findMostViewedWrappeds } from "@/lib/supabase";

export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-16">
      <header className="mb-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
          GitHub Wrapped
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Ranking
        </h1>
        <p className="mt-3 leading-7 text-zinc-500">
          Wrappeds da edição atual, ordenados pelas visualizações registradas.
        </p>
      </header>
      <Suspense
        fallback={
          <p className="rounded-2xl border border-foreground/10 p-6 text-zinc-500">
            Carregando o ranking…
          </p>
        }
      >
        <RankingResults />
      </Suspense>
    </main>
  );
}

async function RankingResults() {
  await io();
  const year = new Date().getUTCFullYear();
  const wrappeds = await findMostViewedWrappeds(year);

  if (wrappeds.length === 0) {
    return (
      <p className="rounded-2xl border border-foreground/10 p-6 leading-7 text-zinc-500">
        Ainda não há Wrappeds registrados para {year}.
      </p>
    );
  }

  return (
    <ol className="space-y-3">
      {wrappeds.map((wrapped, index) => (
        <li key={`${wrapped.username}-${wrapped.year}`}>
          <Link
            className="flex flex-col gap-4 rounded-2xl border border-foreground/10 bg-background/60 p-5 transition-colors hover:border-violet-400/40 hover:bg-violet-500/5 sm:flex-row sm:items-center"
            href={`/${encodeURIComponent(wrapped.username)}`}
          >
            <span className="font-mono text-lg font-bold text-violet-500">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">
                {wrapped.name ?? `@${wrapped.username}`}
              </span>
              <span className="mt-1 block text-sm text-zinc-500">
                @{wrapped.username} · {wrapped.publicRepositories} repositórios
                públicos · {wrapped.starsReceived} estrelas acumuladas
              </span>
            </span>
            <span className="font-mono text-sm text-zinc-500">
              {wrapped.views.toLocaleString("pt-BR")} visualizações
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
