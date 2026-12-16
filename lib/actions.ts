"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  GitHubApiError,
  GitHubRateLimitError,
  GitHubUserNotFoundError,
  fetchGitHubSnapshot,
  formatGitHubRateLimitMessage,
} from "@/lib/github";
import { calculateWrappedData } from "@/lib/metrics";
import {
  findReactionCounts,
  saveWrapped,
  saveWrappedReaction,
  WrappedRecordNotFoundError,
  type ReactionCounts,
  type ReactionKind,
} from "@/lib/supabase";
import {
  invalidateReactionCounts,
  invalidateWrappedCaches,
} from "@/lib/cache-invalidation";
import { githubProfileCacheTag } from "@/lib/cache-tags";
import { isValidGitHubUsername } from "@/lib/github-username";

export type GenerateWrappedState = {
  status: "idle" | "error";
  message: string;
};

export type ReactToWrappedState = {
  status: "idle" | "success" | "error";
  message: string;
  counts: ReactionCounts | null;
};

type WrappedFormValues = {
  username: string;
  year: number;
};

function readWrappedFormValues(formData: FormData):
  | { ok: true; values: WrappedFormValues }
  | { ok: false; message: string } {
  const rawUsername = formData.get("username");
  const rawYear = formData.get("year");

  if (typeof rawUsername !== "string" || typeof rawYear !== "string") {
    return { ok: false, message: "Informe um usuário GitHub válido." };
  }

  const username = rawUsername.trim();
  if (!isValidGitHubUsername(username)) {
    return { ok: false, message: "O nome de usuário GitHub não é válido." };
  }

  if (!/^\d{4}$/.test(rawYear)) {
    return { ok: false, message: "O ano informado não é válido." };
  }

  const year = Number(rawYear);
  if (year !== new Date().getUTCFullYear()) {
    return {
      ok: false,
      message: "Só é possível gerar ou atualizar a edição do ano atual.",
    };
  }

  return { ok: true, values: { username, year } };
}

function readReactionKind(value: FormDataEntryValue | null):
  | { ok: true; kind: ReactionKind }
  | { ok: false } {
  if (value === "fogo" || value === "palmas" || value === "uau") {
    return { ok: true, kind: value };
  }

  return { ok: false };
}

export async function gerarWrapped(
  _previousState: GenerateWrappedState,
  formData: FormData,
): Promise<GenerateWrappedState> {
  const parsed = readWrappedFormValues(formData);
  if (!parsed.ok) {
    return { status: "error", message: parsed.message };
  }

  const { username, year } = parsed.values;
  let canonicalUsername = username;

  try {
    // Force a fresh GitHub snapshot for both first generation and manual update.
    updateTag(githubProfileCacheTag(username));

    const snapshot = await fetchGitHubSnapshot(username);
    const wrapped = calculateWrappedData(
      snapshot,
      year,
      new Date().toISOString(),
    );

    await saveWrapped(snapshot.profile.login, wrapped);
    canonicalUsername = snapshot.profile.login;
    invalidateWrappedCaches(canonicalUsername, year);
  } catch (error) {
    if (error instanceof GitHubUserNotFoundError) {
      return {
        status: "error",
        message: "Não encontramos esse usuário no GitHub.",
      };
    }

    if (error instanceof GitHubRateLimitError) {
      return {
        status: "error",
        message: formatGitHubRateLimitMessage(error.rateLimit),
      };
    }

    if (error instanceof GitHubApiError && error.status === 401) {
      return {
        status: "error",
        message: "A integração com o GitHub não está disponível no momento.",
      };
    }

    console.error("Falha ao gerar ou atualizar o Wrapped.");
    return {
      status: "error",
      message: "Não foi possível salvar o Wrapped. Tente novamente mais tarde.",
    };
  }

  redirect(`/${encodeURIComponent(canonicalUsername)}`);
}

export async function reagir(
  _previousState: ReactToWrappedState,
  formData: FormData,
): Promise<ReactToWrappedState> {
  const parsed = readWrappedFormValues(formData);
  const parsedKind = readReactionKind(formData.get("kind"));

  if (!parsed.ok || !parsedKind.ok) {
    return {
      status: "error",
      message: "Não foi possível validar o Wrapped ou a reação escolhida.",
      counts: null,
    };
  }

  const { username, year } = parsed.values;

  try {
    await saveWrappedReaction(username, year, parsedKind.kind);
  } catch (error) {
    if (error instanceof WrappedRecordNotFoundError) {
      return {
        status: "error",
        message: "Este Wrapped não está disponível para receber reações.",
        counts: null,
      };
    }

    console.error("Falha ao registrar reação no Wrapped.");
    return {
      status: "error",
      message: "Não foi possível registrar sua reação. Tente novamente.",
      counts: null,
    };
  }

  invalidateReactionCounts(username, year);

  try {
    const counts = await findReactionCounts(username, year);
    return {
      status: "success",
      message: "Reação registrada. Obrigado por participar!",
      counts,
    };
  } catch {
    console.error("Reação registrada, mas a contagem não pôde ser atualizada.");
    return {
      status: "success",
      message:
        "Reação registrada, mas os totais não puderam ser atualizados agora. Recarregue a página para consultá-los.",
      counts: null,
    };
  }
}
