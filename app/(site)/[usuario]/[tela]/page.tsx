import { notFound } from "next/navigation";
import { StoryPlayerControls } from "@/components/story-player";
import { isValidGitHubUsername } from "@/lib/github-username";

export const instant = false;

export default async function TelaPage({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;

  if (!isValidGitHubUsername(usuario)) {
    notFound();
  }

  return (
    <main>
      <h1>Tela {tela}</h1>
      <p>Wrapped de {usuario} — rota /[usuario]/[tela].</p>
      <StoryPlayerControls usuario={usuario} tela={tela} />
    </main>
  );
}
