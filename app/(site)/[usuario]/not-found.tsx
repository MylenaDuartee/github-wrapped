import Link from "next/link";

export default function UsuarioNotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <span className="mb-5 rounded-full border border-violet-400/30 bg-violet-400/10 px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-violet-500">
        Perfil não encontrado
      </span>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Não encontramos um perfil válido para este endereço.
      </h1>
      <p className="mt-4 max-w-lg leading-7 text-zinc-500">
        Confira o nome de usuário do GitHub e tente novamente. Ele deve ter até
        39 caracteres e usar apenas letras, números e hífens.
      </p>
      <Link
        className="mt-8 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        href="/"
      >
        Voltar para o início
      </Link>
    </main>
  );
}
