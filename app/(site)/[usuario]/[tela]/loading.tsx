export default function Loading() {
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
