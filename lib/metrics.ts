import "server-only";

import type { GitHubSnapshot } from "@/lib/github";

export type WrappedLanguageMetric = {
  name: string;
  bytes: number;
};

export type WrappedRepositoryMetric = {
  name: string;
  fullName: string;
  url: string;
  description: string | null;
  stars: number;
};

export type WrappedActivityMetric = {
  publicEvents: number;
  days: Array<{ date: string; events: number }>;
  windowDays: 30;
  maxEvents: 300;
  limitReached: boolean;
};

export type WrappedData = {
  profile: {
    login: string;
    name: string | null;
    avatarUrl: string | null;
    profileUrl: string;
  };
  year: number;
  generatedAt: string;
  metrics: {
    publicRepositories: number;
    followers: number;
    starsReceived: number;
    totalLanguageBytes: number;
    topLanguages: WrappedLanguageMetric[];
    featuredRepository: WrappedRepositoryMetric | null;
    activity: WrappedActivityMetric;
  };
};

export function calculateWrappedData(
  snapshot: GitHubSnapshot,
  year: number,
  generatedAt: string,
): WrappedData {
  const languageBytes = new Map<string, number>();

  for (const repositoryLanguages of snapshot.languagesByRepository) {
    for (const [language, bytes] of Object.entries(repositoryLanguages)) {
      languageBytes.set(language, (languageBytes.get(language) ?? 0) + bytes);
    }
  }

  const topLanguages = [...languageBytes.entries()]
    .map(([name, bytes]) => ({ name, bytes }))
    .sort((left, right) => right.bytes - left.bytes || left.name.localeCompare(right.name))
    .slice(0, 5);

  const featuredRepository = snapshot.repositories.reduce<WrappedRepositoryMetric | null>(
    (featured, repository) => {
      if (!featured || repository.stars > featured.stars) {
        return {
          name: repository.name,
          fullName: repository.fullName,
          url: repository.url,
          description: repository.description,
          stars: repository.stars,
        };
      }

      return featured;
    },
    null,
  );

  const eventCounts = new Map<string, number>();

  for (const event of snapshot.publicEvents) {
    const date = event.createdAt.slice(0, 10);
    eventCounts.set(date, (eventCounts.get(date) ?? 0) + 1);
  }

  const days = [...eventCounts.entries()]
    .map(([date, events]) => ({ date, events }))
    .sort((left, right) => left.date.localeCompare(right.date));

  return {
    profile: {
      login: snapshot.profile.login,
      name: snapshot.profile.name,
      avatarUrl: snapshot.profile.avatarUrl,
      profileUrl: snapshot.profile.profileUrl,
    },
    year,
    generatedAt,
    metrics: {
      publicRepositories: snapshot.profile.publicRepos,
      followers: snapshot.profile.followers,
      starsReceived: snapshot.repositories.reduce(
        (total, repository) => total + repository.stars,
        0,
      ),
      totalLanguageBytes: [...languageBytes.values()].reduce(
        (total, bytes) => total + bytes,
        0,
      ),
      topLanguages,
      featuredRepository,
      activity: {
        publicEvents: snapshot.publicEvents.length,
        days,
        windowDays: 30,
        maxEvents: 300,
        limitReached: snapshot.publicEvents.length === 300,
      },
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/** Validates the JSONB payload before it is used by a Server Component. */
export function isWrappedData(value: unknown): value is WrappedData {
  if (!isRecord(value) || !isRecord(value.profile) || !isRecord(value.metrics)) {
    return false;
  }

  const profile = value.profile;
  const metrics = value.metrics;
  const activity = metrics.activity;

  return (
    typeof profile.login === "string" &&
    (typeof profile.name === "string" || profile.name === null) &&
    (typeof profile.avatarUrl === "string" || profile.avatarUrl === null) &&
    typeof profile.profileUrl === "string" &&
    isNonNegativeNumber(value.year) &&
    typeof value.generatedAt === "string" &&
    isNonNegativeNumber(metrics.publicRepositories) &&
    isNonNegativeNumber(metrics.followers) &&
    isNonNegativeNumber(metrics.starsReceived) &&
    isNonNegativeNumber(metrics.totalLanguageBytes) &&
    Array.isArray(metrics.topLanguages) &&
    metrics.topLanguages.every(
      (language) =>
        isRecord(language) &&
        typeof language.name === "string" &&
        isNonNegativeNumber(language.bytes),
    ) &&
    (metrics.featuredRepository === null ||
      (isRecord(metrics.featuredRepository) &&
        typeof metrics.featuredRepository.name === "string" &&
        typeof metrics.featuredRepository.fullName === "string" &&
        typeof metrics.featuredRepository.url === "string" &&
        (typeof metrics.featuredRepository.description === "string" ||
          metrics.featuredRepository.description === null) &&
        isNonNegativeNumber(metrics.featuredRepository.stars))) &&
    isRecord(activity) &&
    isNonNegativeNumber(activity.publicEvents) &&
    Array.isArray(activity.days) &&
    activity.days.every(
      (day) =>
        isRecord(day) &&
        typeof day.date === "string" &&
        isNonNegativeNumber(day.events),
    ) &&
    activity.windowDays === 30 &&
    activity.maxEvents === 300 &&
    typeof activity.limitReached === "boolean"
  );
}
