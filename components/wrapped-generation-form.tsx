"use client";

import { useActionState } from "react";
import {
  gerarWrapped,
  type GenerateWrappedState,
} from "@/lib/actions";

type WrappedGenerationFormProps = {
  year: number;
  username?: string;
  buttonLabel?: string;
};

const initialState: GenerateWrappedState = {
  status: "idle",
  message: "",
};

export function WrappedGenerationForm({
  year,
  username,
  buttonLabel,
}: WrappedGenerationFormProps) {
  const [state, formAction, pending] = useActionState(
    gerarWrapped,
    initialState,
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      {username ? (
        <input name="username" type="hidden" value={username} />
      ) : (
        <div>
          <label
            className="mb-2 block text-sm font-semibold"
            htmlFor="github-username"
          >
            Nome de usuário do GitHub
          </label>
          <input
            autoCapitalize="none"
            autoComplete="username"
            className="w-full rounded-xl border border-foreground/15 bg-background px-4 py-3 outline-none transition focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/30"
            id="github-username"
            maxLength={39}
            minLength={1}
            name="username"
            placeholder="ex.: octocat"
            required
            spellCheck={false}
            type="text"
          />
        </div>
      )}
      <input name="year" type="hidden" value={year} />
      <button
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending
          ? "Buscando dados no GitHub…"
          : username
            ? buttonLabel ?? "Atualizar dados do GitHub"
            : "Gerar meu Wrapped"}
      </button>
      {state.message ? (
        <p
          aria-live={state.status === "error" ? "assertive" : "polite"}
          className={
            state.status === "error"
              ? "text-sm leading-6 text-rose-500"
              : "text-sm leading-6 text-emerald-600"
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
