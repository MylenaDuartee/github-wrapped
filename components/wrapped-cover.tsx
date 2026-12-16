import { io } from "next/cache";

type WrappedCoverProps = {
  username: string;
};

export function WrappedCoverFallback({ username }: WrappedCoverProps) {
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
          <p className="text-2xl font-bold tracking-tight">@{username}</p>
          <div className="h-4 w-48 animate-pulse rounded-lg bg-foreground/10" />
        </div>
      </div>
    </section>
  );
}

export async function WrappedCover({ username }: WrappedCoverProps) {
  await io();
  const year = new Date().getFullYear();
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <article className="overflow-hidden rounded-[2rem] border border-violet-400/20 bg-gradient-to-br from-violet-500/15 via-fuchsia-500/10 to-cyan-400/15 p-7 shadow-sm sm:p-10">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
        GitHub Wrapped · {year}
      </p>
      <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
        <div
          aria-label={`Avatar ilustrativo de ${username}`}
          className="flex size-24 shrink-0 items-center justify-center rounded-full border-4 border-background/80 bg-gradient-to-br from-violet-500 to-cyan-500 text-2xl font-bold text-white shadow-lg"
          role="img"
        >
          {initials}
        </div>
        <div>
          <p className="text-sm font-medium text-zinc-500">
            Uma retrospectiva de
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            @{username}
          </h1>
          <p className="mt-3 max-w-xl leading-7 text-zinc-500">
            Um ano de código, projetos e descobertas reunido em histórias.
          </p>
        </div>
      </div>
      <div className="mt-8 border-t border-foreground/10 pt-5">
        <span className="font-mono text-sm font-semibold text-zinc-500">
          {year} · Retrospectiva anual
        </span>
      </div>
    </article>
  );
}
