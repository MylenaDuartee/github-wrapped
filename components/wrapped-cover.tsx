import Image from "next/image";
import Link from "next/link";
import { loadWrappedForUser } from "@/lib/wrapped-data";
import { WrappedViewTracker } from "@/components/wrapped-view-tracker";

export function WrappedCoverFallback({ username }: { username?: string }) {
  return (
    <section
      aria-label="Preparando capa do Wrapped"
      aria-live="polite"
      className="rounded-[2rem] border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/10 to-cyan-400/15 p-7 sm:p-10"
      role="status"
    >
      <div className="h-4 w-36 animate-pulse rounded-full bg-violet-400/30" />
      <div className="mt-8 flex items-center gap-6">
        <div className="size-24 animate-pulse rounded-full bg-foreground/10" />
        <div className="flex-1 space-y-3">
          <div className="h-4 w-32 animate-pulse rounded-lg bg-foreground/10" />
          {username ? (
            <p className="text-2xl font-bold tracking-tight">@{username}</p>
          ) : (
            <div className="h-7 w-40 animate-pulse rounded-lg bg-foreground/10" />
          )}
          <div className="h-4 w-48 animate-pulse rounded-lg bg-foreground/10" />
        </div>
      </div>
    </section>
  );
}

type WrappedCoverProps = {
  username: string;
};

export async function WrappedCover({ username }: WrappedCoverProps) {
  const wrapped = await loadWrappedForUser(username);
  const { profile, year, metrics } = wrapped;
  const initials = profile.login.slice(0, 2).toUpperCase();

  return (
    <article className="overflow-hidden rounded-[2rem] border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/10 to-cyan-400/15 p-7 shadow-sm sm:p-10">
      <WrappedViewTracker username={profile.login} year={year} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
          GitHub Wrapped · {year}
        </p>
        <Link
          className="inline-flex min-h-9 shrink-0 items-center rounded-full border border-foreground/20 px-4 py-2 text-sm text-zinc-500 transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
          href="/"
        >
          Nova pesquisa
        </Link>
      </div>
      <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        {profile.avatarUrl ? (
          <Image
            alt={`Avatar de ${profile.login}`}
            className="size-24 shrink-0 rounded-full border-4 border-background/80 object-cover shadow-lg"
            height={96}
            src={profile.avatarUrl}
            width={96}
          />
        ) : (
          <div
            aria-label={`Avatar de ${profile.login} indisponível`}
            className="flex size-24 shrink-0 items-center justify-center rounded-full border-4 border-background/80 bg-gradient-to-br from-violet-500 to-cyan-500 text-2xl font-bold text-white shadow-lg"
            role="img"
          >
            {initials}
          </div>
        )}
        <div>
          <p className="text-sm font-medium text-zinc-500">
            Perfil consultado
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            {profile.name ?? `@${profile.login}`}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">@{profile.login}</p>
          <p className="mt-3 max-w-xl leading-7 text-zinc-500">
            Uma edição de referência de {year}, com um retrato do perfil e da
            atividade pública recente.
          </p>
        </div>
      </div>
      <div className="mt-8 rounded-2xl border border-violet-300/30 bg-background/60 p-4 sm:p-5">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-violet-500">
          Retrato do perfil no momento da consulta
        </p>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Seguidores, repositórios, estrelas e demais dados de perfil refletem
          o estado registrado em {formatSnapshotDate(wrapped.generatedAt)}. Eles
          não são um histórico anual de {year}.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <CoverStat label="Repositórios públicos" value={metrics.publicRepositories} />
        <CoverStat label="Seguidores" value={metrics.followers} />
        <CoverStat label="Estrelas nos repositórios públicos" value={metrics.starsReceived} />
      </div>
      <Link
        className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        href={`/${encodeURIComponent(profile.login)}/numeros`}
      >
        Começar
      </Link>
    </article>
  );
}

function formatSnapshotDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

function CoverStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-foreground/10 bg-background/40 px-4 py-3">
      <p className="font-mono text-lg font-semibold">
        {value.toLocaleString("pt-BR")}
      </p>
      <p className="mt-1 text-xs text-zinc-500">{label}</p>
    </div>
  );
}
