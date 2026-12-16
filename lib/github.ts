import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { githubProfileCacheTag } from "@/lib/cache-tags";

const GITHUB_API = "https://api.github.com";
const API_VERSION = "2026-03-10";
const PER_PAGE = 100;
const MAX_PUBLIC_EVENTS = 300;

export class GitHubApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

export class GitHubUserNotFoundError extends Error {
  constructor() {
    super("O perfil não foi encontrado na GitHub API.");
    this.name = "GitHubUserNotFoundError";
  }
}

export type GitHubRateLimitKind = "primary" | "secondary";

export type GitHubRateLimitMetadata = {
  kind: GitHubRateLimitKind;
  resource: string | null;
  limit: number | null;
  remaining: number | null;
  resetAt: string | null;
  retryAfterSeconds: number | null;
  retryAt: string | null;
};

export class GitHubRateLimitError extends GitHubApiError {
  constructor(
    readonly rateLimit: GitHubRateLimitMetadata = {
      kind: "secondary",
      resource: null,
      limit: null,
      remaining: null,
      resetAt: null,
      retryAfterSeconds: 60,
      retryAt: new Date(Date.now() + 60_000).toISOString(),
    },
    status?: number,
  ) {
    super(
      "A coleta foi interrompida por um limite de requisições da GitHub API.",
      status,
    );
    this.name = "GitHubRateLimitError";
  }
}

function readPositiveIntegerHeader(headers: Headers, name: string) {
  const value = headers.get(name);
  if (!value || !/^\d+$/.test(value)) return null;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
}

function readResetAt(headers: Headers) {
  const epochSeconds = readPositiveIntegerHeader(headers, "x-ratelimit-reset");
  if (epochSeconds === null) return null;

  const date = new Date(epochSeconds * 1000);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function readRetryAfter(headers: Headers, now: number) {
  const value = headers.get("retry-after")?.trim();
  if (!value) return null;

  if (/^\d+(?:\.\d+)?$/.test(value)) {
    const seconds = Number(value);
    if (!Number.isFinite(seconds) || seconds < 0) return null;
    const retryAt = new Date(now + seconds * 1000);
    if (Number.isNaN(retryAt.getTime())) return null;

    return {
      seconds: Math.ceil(seconds),
      retryAt: retryAt.toISOString(),
    };
  }

  const date = Date.parse(value);
  if (!Number.isFinite(date)) return null;

  return {
    seconds: Math.max(0, Math.ceil((date - now) / 1000)),
    retryAt: new Date(date).toISOString(),
  };
}

function laterDate(...dates: Array<string | null>) {
  const validDates = dates
    .filter((date): date is string => date !== null)
    .map((date) => Date.parse(date))
    .filter(Number.isFinite);

  return validDates.length > 0
    ? new Date(Math.max(...validDates)).toISOString()
    : null;
}

function formatApproximateWait(milliseconds: number) {
  const minutes = Math.max(1, Math.ceil(milliseconds / 60_000));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours === 0) {
    return `aproximadamente ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
  }

  if (remainingMinutes === 0) {
    return `aproximadamente ${hours} ${hours === 1 ? "hora" : "horas"}`;
  }

  return `aproximadamente ${hours} h e ${remainingMinutes} min`;
}

/** Formats safe, user-facing guidance without exposing raw response headers. */
export function formatGitHubRateLimitMessage(
  metadata: GitHubRateLimitMetadata,
  now = Date.now(),
) {
  const kindMessage =
    metadata.kind === "primary"
      ? "A cota horária do GitHub foi atingida."
      : "O GitHub aplicou uma pausa temporária por excesso de requisições.";
  const retryAt = metadata.retryAt ? Date.parse(metadata.retryAt) : Number.NaN;

  if (Number.isFinite(retryAt) && retryAt > now) {
    const localTime = new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Fortaleza",
    }).format(new Date(retryAt));

    return `${kindMessage} Tente novamente em ${formatApproximateWait(retryAt - now)} (após ${localTime}, horário de Fortaleza).`;
  }

  if (metadata.kind === "secondary") {
    return `${kindMessage} Aguarde pelo menos 1 minuto antes de tentar novamente; se o bloqueio persistir, aumente o intervalo de espera.`;
  }

  if (metadata.resetAt) {
    return `${kindMessage} O horário estimado de renovação já passou; aguarde 1 minuto e tente novamente.`;
  }

  return `${kindMessage} Aguarde a renovação da cota antes de tentar novamente.`;
}

export type GitHubProfileSnapshot = {
  login: string;
  name: string | null;
  avatarUrl: string | null;
  profileUrl: string;
  followers: number;
  publicRepos: number;
};

export type GitHubRepositorySnapshot = {
  name: string;
  fullName: string;
  url: string;
  description: string | null;
  stars: number;
  language: string | null;
  size: number;
};

export type GitHubSnapshot = {
  profile: GitHubProfileSnapshot;
  repositories: GitHubRepositorySnapshot[];
  languagesByRepository: Array<Record<string, number>>;
  publicEvents: Array<{ createdAt: string }>;
};

type JsonResponse<T> = {
  data: T;
  headers: Headers;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNumber(value: unknown, field: string) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new GitHubApiError(`A GitHub API retornou um campo inválido: ${field}.`);
  }

  return value;
}

async function requestJson<T>(path: string): Promise<JsonResponse<T>> {
  const headers = new Headers({
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": API_VERSION,
    "User-Agent": "github-wrapped",
  });
  const token = process.env.GITHUB_TOKEN?.trim();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${GITHUB_API}${path}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new GitHubApiError(
      "Não foi possível conectar à GitHub API. Tente novamente mais tarde.",
    );
  }

  if (!response.ok) {
    const rateLimitRemaining = response.headers.get("x-ratelimit-remaining");
    const retryAfterHeader = response.headers.get("retry-after");
    const retryAfter = readRetryAfter(response.headers, Date.now());
    let secondaryRateLimit = false;

    if (
      response.status === 403 &&
      rateLimitRemaining !== "0" &&
      retryAfterHeader === null
    ) {
      const errorBody: unknown = await response
        .clone()
        .json()
        .catch(() => null);
      secondaryRateLimit =
        isRecord(errorBody) &&
        typeof errorBody.message === "string" &&
        /rate limit|abuse detection/i.test(errorBody.message);
    }

    const isRateLimited =
      response.status === 429 ||
      (response.status === 403 &&
        (rateLimitRemaining === "0" ||
          retryAfterHeader !== null ||
          secondaryRateLimit));

    if (isRateLimited) {
      const kind = rateLimitRemaining === "0" ? "primary" : "secondary";
      const resetAt = readResetAt(response.headers);
      let retryAt = laterDate(
        kind === "primary" ? resetAt : null,
        retryAfter?.retryAt ?? null,
      );
      let retryAfterSeconds = retryAfter?.seconds ?? null;

      if (!retryAt && kind === "secondary") {
        retryAfterSeconds = 60;
        retryAt = new Date(Date.now() + 60_000).toISOString();
      }

      throw new GitHubRateLimitError(
        {
          kind,
          resource: response.headers.get("x-ratelimit-resource"),
          limit: readPositiveIntegerHeader(response.headers, "x-ratelimit-limit"),
          remaining: readPositiveIntegerHeader(
            response.headers,
            "x-ratelimit-remaining",
          ),
          resetAt,
          retryAfterSeconds,
          retryAt,
        },
        response.status,
      );
    }

    if (response.status === 401) {
      throw new GitHubApiError(
        "A GitHub API rejeitou GITHUB_TOKEN. Confira a configuração no servidor.",
        401,
      );
    }

    throw new GitHubApiError(
      `A GitHub API respondeu com HTTP ${response.status}.`,
      response.status,
    );
  }

  try {
    return { data: (await response.json()) as T, headers: response.headers };
  } catch {
    throw new GitHubApiError("A GitHub API retornou uma resposta inválida.");
  }
}

function validateProfile(value: unknown): GitHubProfileSnapshot {
  if (!isRecord(value)) {
    throw new GitHubApiError("A GitHub API retornou um perfil inválido.");
  }

  const { login, name, avatar_url: rawAvatarUrl, html_url: profileUrl } = value;

  if (
    typeof login !== "string" ||
    (name !== null && typeof name !== "string") ||
    (rawAvatarUrl !== null && typeof rawAvatarUrl !== "string") ||
    typeof profileUrl !== "string"
  ) {
    throw new GitHubApiError("A GitHub API retornou campos de perfil inválidos.");
  }

  let avatarUrl: string | null = null;

  if (typeof rawAvatarUrl === "string") {
    try {
      const parsedAvatarUrl = new URL(rawAvatarUrl);
      if (
        parsedAvatarUrl.protocol === "https:" &&
        parsedAvatarUrl.hostname === "avatars.githubusercontent.com"
      ) {
        avatarUrl = parsedAvatarUrl.href;
      }
    } catch {
      avatarUrl = null;
    }
  }

  return {
    login,
    name,
    avatarUrl,
    profileUrl,
    followers: readNumber(value.followers, "followers"),
    publicRepos: readNumber(value.public_repos, "public_repos"),
  };
}

function validateRepositories(value: unknown): GitHubRepositorySnapshot[] {
  if (!Array.isArray(value)) {
    throw new GitHubApiError("A GitHub API retornou uma lista de repositórios inválida.");
  }

  return value.flatMap((item) => {
    if (!isRecord(item)) {
      throw new GitHubApiError("A GitHub API retornou um repositório inválido.");
    }

    if (typeof item.private !== "boolean") {
      throw new GitHubApiError("A GitHub API não informou a visibilidade do repositório.");
    }

    // The server token must never cause private repositories to enter the Wrapped.
    if (item.private) {
      return [];
    }

    const {
      name,
      full_name: fullName,
      html_url: url,
      description,
      stargazers_count: stars,
      language,
      size,
    } = item;

    if (
      typeof name !== "string" ||
      typeof fullName !== "string" ||
      typeof url !== "string" ||
      (description !== null && typeof description !== "string") ||
      (language !== null && typeof language !== "string")
    ) {
      throw new GitHubApiError("A GitHub API retornou campos de repositório inválidos.");
    }

    return [{
      name,
      fullName,
      url,
      description,
      stars: readNumber(stars, "stargazers_count"),
      language,
      size: readNumber(size, "size"),
    }];
  });
}

function validateLanguages(value: unknown): Record<string, number> {
  if (!isRecord(value)) {
    throw new GitHubApiError("A GitHub API retornou dados de linguagens inválidos.");
  }

  return Object.fromEntries(
    Object.entries(value).map(([language, bytes]) => [
      language,
      readNumber(bytes, `languages.${language}`),
    ]),
  );
}

function validateEvents(value: unknown): Array<{ createdAt: string }> {
  if (!Array.isArray(value)) {
    throw new GitHubApiError("A GitHub API retornou uma lista de eventos inválida.");
  }

  return value.map((item) => {
    if (
      !isRecord(item) ||
      typeof item.created_at !== "string" ||
      Number.isNaN(Date.parse(item.created_at))
    ) {
      throw new GitHubApiError("A GitHub API retornou um evento inválido.");
    }

    return { createdAt: item.created_at };
  });
}

function hasNextPage(linkHeader: string | null) {
  return Boolean(
    linkHeader
      ?.split(",")
      .some((link) => /rel="?next"?/i.test(link)),
  );
}

async function fetchUserProfile(username: string) {
  try {
    const result = await requestJson<unknown>(
      `/users/${encodeURIComponent(username)}`,
    );
    return validateProfile(result.data);
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 404) {
      throw new GitHubUserNotFoundError();
    }

    throw error;
  }
}

async function fetchUserRepositories(username: string) {
  const repositories: GitHubRepositorySnapshot[] = [];

  for (let page = 1; ; page += 1) {
    const result = await requestJson<unknown>(
      `/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=${PER_PAGE}&page=${page}`,
    );
    repositories.push(...validateRepositories(result.data));

    if (!hasNextPage(result.headers.get("link"))) {
      return repositories;
    }
  }
}

async function mapWithConcurrency<T, R>(
  values: T[],
  concurrency: number,
  callback: (value: T) => Promise<R>,
) {
  const results = new Array<R>(values.length);
  let nextIndex = 0;
  let firstError: unknown;

  const workers = Array.from(
    { length: Math.min(concurrency, values.length) },
    async () => {
      while (nextIndex < values.length && firstError === undefined) {
        const index = nextIndex;
        nextIndex += 1;

        try {
          results[index] = await callback(values[index]);
        } catch (error) {
          firstError = error;
        }
      }
    },
  );

  await Promise.all(workers);

  if (firstError !== undefined) {
    throw firstError;
  }

  return results;
}

async function fetchRepositoryLanguages(
  username: string,
  repositories: GitHubRepositorySnapshot[],
) {
  // Empty repositories cannot contain language bytes, so they need no lookup.
  // Keep repositories with language=null: the languages endpoint remains the
  // source of truth for the exact byte totals.
  const repositoriesWithLanguage = repositories.filter(
    (repository) => repository.size > 0,
  );

  return mapWithConcurrency(repositoriesWithLanguage, 4, async (repository) => {
    const [owner, name] = repository.fullName.split("/");

    if (!owner || !name) {
      throw new GitHubApiError("A GitHub API retornou o nome completo de repositório inválido.");
    }

    const result = await requestJson<unknown>(
      `/repos/${encodeURIComponent(owner || username)}/${encodeURIComponent(name)}/languages`,
    );

    return validateLanguages(result.data);
  });
}

async function fetchRecentPublicEvents(username: string) {
  const events: Array<{ createdAt: string }> = [];
  const maxPages = MAX_PUBLIC_EVENTS / PER_PAGE;

  for (let page = 1; page <= maxPages; page += 1) {
    const result = await requestJson<unknown>(
      `/users/${encodeURIComponent(username)}/events/public?per_page=${PER_PAGE}&page=${page}`,
    );
    const pageEvents = validateEvents(result.data);
    events.push(...pageEvents);

    if (pageEvents.length < PER_PAGE) {
      break;
    }
  }

  return events.slice(0, MAX_PUBLIC_EVENTS);
}

/** Fetches and validates public GitHub data before it enters the cache. */
async function fetchGitHubSnapshotUncached(
  username: string,
): Promise<GitHubSnapshot> {
  const profile = await fetchUserProfile(username);
  const [repositories, publicEvents] = await Promise.all([
    fetchUserRepositories(profile.login),
    fetchRecentPublicEvents(profile.login),
  ]);
  const languagesByRepository = await fetchRepositoryLanguages(
    profile.login,
    repositories,
  );

  return { profile, repositories, languagesByRepository, publicEvents };
}

type CachedGitHubSnapshot =
  | { status: "ok"; snapshot: GitHubSnapshot }
  | { status: "not-found" }
  | { status: "rate-limit"; rateLimit: GitHubRateLimitMetadata }
  | { status: "unauthorized" }
  | { status: "unavailable" };

/** Caches only the validated public snapshot, never the token or raw responses. */
async function getCachedGitHubSnapshot(
  username: string,
): Promise<CachedGitHubSnapshot> {
  "use cache";

  cacheTag(githubProfileCacheTag(username));

  try {
    const snapshot = await fetchGitHubSnapshotUncached(username);
    cacheLife({ stale: 30, revalidate: 300, expire: 3600 });
    return { status: "ok", snapshot };
  } catch (error) {
    if (error instanceof GitHubUserNotFoundError) {
      // Keep negative results brief so a newly created account appears quickly.
      cacheLife({ stale: 1, revalidate: 5, expire: 30 });
      return { status: "not-found" };
    }

    if (error instanceof GitHubRateLimitError) {
      cacheLife({ stale: 1, revalidate: 5, expire: 10 });
      return { status: "rate-limit", rateLimit: error.rateLimit };
    }

    if (error instanceof GitHubApiError && error.status === 401) {
      cacheLife({ stale: 1, revalidate: 5, expire: 10 });
      return { status: "unauthorized" };
    }

    if (error instanceof GitHubApiError) {
      cacheLife({ stale: 1, revalidate: 5, expire: 10 });
      return { status: "unavailable" };
    }

    throw error;
  }
}

/** Fetches only public GitHub data. No raw API response is returned to the UI. */
export async function fetchGitHubSnapshot(
  username: string,
): Promise<GitHubSnapshot> {
  const result = await getCachedGitHubSnapshot(username.toLowerCase());

  if (result.status === "not-found") {
    // Recreate expected errors outside the cache serialization boundary.
    throw new GitHubUserNotFoundError();
  }

  if (result.status === "rate-limit") {
    throw new GitHubRateLimitError(result.rateLimit);
  }

  if (result.status === "unauthorized") {
    throw new GitHubApiError(
      "A GitHub API rejeitou GITHUB_TOKEN. Confira a configuração no servidor.",
      401,
    );
  }

  if (result.status === "unavailable") {
    throw new GitHubApiError(
      "A GitHub API não respondeu como esperado. Tente novamente mais tarde.",
    );
  }

  return result.snapshot;
}
