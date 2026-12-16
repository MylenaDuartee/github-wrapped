import { io } from "next/cache";

type WrappedStoryProps = {
  username: string;
  story: string;
};

const storyContent: Record<
  string,
  { eyebrow: string; title: string; description: string; dataNote: string }
> = {
  numeros: {
    eyebrow: "Seu ano em números",
    title: "As marcas que você deixou no GitHub.",
    description: "Uma visão geral da atividade pública de @USER em YEAR.",
    dataNote: "Contribuições, repositórios e estrelas serão apresentados aqui.",
  },
  linguagens: {
    eyebrow: "Seu jeito de programar",
    title: "As linguagens que acompanharam seu ano.",
    description: "Uma leitura das linguagens presentes nos seus projetos.",
    dataNote: "As linguagens mais usadas serão apresentadas aqui.",
  },
  destaque: {
    eyebrow: "Um projeto em evidência",
    title: "O repositório que se destacou.",
    description: "Um olhar sobre os projetos públicos do seu perfil.",
    dataNote: "Seu repositório destaque e suas estrelas serão apresentados aqui.",
  },
  ritmo: {
    eyebrow: "Seu ritmo de atividade",
    title: "Cada projeto tem seu próprio compasso.",
    description: "Uma visão da atividade pública recente no GitHub.",
    dataNote: "A atividade dos eventos disponíveis será apresentada aqui.",
  },
  resumo: {
    eyebrow: "Tudo em uma história",
    title: "Este foi o seu ano no GitHub.",
    description: "Os momentos principais da retrospectiva reunidos em uma tela.",
    dataNote: "Seu resumo estará pronto quando os dados do perfil forem carregados.",
  },
};

export async function WrappedStory({ username, story }: WrappedStoryProps) {
  await io();
  const year = new Date().getFullYear();
  const content = storyContent[story] ?? {
    eyebrow: "Sua retrospectiva",
    title: "Uma história do seu ano no GitHub.",
    description: `Uma visão da atividade pública de @${username} em ${year}.`,
    dataNote: "Os dados desta história serão apresentados aqui.",
  };

  const description = content.description
    .replace("@USER", `@${username}`)
    .replace("YEAR", String(year));

  return (
    <article className="flex flex-1 flex-col justify-center gap-8">
      <header>
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
          {content.eyebrow} · {year}
        </p>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {content.title}
        </h1>
        <p className="mt-4 leading-7 text-zinc-500">{description}</p>
      </header>
      <section
        aria-label="Dados da retrospectiva"
        className="rounded-3xl border border-violet-400/20 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10 p-6 sm:p-8"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Dados da retrospectiva
        </p>
        <p className="mt-3 text-lg font-medium">{content.dataNote}</p>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          A conexão com os dados do GitHub será adicionada em uma etapa futura.
        </p>
      </section>
    </article>
  );
}
