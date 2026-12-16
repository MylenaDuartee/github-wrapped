import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WrappedShareContent } from "@/components/wrapped-share-content";
import { ShareRouteFallback } from "@/components/url-route-fallbacks";
import { isValidGitHubUsername } from "@/lib/github-username";

export default function CompartilharPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12 sm:py-16">
      <Suspense fallback={<ShareRouteFallback />}>
        <SharePageContent params={params} />
      </Suspense>
    </main>
  );
}

async function SharePageContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  if (!isValidGitHubUsername(usuario)) {
    notFound();
  }

  return <WrappedShareContent username={usuario} />;
}
