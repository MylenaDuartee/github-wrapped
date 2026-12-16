import { connection } from "next/server";

export function HomeSectionFallback({
  label,
  lines = 2,
}: {
  label: string;
  lines?: number;
}) {
  return (
    <section
      aria-label={`Carregando ${label}`}
      aria-live="polite"
      className="rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-6"
      role="status"
    >
      <div className="mb-5 h-4 w-32 animate-pulse rounded-full bg-violet-400/30" />
      <div className="mb-4 h-7 w-2/3 animate-pulse rounded-lg bg-foreground/10" />
      <div className="space-y-3">
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            className="h-4 animate-pulse rounded-md bg-foreground/10"
            style={{ width: index === lines - 1 ? "62%" : "92%" }}
          />
        ))}
      </div>
    </section>
  );
}

export async function HomeIntroductionSection() {
  await connection();

  return (
    <section className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10 p-6 sm:p-8">
      <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
        Sua retrospectiva anual
      </p>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Seu ano no GitHub, contado em histórias.
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-500">
        Reuniremos seus números, linguagens e momentos de destaque em uma
        experiência visual para compartilhar.
      </p>
    </section>
  );
}

export async function PopularWrappedsSection() {
  await connection();

  return (
    <section className="rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-6 sm:p-8">
      <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-600">
        Em destaque
      </p>
      <h2 className="text-xl font-semibold tracking-tight">
        Wrappeds populares
      </h2>
      <p className="mt-2 text-sm leading-6 text-zinc-500">
        As retrospectivas mais vistas aparecerão aqui.
      </p>
    </section>
  );
}
