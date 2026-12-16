import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StoryPlayerControls } from "@/components/story-player";
import { StoryRouteFallback } from "@/components/url-route-fallbacks";
import { WrappedStory } from "@/components/wrapped-story";
import { isValidGitHubUsername } from "@/lib/github-username";

export default function TelaPage({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  return (
    <Suspense fallback={<StoryRouteFallback />}>
      <StoryPageContent params={params} />
    </Suspense>
  );
}

async function StoryPageContent({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;

  if (!isValidGitHubUsername(usuario)) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col">
      <WrappedStory
        username={usuario}
        story={tela}
      />
      <StoryPlayerControls usuario={usuario} tela={tela} />
    </main>
  );
}
