import { notFound } from "next/navigation";
import { isValidGitHubUsername } from "@/lib/github-username";

export const instant = false;

export default async function CompartilharModalPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  if (!isValidGitHubUsername(usuario)) {
    notFound();
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="share-modal-title">
      <h2 id="share-modal-title">Compartilhar Wrapped</h2>
    </div>
  );
}
