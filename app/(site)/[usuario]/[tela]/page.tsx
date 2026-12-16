import { StoryPlayerControls } from "@/components/story-player";

export const instant = false;

export default async function TelaPage({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;

  return (
    <main>
      <h1>Tela {tela}</h1>
      <p>Wrapped de {usuario} — rota /[usuario]/[tela].</p>
      <StoryPlayerControls usuario={usuario} tela={tela} />
    </main>
  );
}
