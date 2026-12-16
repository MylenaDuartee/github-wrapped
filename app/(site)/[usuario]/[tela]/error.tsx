"use client";

import { useEffect } from "react";
import Link from "next/link";

type StoryErrorProps = {
  error: unknown;
  reset: () => void;
};

export default function StoryError({ error, reset }: StoryErrorProps) {
  const digest =
    error instanceof Error
      ? (error as Error & { digest?: string }).digest
      : undefined;

  useEffect(() => {
    console.error("Falha inesperada ao carregar uma história do Wrapped:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-5 rounded-full border border-rose-400/30 bg-rose-400/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
        Não foi possível carregar
      </span>
      <h1 className="text-3xl font-bold tracking-tight">
        Esta história encontrou um problema.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-zinc-500">
        A falha foi registrada. Você pode tentar carregar a história novamente
        ou voltar para o início.
      </p>
      {digest ? (
        <p className="mt-3 font-mono text-xs text-zinc-500">
          Referência: {digest}
        </p>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
          onClick={reset}
          type="button"
        >
          Tentar novamente
        </button>
        <Link
          className="rounded-full border border-foreground/20 px-5 py-3 text-sm font-semibold transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-4"
          href="/"
        >
          Voltar para o início
        </Link>
      </div>
    </main>
  );
}
