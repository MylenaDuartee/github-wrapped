import { notFound } from "next/navigation";
import { isValidGitHubUsername } from "@/lib/github-username";

export const instant = false;

export default async function UsuarioPage({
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
      <h1>Wrapped de {usuario}</h1>
      <p>Rota dinâmica /[usuario].</p>
    </main>
  );
}
