import { notFound } from "next/navigation";
import { isValidGitHubUsername } from "@/lib/github-username";

export const instant = false;

export default async function CompartilharPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  if (!isValidGitHubUsername(usuario)) {
    notFound();
  }

  return (
    <main>
      <h1>Compartilhar Wrapped</h1>
      <p>Rota completa /[usuario]/compartilhar.</p>
    </main>
  );
}
