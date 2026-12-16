import "server-only";

import { updateTag } from "next/cache";
import {
  MOST_VIEWED_WRAPPEDS_TAG,
  githubProfileCacheTag,
  mostViewedWrappedsYearTag,
  wrappedReactionsCacheTag,
} from "@/lib/cache-tags";

/** Call from a Server Action after a Wrapped write succeeds. */
export function invalidateWrappedCaches(username: string, year: number) {
  updateTag(githubProfileCacheTag(username));
  updateTag(MOST_VIEWED_WRAPPEDS_TAG);
  updateTag(mostViewedWrappedsYearTag(year));
  updateTag(wrappedReactionsCacheTag(username, year));
}

/** Call from a Server Action after a reaction has been persisted. */
export function invalidateReactionCounts(username: string, year: number) {
  updateTag(wrappedReactionsCacheTag(username, year));
}
