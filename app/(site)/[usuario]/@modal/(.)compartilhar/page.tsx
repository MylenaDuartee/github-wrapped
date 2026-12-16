import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ShareModal } from "@/components/share-modal";
import { ShareRouteFallback } from "@/components/url-route-fallbacks";
import { WrappedShareContent } from "@/components/wrapped-share-content";
import { isValidGitHubUsername } from "@/lib/github-username";

export default function CompartilharModalPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <ShareModal>
      <Suspense fallback={<ShareRouteFallback />}>
        <ShareModalContent params={params} />
      </Suspense>
    </ShareModal>
  );
}

async function ShareModalContent({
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
