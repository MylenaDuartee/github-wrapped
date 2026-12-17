import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import {
  findMostReactedWrappeds,
  findMostViewedWrappeds,
} from "@/lib/supabase";

type RankingAccent = "violet" | "cyan";

type RankingEntry = {
  username: string;
  year: number;
  position: number;
  count: number;
  countLabel: string;
  details?: string;
};

export default function RankingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-6 sm:py-14">
      <header className="mb-8">
        <Link
          className="mb-6 inline-flex min-h-9 items-center rounded-full border border-foreground/20 px-4 py-2 text-sm text-zinc-500 transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
          href="/"
        >
          Voltar para o início
        </Link>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
          GitHub Wrapped
        </p>
        <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
          Ranking
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-zinc-500">
          Wrappeds da edição atual, organizados por visualizações e reações.
        </p>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
        <section
          aria-labelledby="most-viewed-heading"
          className="rounded-3xl border border-violet-300/15 bg-gradient-to-br from-slate-950 via-[#17112c] to-[#101a35] p-4 shadow-xl shadow-violet-950/15 sm:p-6"
        >
          <CategoryHeading
            accent="violet"
            id="most-viewed-heading"
            title="Mais vistos"
            subtitle="A comunidade está acompanhando estes Wrappeds."
          />
          <Suspense fallback={<RankingFallback accent="violet" />}>
            <MostViewedResults />
          </Suspense>
        </section>
        <section
          aria-labelledby="most-reacted-heading"
          className="rounded-3xl border border-cyan-300/15 bg-gradient-to-br from-slate-950 via-[#101b32] to-[#101a35] p-4 shadow-xl shadow-cyan-950/15 sm:p-6"
        >
          <CategoryHeading
            accent="cyan"
            id="most-reacted-heading"
            title="Mais reagidos"
            subtitle="Os perfis que receberam mais reações."
          />
          <Suspense fallback={<RankingFallback accent="cyan" />}>
            <MostReactedResults />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

function RankingFallback({ accent }: { accent: RankingAccent }) {
  return (
    <p
      aria-live="polite"
      className={`rounded-2xl border bg-slate-950/50 p-6 text-slate-300/65 ${accent === "violet" ? "border-violet-300/15" : "border-cyan-300/15"}`}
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
    <RankingResults
      accent="violet"
      entries={wrappeds.map((wrapped, index) => ({
        username: wrapped.username,
        year: wrapped.year,
        position: index + 1,
        count: wrapped.views,
        countLabel: wrapped.views === 1 ? "visualização" : "visualizações",
        details: `${wrapped.publicRepositories.toLocaleString("pt-BR")} repositórios públicos · ${wrapped.starsReceived.toLocaleString("pt-BR")} estrelas acumuladas`,
      }))}
      emptyYear={year}
    />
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
    <RankingResults
      accent="cyan"
      entries={wrappeds.map((wrapped, index) => ({
        username: wrapped.username,
        year: wrapped.year,
        position: index + 1,
        count: wrapped.totalReactions,
        countLabel: wrapped.totalReactions === 1 ? "reação" : "reações",
      }))}
      emptyYear={year}
    />
  );
}

function CategoryHeading({
  accent,
  id,
  title,
  subtitle,
}: {
  accent: RankingAccent;
  id: string;
  title: string;
  subtitle: string;
}) {
  const colors = accent === "violet"
    ? "border-violet-300/20 bg-violet-400/10 text-violet-200"
    : "border-cyan-300/20 bg-cyan-400/10 text-cyan-200";

  return (
    <header className="mb-5 border-b border-white/10 pb-5">
      <span className={`inline-flex rounded-full border px-3 py-1 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] ${colors}`}>
        {accent === "violet" ? "Popularidade" : "Reações da comunidade"}
      </span>
      <h2 className="mt-3 text-2xl font-black tracking-tight text-white" id={id}>
        {title}
      </h2>
      <p className="mt-1 text-sm leading-6 text-slate-300/60">{subtitle}</p>
    </header>
  );
}

function RankingResults({
  accent,
  entries,
  emptyYear,
}: {
  accent: RankingAccent;
  entries: RankingEntry[];
  emptyYear: number;
}) {
  const podium = entries.slice(0, 3);
  const remaining = entries.slice(3);

  return (
    <div className="space-y-4">
      <ol aria-label="Pódio" className="grid w-full min-w-0 grid-cols-1 gap-3">
        {podium[0] ? (
          <li className="w-full min-w-0">
            <RankingCard accent={accent} entry={podium[0]} featured />
          </li>
        ) : null}
        {podium.slice(1).map((entry) => (
          <li className="w-full min-w-0" key={entry.username}>
            <RankingCard accent={accent} entry={entry} />
          </li>
        ))}
      </ol>
      {remaining.length > 0 ? (
        <ol
          aria-label="Demais posições"
          className="space-y-2"
          start={4}
        >
          {remaining.map((entry) => (
            <li key={entry.username}>
              <RankingRow accent={accent} entry={entry} />
            </li>
          ))}
        </ol>
      ) : null}
      {entries.length === 0 ? <EmptyRanking year={emptyYear} /> : null}
    </div>
  );
}

function RankingCard({
  accent,
  entry,
  featured = false,
}: {
  accent: RankingAccent;
  entry: RankingEntry;
  featured?: boolean;
}) {
  const colors = accent === "violet"
    ? "border-violet-300/20 bg-violet-400/[0.07] hover:border-violet-200/40"
    : "border-cyan-300/20 bg-cyan-400/[0.06] hover:border-cyan-200/40";

  return (
    <Link
      className={`group flex h-full w-full min-w-0 items-center gap-3 rounded-2xl border p-4 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-4 ${colors} ${featured ? "min-h-32 sm:p-5" : "min-h-28"}`}
      href={`/${encodeURIComponent(entry.username)}`}
    >
      <RankMedal position={entry.position} featured={featured} />
      <GitHubAvatar username={entry.username} size={featured ? "large" : "medium"} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-bold text-white group-hover:text-violet-100 sm:text-lg">
          @{entry.username}
        </span>
        <span className="mt-1 block text-xs text-slate-300/55">
          Edição {entry.year}
        </span>
        {entry.details ? (
          <span className="mt-2 hidden text-xs leading-5 text-slate-300/70 sm:block">
            {entry.details}
          </span>
        ) : null}
      </span>
      <span className={`w-20 shrink-0 text-right sm:w-24 ${featured ? "sm:w-32" : ""}`}>
        <span className={`block font-mono font-black leading-none tabular-nums text-white ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}>
          {entry.count.toLocaleString("pt-BR")}
        </span>
        <span className="mt-1 block max-w-20 text-[0.6rem] font-semibold uppercase leading-4 tracking-wide text-slate-300/55 sm:max-w-none sm:text-[0.65rem]">
          {entry.countLabel}
        </span>
      </span>
    </Link>
  );
}

function RankingRow({ accent, entry }: { accent: RankingAccent; entry: RankingEntry }) {
  const border = accent === "violet" ? "hover:border-violet-300/30" : "hover:border-cyan-300/30";

  return (
    <Link
      className={`group flex w-full min-w-0 items-center gap-3 rounded-xl border border-white/[0.07] bg-slate-950/35 px-3 py-3 transition-colors hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-4 sm:px-4 ${border}`}
      href={`/${encodeURIComponent(entry.username)}`}
    >
      <span className="w-7 shrink-0 text-center font-mono text-sm font-bold tabular-nums text-slate-400">
        {String(entry.position).padStart(2, "0")}
      </span>
      <GitHubAvatar username={entry.username} size="small" />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-100 group-hover:text-white">
        @{entry.username}
      </span>
      <span className="w-20 shrink-0 text-right sm:w-24">
        <span className="block font-mono text-sm font-bold tabular-nums text-white">
          {entry.count.toLocaleString("pt-BR")}
        </span>
        <span className="block text-[0.6rem] text-slate-400">{entry.countLabel}</span>
      </span>
    </Link>
  );
}

function RankMedal({ position, featured }: { position: number; featured: boolean }) {
  const medal = position === 1 ? "🥇" : position === 2 ? "🥈" : "🥉";

  return (
    <span className={`flex shrink-0 flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/50 ${featured ? "size-12 text-2xl sm:size-14" : "size-10 text-xl"}`}>
      <span aria-hidden="true">{medal}</span>
      <span className="sr-only">{position}º lugar</span>
    </span>
  );
}

function GitHubAvatar({
  username,
  size,
}: {
  username: string;
  size: "small" | "medium" | "large";
}) {
  const initials = username.slice(0, 2).toUpperCase();
  const dimensions = size === "large" ? "size-14" : size === "medium" ? "size-12" : "size-10";

  return (
    <span
      aria-label={`Avatar público de @${username}`}
      className={`relative flex shrink-0 items-end justify-end overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-500 bg-cover bg-center ${dimensions}`}
      role="img"
      style={{
        backgroundImage: `url("https://github.com/${encodeURIComponent(username)}.png?size=128"), linear-gradient(135deg, #8b5cf6, #d946ef 55%, #06b6d4)`,
      }}
    >
      <span aria-hidden="true" className="rounded-tl-lg bg-slate-950/75 px-1.5 py-0.5 text-[0.55rem] font-bold leading-none text-white">
        {initials}
      </span>
    </span>
  );
}

function EmptyRanking({ year }: { year: number }) {
  return (
    <p className="rounded-2xl border border-white/10 bg-slate-950/35 p-5 text-sm leading-7 text-slate-300/65">
      Ainda não há Wrappeds com atividade registrada para {year}.
    </p>
  );
}
