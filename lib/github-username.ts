/** Checks the public username format accepted by GitHub. */
export function isValidGitHubUsername(username: string) {
  return /^(?!-)(?!.*--)[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(
    username,
  );
}
