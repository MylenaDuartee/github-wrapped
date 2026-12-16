import "server-only";

export const MOST_VIEWED_WRAPPEDS_TAG = "wrapped-ranking:views";
export const MOST_REACTED_WRAPPEDS_TAG = "wrapped-ranking:reactions";

export function githubProfileCacheTag(username: string) {
  return `github-profile:${username.toLowerCase()}`;
}

export function mostViewedWrappedsYearTag(year: number) {
  return `${MOST_VIEWED_WRAPPEDS_TAG}:${year}`;
}

export function mostReactedWrappedsYearTag(year: number) {
  return `${MOST_REACTED_WRAPPEDS_TAG}:${year}`;
}

export function wrappedReactionsCacheTag(username: string, year: number) {
  return `wrapped-reactions:${username.toLowerCase()}:${year}`;
}
