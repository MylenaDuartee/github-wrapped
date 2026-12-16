import "server-only";

import { io } from "next/cache";
import { notFound } from "next/navigation";
import { fetchGitHubSnapshot, GitHubUserNotFoundError } from "@/lib/github";
import { calculateWrappedData } from "@/lib/metrics";
import { findWrapped, saveWrapped } from "@/lib/supabase";
import { isValidGitHubUsername } from "@/lib/github-username";

/** Loads the saved Wrapped or creates it from public GitHub data on the server. */
export async function loadWrappedForUser(username: string) {
  if (!isValidGitHubUsername(username)) {
    notFound();
  }

  await io();
  const year = new Date().getUTCFullYear();
  const stored = await findWrapped(username, year);

  if (stored) {
    return stored;
  }

  let snapshot;

  try {
    snapshot = await fetchGitHubSnapshot(username);
  } catch (error) {
    if (error instanceof GitHubUserNotFoundError) {
      notFound();
    }

    throw error;
  }

  const wrapped = calculateWrappedData(
    snapshot,
    year,
    new Date().toISOString(),
  );

  await saveWrapped(snapshot.profile.login, wrapped);

  return wrapped;
}
