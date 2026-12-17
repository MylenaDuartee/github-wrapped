import { loadWrappedForUser } from "@/lib/wrapped-data";
import Link from "next/link";
import type { ReactNode } from "react";
import type {
  WrappedActivityMetric,
  WrappedData,
  WrappedLanguageMetric,
} from "@/lib/metrics";
import { ReactionControls } from "@/components/reaction-controls";
import { WrappedGenerationForm } from "@/components/wrapped-generation-form";
import { findReactionCounts } from "@/lib/supabase";
import { WrappedViewTracker } from "@/components/wrapped-view-tracker";

type WrappedStoryProps = {
  username: string;
  story: string;
};

const storyHeadings: Record<string, { eyebrow: string; title: string }> = {
  numeros: {
    eyebrow: "Visão geral",
    title: "Números do perfil.",
  },
  linguagens: {
    eyebrow: "Linguagens em destaque",
    title: "Linguagens em destaque.",
  },
  destaque: {
    eyebrow: "Projeto em destaque",
    title: "Repositório em destaque.",
  },
  ritmo: {
    eyebrow: "Atividade pública recente",
    title: "Atividade recente no GitHub.",
  },
  resumo: {
    eyebrow: "Resumo do perfil",
    title: "Resumo do perfil.",
  },
};

export async function WrappedStory({ username, story }: WrappedStoryProps) {
  const wrapped = await loadWrappedForUser(username);
  const heading = storyHeadings[story] ?? {
    eyebrow: "Perfil",
    title: "Uma história deste perfil no GitHub.",
  };

  return (
    <article className="flex flex-1 flex-col justify-center gap-6 py-2 sm:gap-8">
      <WrappedViewTracker username={wrapped.profile.login} year={wrapped.year} />
      <header className="space-y-4">
        <p className="inline-flex rounded-full border border-violet-300/20 bg-violet-500/10 px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-violet-300">
          {heading.eyebrow} <span className="mx-2 text-slate-500">·</span> {wrapped.year}
        </p>
        <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
          {heading.title}
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-300/70 sm:text-base sm:leading-7">
          GitHub de @{wrapped.profile.login}.
        </p>
      </header>

      {story !== "ritmo" ? (
        <SnapshotNotice generatedAt={wrapped.generatedAt} year={wrapped.year} />
      ) : null}

      {story === "numeros" ? <NumbersStory wrapped={wrapped} /> : null}
      {story === "linguagens" ? (
        <LanguagesStory
          languages={wrapped.metrics.primaryLanguages}
          repositoryCount={wrapped.metrics.languageRepositoryCount}
          username={wrapped.profile.login}
        />
      ) : null}
      {story === "destaque" ? (
        <FeaturedRepositoryStory wrapped={wrapped} />
      ) : null}
      {story === "ritmo" ? (
        <RhythmStory activity={wrapped.metrics.activity} />
      ) : null}
      {story === "resumo" ? <SummaryStory wrapped={wrapped} /> : null}

      {!storyHeadings[story] ? (
        <DataPanel>
          <p>Esta tela não corresponde a uma das cinco stories do Wrapped.</p>
        </DataPanel>
      ) : null}
    </article>
  );
}

function NumbersStory({ wrapped }: { wrapped: WrappedData }) {
  const { metrics } = wrapped;

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <MetricCard label="Repositórios públicos" value={metrics.publicRepositories} />
      <MetricCard label="Seguidores" value={metrics.followers} />
      <MetricCard label="Estrelas nos repositórios públicos" value={metrics.starsReceived} />
    </div>
  );
}

function LanguagesStory({
  languages,
  repositoryCount,
  username,
}: {
  languages?: WrappedLanguageMetric[];
  repositoryCount?: number;
  username: string;
}) {
  if (!languages || repositoryCount === undefined) {
    return (
      <DataPanel>
        <p className="text-sm leading-6 text-slate-300/75">
          Esta edição foi gerada em um formato anterior. Atualize os dados no resumo para ver as linguagens principais por repositório.
        </p>
        <Link
          className="mt-4 inline-flex min-h-10 items-center rounded-full border border-violet-300/25 px-4 text-sm font-semibold text-violet-100 transition-colors hover:bg-violet-400/10"
          href={`/${encodeURIComponent(username)}/resumo`}
        >
          Ir para atualização
        </Link>
      </DataPanel>
    );
  }

  return (
    <DataPanel>
      <p className="mb-7 max-w-2xl text-sm leading-6 text-slate-300/70">
        Linguagem principal em cada repositório público consultado. A proporção considera os {repositoryCount.toLocaleString("pt-BR")} repositórios.
      </p>
      {languages.length > 0 ? (
        <ul className="space-y-3">
          {languages.map((language, index) => (
            <li
              className={`rounded-2xl border p-4 sm:p-5 ${index === 0 ? "border-violet-300/30 bg-gradient-to-r from-violet-500/15 to-cyan-500/10" : "border-white/10 bg-slate-950/35"}`}
              key={language.name}
            >
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <span className={`font-semibold ${index === 0 ? "text-lg text-white sm:text-xl" : "text-slate-100"}`}>
                  {language.name}
                </span>
                <span className="font-mono text-sm tabular-nums text-slate-300/75">
                  {language.repositoryCount.toLocaleString("pt-BR")} {language.repositoryCount === 1 ? "repositório" : "repositórios"} · {(language.proportion * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%
                </span>
              </div>
              <div
                aria-label={`${language.name}: ${language.repositoryCount} repositórios, ${(language.proportion * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`}
                className="h-3 overflow-hidden rounded-full bg-white/10"
                role="img"
              >
                <span
                  className={`block h-full rounded-full bg-gradient-to-r ${index === 0 ? "from-violet-400 via-fuchsia-400 to-cyan-300" : "from-violet-600 to-cyan-500"}`}
                  style={{ width: `${Math.max(2, language.proportion * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-6 text-slate-300/70">
          Nenhum repositório público consultado informou uma linguagem principal.
        </p>
      )}
    </DataPanel>
  );
}
function FeaturedRepositoryStory({ wrapped }: { wrapped: WrappedData }) {
  const repository = wrapped.metrics.featuredRepository;

  if (!repository) {
    return (
      <DataPanel>
        <p className="text-zinc-500">
          Nenhum repositório público foi encontrado nesta consulta.
        </p>
      </DataPanel>
    );
  }

  return (
    <DataPanel>
      <p className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cyan-200">
        Projeto com mais estrelas
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="min-w-0">
          <a
            className="inline-flex break-all text-2xl font-black tracking-tight text-white underline decoration-violet-400/50 decoration-2 underline-offset-8 transition-colors hover:text-cyan-200 sm:text-3xl"
            href={repository.url}
            rel="noreferrer"
            target="_blank"
          >
            {repository.fullName}
          </a>
          <p className="mt-5 max-w-xl leading-7 text-slate-300/75">
            {repository.description ?? "Sem descrição informada."}
          </p>
        </div>
        <div className="min-w-36 rounded-2xl border border-amber-200/15 bg-gradient-to-br from-amber-300/10 to-violet-400/10 p-5 sm:text-center">
          <span aria-hidden="true" className="text-2xl">★</span>
          <p className="mt-2 font-mono text-4xl font-black tabular-nums text-white">
            {repository.stars.toLocaleString("pt-BR")}
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-300/70">
            estrelas
          </p>
        </div>
      </div>
    </DataPanel>
  );
}

function RhythmStory({ activity }: { activity: WrappedActivityMetric }) {
  const weekdayLabels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const weekdayCounts = Array.from({ length: 7 }, () => 0);

  for (const { date, events } of activity.days) {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    weekdayCounts[weekday] += events;
  }

  const busiestWeekdayCount = Math.max(0, ...weekdayCounts);
  const busiestDay = activity.days.reduce<(typeof activity.days)[number] | null>(
    (current, day) => (!current || day.events > current.events ? day : current),
    null,
  );

  return (
    <section className="overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-slate-950 via-[#101a35] to-[#17102f] p-5 text-slate-100 shadow-xl shadow-cyan-950/20 sm:p-8">
      <p className="mb-5 inline-flex rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-cyan-200">
        Janela recente · atividade pública
      </p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-5xl font-black leading-none tracking-tight tabular-nums text-white sm:text-6xl">
            {activity.publicEvents.toLocaleString("pt-BR")}
          </p>
          <p className="mt-3 text-sm font-medium text-slate-300/75">
            eventos públicos recentes
          </p>
        </div>
        {busiestDay ? (
          <div className="rounded-2xl border border-violet-200/15 bg-violet-400/10 px-4 py-3 sm:min-w-44">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-violet-200/75">
              Dia com mais eventos
            </p>
            <p className="mt-1 font-semibold text-white">
              {new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "numeric", month: "short" }).format(
                new Date(`${busiestDay.date}T00:00:00Z`),
              )}
            </p>
            <p className="font-mono text-xs tabular-nums text-slate-300/70">
              {busiestDay.events.toLocaleString("pt-BR")} eventos
            </p>
          </div>
        ) : null}
      </div>
      {activity.busiestWeekdays === undefined || activity.busiestTimeRanges === undefined ? (
        <p className="mt-5 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4 text-sm leading-6 text-amber-100/80">
          Esta edição foi gerada em um formato anterior. Atualize os dados no resumo para ver os picos de atividade em UTC.
        </p>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <ActivityPeakCard
            title="Dia da semana com mais eventos · UTC"
            empty={activity.publicEvents === 0}
            values={activity.busiestWeekdays.map(({ weekday, events }) => ({
              label: weekdayLabels[weekday],
              events,
            }))}
          />
          <ActivityPeakCard
            title="Faixa horária com mais eventos · UTC"
            empty={activity.publicEvents === 0}
            values={activity.busiestTimeRanges.map(({ range, events }) => ({
              label: range,
              events,
            }))}
          />
        </div>
      )}
      {activity.days.length > 0 ? (
        <>
          <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-white">Atividade por dia da semana</h2>
              <span className="text-xs text-slate-300/60">horário UTC</span>
            </div>
            <ul className="grid grid-cols-4 gap-3 sm:grid-cols-7">
              {weekdayLabels.map((label, weekday) => {
                const count = weekdayCounts[weekday];
                const height = busiestWeekdayCount > 0
                  ? Math.max(6, (count / busiestWeekdayCount) * 100)
                  : 6;

                return (
                  <li
                    aria-label={`${label}: ${count.toLocaleString("pt-BR")} eventos públicos recentes`}
                    className="flex min-w-0 flex-col items-center gap-2"
                    key={label}
                  >
                    <div className="flex h-24 w-full items-end justify-center rounded-xl bg-slate-950/60 p-2 sm:h-28">
                      <span
                        aria-hidden="true"
                        className={`w-full max-w-8 rounded-t-lg bg-gradient-to-t ${count === busiestWeekdayCount && count > 0 ? "from-violet-600 via-fuchsia-500 to-cyan-300" : "from-violet-800 to-cyan-600"}`}
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-300/75">{label}</span>
                    <span className="font-mono text-[0.65rem] tabular-nums text-slate-400">
                      {count.toLocaleString("pt-BR")}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs leading-5 text-slate-400">
              Dias com mais atividade entre os eventos públicos recentes.
            </p>
          </div>
          <details className="mt-4 rounded-2xl border border-white/10 bg-slate-950/35 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-slate-200 marker:text-violet-300">
              Ver dias ativos ({activity.days.length})
            </summary>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {activity.days.map(({ date, events }) => (
                <li
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-sm"
                  key={date}
                >
                  <time className="text-slate-300/75" dateTime={date}>
                    {new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "numeric", month: "short" }).format(
                      new Date(`${date}T00:00:00Z`),
                    )}
                  </time>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {events.toLocaleString("pt-BR")} eventos
                  </span>
                </li>
              ))}
            </ul>
          </details>
        </>
      ) : (
        <p className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-300/70">
          A API não retornou eventos públicos recentes para este perfil. Isso
          não significa que não houve atividade.
        </p>
      )}
      {activity.limitReached ? (
        <p className="mt-5 rounded-xl border border-amber-300/15 bg-amber-300/5 px-4 py-3 text-xs leading-5 text-amber-100/75">
          A API retornou o máximo de 300 eventos; a janela pode estar incompleta.
        </p>
      ) : null}
      <p className="mt-5 border-t border-white/10 pt-4 text-xs leading-5 text-slate-400">
        A API mostra até 300 eventos públicos dos últimos 30 dias; isso não
        representa o ano inteiro.
      </p>
    </section>
  );
}

function ActivityPeakCard({
  title,
  values,
  empty,
}: {
  title: string;
  values: Array<{ label: string; events: number }>;
  empty: boolean;
}) {
  return (
    <div className="rounded-2xl border border-violet-200/15 bg-violet-400/[0.06] p-4">
      <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-violet-100/70">
        {title}
      </p>
      {empty ? (
        <p className="mt-3 text-sm text-slate-300/70">Sem eventos para identificar um pico.</p>
      ) : values.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {values.map(({ label, events }) => (
            <li className="flex items-baseline justify-between gap-3" key={label}>
              <span className="font-semibold capitalize text-white">{label}</span>
              <span className="shrink-0 font-mono text-sm tabular-nums text-cyan-100">
                {events.toLocaleString("pt-BR")} {events === 1 ? "evento" : "eventos"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-slate-300/70">Sem pico identificável.</p>
      )}
    </div>
  );
}

async function SummaryStory({ wrapped }: { wrapped: WrappedData }) {
  const { metrics } = wrapped;
  const reactionCounts = await findReactionCounts(
    wrapped.profile.login,
    wrapped.year,
  );

  return (
    <div className="space-y-5">
      <NumbersStory wrapped={wrapped} />
      <DataPanel>
        <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-violet-200/75">
          Em destaque
        </p>
        <p className="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl">
          {metrics.featuredRepository
            ? `Projeto em destaque: ${metrics.featuredRepository.fullName}`
            : "Nenhum repositório público foi retornado."}
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-300/70">
          {metrics.primaryLanguages
            ? `${metrics.primaryLanguages.length} linguagens em destaque nos repositórios consultados.`
            : "Atualize esta edição para ver as linguagens por repositório."} O ritmo da story anterior mostra atividade recente, não o ano inteiro.
        </p>
      </DataPanel>
      <ReactionControls
        initialCounts={reactionCounts}
        username={wrapped.profile.login}
        year={wrapped.year}
      />
      <WrappedGenerationForm
        buttonLabel="Atualizar dados do GitHub"
        username={wrapped.profile.login}
        year={wrapped.year}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Link
          className="inline-flex min-h-11 min-w-56 items-center justify-center rounded-full border border-violet-300/30 bg-gradient-to-r from-violet-500/20 to-cyan-500/15 px-5 py-3 text-sm font-semibold text-violet-100 transition-colors hover:border-violet-200/50 hover:from-violet-500/30 hover:to-cyan-500/25 focus-visible:outline-2 focus-visible:outline-offset-4"
          href={`/${encodeURIComponent(wrapped.profile.login)}/compartilhar`}
        >
          Compartilhar Wrapped
        </Link>
      </div>
      <p className="text-center">
        <Link
          className="inline-flex min-h-9 items-center px-2 text-sm text-zinc-500 underline decoration-foreground/20 underline-offset-4 transition-colors hover:text-violet-500 focus-visible:outline-2 focus-visible:outline-offset-2"
          href="/"
        >
          Nova pesquisa
        </Link>
      </p>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-violet-300/15 bg-gradient-to-br from-slate-950 via-[#19102f] to-[#0d1b36] p-5 text-slate-100 shadow-lg shadow-violet-950/20 sm:p-6">
      <span aria-hidden="true" className="absolute -right-8 -top-10 -z-10 size-28 rounded-full bg-violet-500/15 blur-3xl" />
      <p className="font-mono text-4xl font-black leading-none tracking-tight tabular-nums text-white sm:text-5xl">
        {value.toLocaleString("pt-BR")}
      </p>
      <p className="mt-4 text-[0.65rem] font-semibold uppercase leading-5 tracking-[0.12em] text-slate-300/65 sm:text-xs">
        {label}
      </p>
    </section>
  );
}

function SnapshotNotice({ generatedAt, year }: { generatedAt: string; year: number }) {
  return (
    <aside className="rounded-2xl border border-violet-300/15 bg-gradient-to-r from-violet-500/[0.08] to-cyan-500/[0.05] px-4 py-4 sm:px-5">
      <p className="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-violet-200/80">
        Perfil na consulta
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-300/70">
        Estes dados refletem o perfil em {formatSnapshotDate(generatedAt)}; não
        são um histórico do ano {year}.
      </p>
    </aside>
  );
}

function formatSnapshotDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

function DataPanel({ children }: { children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-violet-300/15 bg-gradient-to-br from-slate-950 via-[#17112c] to-[#0d1a33] p-5 text-slate-100 shadow-lg shadow-violet-950/15 sm:p-7">
      {children}
    </section>
  );
}
