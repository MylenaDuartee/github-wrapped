import "server-only";

import type {
  GitHubRepositorySnapshot,
  GitHubSnapshot,
} from "@/lib/github";

export type WrappedLanguageMetric = {
  name: string;
  repositoryCount: number;
  proportion: number;
};

/** Previous JSONB format, accepted only to keep existing Wrapped records readable. */
export type LegacyWrappedLanguageMetric = {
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

export type WrappedWeekdayPeak = { weekday: number; events: number };
export type WrappedTimeRange = "madrugada" | "manhã" | "tarde" | "noite";
export type WrappedTimeRangePeak = { range: WrappedTimeRange; events: number };

export type WrappedActivityMetric = {
  publicEvents: number;
  days: Array<{ date: string; events: number }>;
  /** Absent only in records generated with the previous JSONB format. */
  busiestWeekdays?: WrappedWeekdayPeak[];
  /** Absent only in records generated with the previous JSONB format. */
  busiestTimeRanges?: WrappedTimeRangePeak[];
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
    /** New primary-language format. Missing in old records until refreshed. */
    primaryLanguages?: WrappedLanguageMetric[];
    languageRepositoryCount?: number;
    /** Legacy byte totals retained for reading existing JSONB only. */
    totalLanguageBytes?: number;
    topLanguages?: LegacyWrappedLanguageMetric[];
    featuredRepository: WrappedRepositoryMetric | null;
    activity: WrappedActivityMetric;
  };
};

export function calculatePrimaryLanguages(
  repositories: Pick<GitHubRepositorySnapshot, "language">[],
): { languages: WrappedLanguageMetric[]; repositoryCount: number } {
  const counts = new Map<string, number>();

  for (const repository of repositories) {
    if (repository.language) {
      counts.set(repository.language, (counts.get(repository.language) ?? 0) + 1);
    }
  }

  const languages = [...counts.entries()]
    .map(([name, repositoryCount]) => ({
      name,
      repositoryCount,
      proportion: repositories.length > 0 ? repositoryCount / repositories.length : 0,
    }))
    .sort(
      (left, right) =>
        right.repositoryCount - left.repositoryCount || left.name.localeCompare(right.name),
    )
    .slice(0, 5);

  return { languages, repositoryCount: repositories.length };
}

const TIME_RANGES: Array<{ range: WrappedTimeRange; start: number; end: number }> = [
  { range: "madrugada", start: 0, end: 6 },
  { range: "manhã", start: 6, end: 12 },
  { range: "tarde", start: 12, end: 18 },
  { range: "noite", start: 18, end: 24 },
];

export function calculateActivityMetrics(
  events: Array<{ createdAt: string }>,
): Pick<WrappedActivityMetric, "publicEvents" | "days" | "busiestWeekdays" | "busiestTimeRanges" | "limitReached"> {
  const weekdayCounts = Array.from({ length: 7 }, () => 0);
  const timeRangeCounts = TIME_RANGES.map(() => 0);
  const dailyCounts = new Map<string, number>();

  for (const event of events) {
    const timestamp = new Date(event.createdAt);
    if (Number.isNaN(timestamp.getTime())) continue;

    const date = timestamp.toISOString().slice(0, 10);
    const weekday = timestamp.getUTCDay();
    const hour = timestamp.getUTCHours();
    const rangeIndex = TIME_RANGES.findIndex(
      ({ start, end }) => hour >= start && hour < end,
    );

    dailyCounts.set(date, (dailyCounts.get(date) ?? 0) + 1);
    weekdayCounts[weekday] += 1;
    if (rangeIndex >= 0) timeRangeCounts[rangeIndex] += 1;
  }

  const peakWeekdayCount = Math.max(0, ...weekdayCounts);
  const peakTimeRangeCount = Math.max(0, ...timeRangeCounts);
  const busiestWeekdays = peakWeekdayCount > 0
    ? weekdayCounts.flatMap((count, weekday) =>
        count === peakWeekdayCount ? [{ weekday, events: count }] : [],
      )
    : [];
  const busiestTimeRanges = peakTimeRangeCount > 0
    ? TIME_RANGES.flatMap(({ range }, index) =>
        timeRangeCounts[index] === peakTimeRangeCount
          ? [{ range, events: timeRangeCounts[index] }]
          : [],
      )
    : [];
  const days = [...dailyCounts.entries()]
    .map(([date, count]) => ({ date, events: count }))
    .sort((left, right) => left.date.localeCompare(right.date));

  return {
    publicEvents: events.length,
    days,
    busiestWeekdays,
    busiestTimeRanges,
    limitReached: events.length === 300,
  };
}

export function calculateWrappedData(
  snapshot: GitHubSnapshot,
  year: number,
  generatedAt: string,
): WrappedData {
  const { languages: primaryLanguages, repositoryCount: languageRepositoryCount } =
    calculatePrimaryLanguages(snapshot.repositories);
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
  const activity = calculateActivityMetrics(snapshot.publicEvents);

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
      primaryLanguages,
      languageRepositoryCount,
      featuredRepository,
      activity: {
        ...activity,
        windowDays: 30,
        maxEvents: 300,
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

function isValidPrimaryLanguages(value: unknown): value is WrappedLanguageMetric[] {
  return Array.isArray(value) && value.every(
    (language) =>
      isRecord(language) &&
      typeof language.name === "string" &&
      isNonNegativeNumber(language.repositoryCount) &&
      typeof language.proportion === "number" &&
      Number.isFinite(language.proportion) &&
      language.proportion >= 0 &&
      language.proportion <= 1,
  );
}

function isValidLegacyLanguages(value: unknown): value is LegacyWrappedLanguageMetric[] {
  return Array.isArray(value) && value.every(
    (language) =>
      isRecord(language) &&
      typeof language.name === "string" &&
      isNonNegativeNumber(language.bytes),
  );
}

/** Validates current and previous JSONB payloads without rejecting old saved Wrappeds. */
export function isWrappedData(value: unknown): value is WrappedData {
  if (!isRecord(value) || !isRecord(value.profile) || !isRecord(value.metrics)) {
    return false;
  }

  const profile = value.profile;
  const metrics = value.metrics;
  const activity = metrics.activity;
  const hasCurrentLanguages =
    isValidPrimaryLanguages(metrics.primaryLanguages) &&
    isNonNegativeNumber(metrics.languageRepositoryCount);
  const hasLegacyLanguages =
    isNonNegativeNumber(metrics.totalLanguageBytes) &&
    isValidLegacyLanguages(metrics.topLanguages);
  const validWeekdayPeaks = !isRecord(activity) ? false : (
    activity.busiestWeekdays === undefined ||
    (Array.isArray(activity.busiestWeekdays) && activity.busiestWeekdays.every(
      (peak) => isRecord(peak) && Number.isInteger(peak.weekday) &&
        Number(peak.weekday) >= 0 && Number(peak.weekday) <= 6 &&
        isNonNegativeNumber(peak.events),
    ))
  );
  const validTimeRangePeaks = !isRecord(activity) ? false : (
    activity.busiestTimeRanges === undefined ||
    (Array.isArray(activity.busiestTimeRanges) && activity.busiestTimeRanges.every(
      (peak) => isRecord(peak) &&
        ["madrugada", "manhã", "tarde", "noite"].includes(String(peak.range)) &&
        isNonNegativeNumber(peak.events),
    ))
  );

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
    (hasCurrentLanguages || hasLegacyLanguages) &&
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
    validWeekdayPeaks &&
    validTimeRangePeaks &&
    activity.windowDays === 30 &&
    activity.maxEvents === 300 &&
    typeof activity.limitReached === "boolean"
  );
}
