import Link from "next/link";
import { CopyWrappedLink } from "@/components/copy-wrapped-link";

export function WrappedShareContent({ username }: { username: string }) {
  const wrappedPath = `/${encodeURIComponent(username)}`;

  return (
    <section className="rounded-3xl border border-violet-400/25 bg-gradient-to-br from-violet-500/10 via-fuchsia-500/10 to-cyan-400/10 p-5 shadow-xl sm:p-6">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-violet-500">
        GitHub Wrapped
      </p>
      <h1
        className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
        id="share-title"
      >
        Compartilhar Wrapped
      </h1>
      <p className="mt-2 leading-7 text-zinc-500">
        Envie o link público do Wrapped de <strong>@{username}</strong> para
        outras pessoas.
      </p>

      <div className="mt-4 rounded-2xl border border-foreground/10 bg-background/60 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
          Link público
        </p>
        <p className="mt-1 break-all font-mono text-sm">{wrappedPath}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-start gap-2">
        <CopyWrappedLink path={wrappedPath} />
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-foreground/20 px-5 py-3 text-sm font-semibold transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-4"
          href={wrappedPath}
        >
          Abrir Wrapped
        </Link>
      </div>
    </section>
  );
}
