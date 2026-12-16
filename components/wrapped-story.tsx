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
    eyebrow: "Retrato atual do perfil",
    title: "Os números registrados nesta consulta.",
  },
  linguagens: {
    eyebrow: "Linguagens nos repositórios atuais",
    title: "O código público encontrado nesta consulta.",
  },
  destaque: {
    eyebrow: "Repositório atual em destaque",
    title: "O repositório com mais estrelas agora.",
  },
  ritmo: {
    eyebrow: "Atividade pública recente",
    title: "Eventos visíveis na janela recente da API.",
  },
  resumo: {
    eyebrow: "Resumo do perfil consultado",
    title: "Um retrato dos dados disponíveis nesta consulta.",
  },
};

export async function WrappedStory({ username, story }: WrappedStoryProps) {
  const wrapped = await loadWrappedForUser(username);
  const heading = storyHeadings[story] ?? {
    eyebrow: "Dados do perfil",
    title: "Uma história dos dados atuais disponíveis no GitHub.",
  };

  return (
    <article className="flex flex-1 flex-col justify-center gap-8">
      <WrappedViewTracker username={wrapped.profile.login} year={wrapped.year} />
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
          {heading.eyebrow} · {wrapped.year}
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {heading.title}
        </h1>
        <p className="mt-4 leading-7 text-zinc-500">
          Dados públicos de @{wrapped.profile.login} consultados no GitHub.
        </p>
      </header>

      {story !== "ritmo" ? (
        <SnapshotNotice generatedAt={wrapped.generatedAt} year={wrapped.year} />
      ) : null}

      {story === "numeros" ? <NumbersStory wrapped={wrapped} /> : null}
      {story === "linguagens" ? (
        <LanguagesStory languages={wrapped.metrics.topLanguages} totalBytes={wrapped.metrics.totalLanguageBytes} />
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
    <div className="grid gap-3 sm:grid-cols-3">
      <MetricCard label="Repositórios públicos" value={metrics.publicRepositories} />
      <MetricCard label="Seguidores" value={metrics.followers} />
      <MetricCard label="Estrelas nos repositórios públicos" value={metrics.starsReceived} />
    </div>
  );
}

function LanguagesStory({
  languages,
  totalBytes,
}: {
  languages: WrappedLanguageMetric[];
  totalBytes: number;
}) {
  return (
    <DataPanel>
      <p className="mb-5 text-sm text-zinc-500">
        Linguagens ordenadas pelos bytes de código reportados pelos repositórios
        públicos no retrato salvo. A lista é agregada sobre os repositórios
        consultados, não representa linguagens usadas durante o ano de referência.
      </p>
      {languages.length > 0 ? (
        <ul className="space-y-5">
          {languages.map((language) => (
            <li key={language.name}>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <span className="font-semibold">{language.name}</span>
                <span className="font-mono text-sm text-zinc-500">
                  {formatBytes(language.bytes)}
                </span>
              </div>
              <div
                aria-label={`${language.name}: ${formatBytes(language.bytes)} de código`}
                className="h-2 overflow-hidden rounded-full bg-foreground/10"
                role="img"
              >
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                  style={{
                    width: `${Math.max(2, (language.bytes / totalBytes) * 100)}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-6 text-zinc-500">
          A GitHub API não forneceu dados de linguagens para os repositórios
          públicos deste perfil.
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
          A GitHub API não retornou repositórios públicos para este perfil.
        </p>
      </DataPanel>
    );
  }

  return (
    <DataPanel>
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
        Mais estrelas acumuladas entre os repositórios públicos consultados
      </p>
      <a
        className="mt-3 inline-flex text-xl font-bold text-violet-500 underline-offset-4 hover:underline"
        href={repository.url}
        rel="noreferrer"
        target="_blank"
      >
        {repository.fullName}
      </a>
      <p className="mt-2 leading-6 text-zinc-500">
        {repository.description ?? "O GitHub não fornece uma descrição para este repositório."}
      </p>
      <p className="mt-5 font-mono text-sm font-semibold">
        {repository.stars.toLocaleString("pt-BR")} estrelas
      </p>
    </DataPanel>
  );
}

function RhythmStory({ activity }: { activity: WrappedActivityMetric }) {
  return (
    <section className="rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-cyan-400/10 via-sky-500/10 to-emerald-400/10 p-6 sm:p-8">
      <p className="mb-5 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-300">
        Janela recente · atividade pública
      </p>
      <p className="text-2xl font-bold">
        {activity.publicEvents.toLocaleString("pt-BR")} eventos públicos retornados
      </p>
      {activity.days.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {activity.days.map(({ date, events }) => (
            <li
              className="flex items-center justify-between gap-4 border-b border-foreground/10 pb-2"
              key={date}
            >
              <time dateTime={date}>
                {new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
                  new Date(`${date}T00:00:00Z`),
                )}
              </time>
              <span className="font-mono text-sm text-zinc-500">
                {events} eventos
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-6 text-zinc-500">
          A API não retornou eventos públicos recentes para este perfil. Isso
          não significa que não houve atividade.
        </p>
      )}
      <p className="mt-5 border-t border-foreground/10 pt-4 text-xs leading-5 text-zinc-500">
        A GitHub API fornece eventos públicos de uma janela recente de até 30
        dias e no máximo 300 registros. Estes dados não representam o histórico
        completo do ano.
      </p>
    </section>
  );
}

async function SummaryStory({ wrapped }: { wrapped: WrappedData }) {
  const { metrics } = wrapped;
  const reactionCounts = await findReactionCounts(
    wrapped.profile.login,
    wrapped.year,
  );

  return (
    <div className="space-y-4">
      <NumbersStory wrapped={wrapped} />
      <DataPanel>
        <p className="font-semibold">
          {metrics.featuredRepository
            ? `Projeto em destaque: ${metrics.featuredRepository.fullName}`
            : "Nenhum repositório público foi retornado."}
        </p>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          Foram identificadas {metrics.topLanguages.length} linguagens com dados
          de código no retrato do perfil. A atividade pública recente é mostrada
          em uma story separada e não cobre o ano inteiro.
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
      <Link
        className="inline-flex min-h-11 min-w-56 items-center justify-center rounded-full border border-violet-400/40 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-500/15 focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-violet-300"
        href={`/${encodeURIComponent(wrapped.profile.login)}/compartilhar`}
      >
        Compartilhar Wrapped
      </Link>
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
    <DataPanel>
      <p className="font-mono text-2xl font-bold">
        {value.toLocaleString("pt-BR")}
      </p>
      <p className="mt-2 text-sm text-zinc-500">{label}</p>
    </DataPanel>
  );
}

function SnapshotNotice({ generatedAt, year }: { generatedAt: string; year: number }) {
  return (
    <aside className="rounded-2xl border border-violet-300/30 bg-violet-500/5 px-5 py-4">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-violet-500">
        Estado do perfil no momento da consulta
      </p>
      <p className="mt-2 text-sm leading-6 text-zinc-500">
        Os números, linguagens e repositórios abaixo são o retrato salvo em{" "}
        {formatSnapshotDate(generatedAt)}. O ano {year} é somente a referência
        desta edição; estes dados não são um histórico anual.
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
    <section className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10 p-6 sm:p-8">
      {children}
    </section>
  );
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }

  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value)} ${units[unitIndex]}`;
}
