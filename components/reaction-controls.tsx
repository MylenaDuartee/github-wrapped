"use client";

import { useActionState } from "react";
import {
  reagir,
  type ReactToWrappedState,
} from "@/lib/actions";
import type { ReactionCounts, ReactionKind } from "@/lib/supabase";

type ReactionControlsProps = {
  username: string;
  year: number;
  initialCounts: ReactionCounts;
};

const reactions: Array<{
  kind: ReactionKind;
  label: string;
  emoji: string;
}> = [
  { kind: "fogo", label: "Fogo", emoji: "🔥" },
  { kind: "palmas", label: "Palmas", emoji: "👏" },
  { kind: "uau", label: "Uau", emoji: "😮" },
];

export function ReactionControls({
  username,
  year,
  initialCounts,
}: ReactionControlsProps) {
  const initialState: ReactToWrappedState = {
    status: "idle",
    message: "",
    counts: initialCounts,
  };
  const [state, formAction, pending] = useActionState(reagir, initialState);
  const counts = state.counts ?? initialCounts;

  return (
    <section
      aria-label="Reações a este Wrapped"
      className="rounded-3xl border border-fuchsia-400/20 bg-gradient-to-br from-fuchsia-500/10 via-violet-500/10 to-cyan-400/10 p-6 sm:p-8"
    >
      <h2 className="text-lg font-semibold">O que você achou deste Wrapped?</h2>
      <form action={formAction} className="mt-5 flex flex-wrap gap-3">
        <input name="username" type="hidden" value={username} />
        <input name="year" type="hidden" value={year} />
        {reactions.map(({ kind, label, emoji }) => (
          <button
            aria-label={`${label}: ${counts[kind]} reações`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-foreground/15 bg-background/70 px-4 py-2 text-sm font-semibold transition-colors hover:border-violet-400/50 hover:bg-violet-500/10 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-50"
            disabled={pending}
            key={kind}
            name="kind"
            type="submit"
            value={kind}
          >
            <span aria-hidden="true">{emoji}</span>
            <span>{label}</span>
            <span className="font-mono text-xs text-zinc-500">
              {counts[kind].toLocaleString("pt-BR")}
            </span>
          </button>
        ))}
      </form>
      <p
        aria-live={state.status === "error" ? "assertive" : "polite"}
        className={`mt-4 min-h-6 text-sm leading-6 ${state.status === "error" ? "text-rose-500" : state.status === "success" ? "text-emerald-600" : "text-zinc-500"}`}
        role={state.status === "error" ? "alert" : "status"}
      >
        {pending ? "Registrando sua reação…" : state.message}
      </p>
    </section>
  );
}
