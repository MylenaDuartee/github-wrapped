import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import type { ReactNode } from "react";
import {
  findMostReactedWrappeds,
  findMostViewedWrappeds,
} from "@/lib/supabase";

export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-12 sm:py-16">
      <header className="mb-8">
        <Link
          className="mb-5 inline-flex min-h-9 items-center rounded-full border border-foreground/20 px-4 py-2 text-sm text-zinc-500 transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
          href="/"
        >
          Voltar para o início
        </Link>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
          GitHub Wrapped
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Ranking
        </h1>
        <p className="mt-3 leading-7 text-zinc-500">
          Wrappeds da edição atual, organizados por visualizações e reações.
        </p>
      </header>
      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="most-viewed-heading">
          <h2 className="mb-4 text-xl font-semibold" id="most-viewed-heading">
            Mais visualizados
          </h2>
          <Suspense fallback={<RankingFallback />}>
            <MostViewedResults />
          </Suspense>
        </section>
        <section aria-labelledby="most-reacted-heading">
          <h2 className="mb-4 text-xl font-semibold" id="most-reacted-heading">
            Mais reagidos
          </h2>
          <Suspense fallback={<RankingFallback />}>
            <MostReactedResults />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

function RankingFallback() {
  return (
    <p
      aria-live="polite"
      className="rounded-2xl border border-foreground/10 p-6 text-zinc-500"
      role="status"
    >
      Carregando o ranking…
    </p>
  );
}

async function MostViewedResults() {
  await io();
  const year = new Date().getUTCFullYear();
  const wrappeds = await findMostViewedWrappeds(year);

  if (wrappeds.length === 0) {
    return <EmptyRanking year={year} />;
  }

  return (
    <ol className="space-y-3">
      {wrappeds.map((wrapped, index) => (
        <li key={`${wrapped.username}-${wrapped.year}`}>
          <RankingLink
            username={wrapped.username}
            year={wrapped.year}
            index={index}
            caption={`${wrapped.views.toLocaleString("pt-BR")} visualizações`}
          >
            @{wrapped.username} · {wrapped.publicRepositories} repositórios
            públicos · {wrapped.starsReceived} estrelas acumuladas
          </RankingLink>
        </li>
      ))}
    </ol>
  );
}

async function MostReactedResults() {
  await io();
  const year = new Date().getUTCFullYear();
  const wrappeds = await findMostReactedWrappeds(year);

  if (wrappeds.length === 0) {
    return <EmptyRanking year={year} />;
  }

  return (
    <ol className="space-y-3">
      {wrappeds.map((wrapped, index) => (
        <li key={`${wrapped.username}-${wrapped.year}`}>
          <RankingLink
            username={wrapped.username}
            year={wrapped.year}
            index={index}
            caption={`${wrapped.totalReactions.toLocaleString("pt-BR")} ${wrapped.totalReactions === 1 ? "reação" : "reações"}`}
          >
            @{wrapped.username}
          </RankingLink>
        </li>
      ))}
    </ol>
  );
}

function RankingLink({
  username,
  year,
  index,
  caption,
  children,
}: {
  username: string;
  year: number;
  index: number;
  caption: string;
  children: ReactNode;
}) {
  return (
    <Link
      className="flex items-center gap-4 rounded-2xl border border-foreground/10 bg-background/60 p-5 transition-colors hover:border-violet-400/40 hover:bg-violet-500/5"
      href={`/${encodeURIComponent(username)}`}
    >
      <span className="font-mono text-lg font-bold text-violet-500">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{children}</span>
        <span className="mt-1 block text-sm text-zinc-500">
          Edição {year}
        </span>
      </span>
      <span className="shrink-0 font-mono text-xs text-zinc-500">{caption}</span>
    </Link>
  );
}

function EmptyRanking({ year }: { year: number }) {
  return (
    <p className="rounded-2xl border border-foreground/10 p-6 leading-7 text-zinc-500">
      Ainda não há Wrappeds com atividade registrada para {year}.
    </p>
  );
}
