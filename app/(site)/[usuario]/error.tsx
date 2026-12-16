"use client";

import { useEffect } from "react";
import Link from "next/link";

type UsuarioErrorProps = {
  error: unknown;
  reset: () => void;
};

export default function UsuarioError({ error, reset }: UsuarioErrorProps) {
  useEffect(() => {
    console.error("Falha ao carregar ou persistir o Wrapped:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-5 rounded-full border border-rose-400/30 bg-rose-400/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
        Falha ao carregar o Wrapped
      </span>
      <h1 className="text-3xl font-bold tracking-tight">
        Não foi possível carregar os dados deste perfil.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-zinc-500">
        A GitHub API ou o banco de dados não respondeu como esperado. Se a cota
        da API foi atingida durante a coleta, nenhuma métrica parcial foi salva.
        Aguarde ou configure GITHUB_TOKEN no servidor e tente novamente.
      </p>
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
