"use client";

type SiteErrorProps = {
  reset: () => void;
};

export default function SiteError({ reset }: SiteErrorProps) {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-5 rounded-full border border-rose-400/30 bg-rose-400/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
        Não foi possível carregar
      </span>
      <h1 className="text-3xl font-bold tracking-tight">
        O GitHub Wrapped encontrou um problema.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-zinc-500">
        A consulta não pôde ser concluída agora. Tente novamente em instantes.
      </p>
      <button
        className="mt-8 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        onClick={reset}
        type="button"
      >
        Tentar novamente
      </button>
    </main>
  );
}
