import "server-only";

import { updateTag } from "next/cache";
import {
  MOST_VIEWED_WRAPPEDS_TAG,
  githubProfileCacheTag,
  mostViewedWrappedsYearTag,
} from "@/lib/cache-tags";

/** Call from a future Server Action after a Wrapped write succeeds. */
export function invalidateWrappedCaches(username: string, year: number) {
  updateTag(githubProfileCacheTag(username));
  updateTag(MOST_VIEWED_WRAPPEDS_TAG);
  updateTag(mostViewedWrappedsYearTag(year));
}
