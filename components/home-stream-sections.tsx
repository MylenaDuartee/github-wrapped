import { connection } from "next/server";
import Link from "next/link";
import { WrappedGenerationForm } from "@/components/wrapped-generation-form";
import { findMostViewedWrappeds } from "@/lib/supabase";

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
  const year = new Date().getUTCFullYear();

  return (
    <section className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10 p-6 sm:p-8">
      <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
        Edição do ano {year}
      </p>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Um retrato do seu GitHub, contado em histórias.
      </h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-500">
        Reuniremos dados atuais do perfil e atividade pública recente em uma
        experiência visual para compartilhar.
      </p>
      <WrappedGenerationForm year={year} />
    </section>
  );
}

export async function PopularWrappedsSection() {
  await connection();
  const year = new Date().getUTCFullYear();
  const wrappeds = await findMostViewedWrappeds(year);

  return (
    <section className="rounded-3xl border border-foreground/10 bg-foreground/[0.03] p-6 sm:p-8">
      <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-cyan-600">
        Em destaque
      </p>
      <h2 className="text-xl font-semibold tracking-tight">
        Wrappeds populares
      </h2>
      {wrappeds.length > 0 ? (
        <ol className="mt-5 space-y-3">
          {wrappeds.slice(0, 5).map((wrapped, index) => (
            <li key={`${wrapped.username}-${wrapped.year}`}>
              <Link
                className="flex items-center gap-4 rounded-2xl border border-foreground/10 bg-background/50 p-4 transition-colors hover:border-cyan-400/40 hover:bg-cyan-400/5"
                href={`/${encodeURIComponent(wrapped.username)}`}
              >
                <span className="font-mono font-bold text-cyan-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {wrapped.name ?? `@${wrapped.username}`}
                  </span>
                  <span className="block text-sm text-zinc-500">
                    @{wrapped.username}
                  </span>
                </span>
                <span className="font-mono text-xs text-zinc-500">
                  {wrapped.views.toLocaleString("pt-BR")} views
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Ainda não há Wrappeds populares nesta edição.
        </p>
      )}
      <Link
        className="mt-5 inline-flex text-sm font-semibold text-violet-500 underline-offset-4 hover:underline"
        href="/ranking"
      >
        Ver os dois rankings
      </Link>
    </section>
  );
}
