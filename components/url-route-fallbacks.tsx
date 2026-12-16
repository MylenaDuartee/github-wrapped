export function StoryRouteFallback() {
  return (
    <main
      aria-label="Carregando história"
      aria-live="polite"
      className="flex flex-1 flex-col justify-between gap-8"
      role="status"
    >
      <div className="space-y-5">
        <div className="h-4 w-28 animate-pulse rounded-full bg-violet-400/30" />
        <div className="h-10 w-3/4 animate-pulse rounded-xl bg-foreground/10" />
        <div className="h-5 w-full animate-pulse rounded-lg bg-foreground/10" />
        <div className="h-5 w-2/3 animate-pulse rounded-lg bg-foreground/10" />
        <div className="mt-8 h-40 animate-pulse rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10" />
      </div>
      <span className="text-sm font-medium text-zinc-500">
        Preparando esta história do seu Wrapped…
      </span>
    </main>
  );
}

export function ShareRouteFallback() {
  return (
    <section
      aria-label="Preparando compartilhamento"
      aria-live="polite"
      className="rounded-3xl border border-violet-400/25 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10 p-5 shadow-xl sm:p-6"
      role="status"
    >
      <div className="h-3 w-28 animate-pulse rounded-full bg-violet-400/30" />
      <div className="mt-4 h-8 w-3/4 animate-pulse rounded-lg bg-foreground/10" />
      <div className="mt-3 h-5 w-full animate-pulse rounded-lg bg-foreground/10" />
      <div className="mt-5 h-16 animate-pulse rounded-2xl bg-background/60" />
      <div className="mt-4 h-11 w-40 animate-pulse rounded-full bg-foreground/10" />
    </section>
  );
}
