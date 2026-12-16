import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  WrappedCover,
  WrappedCoverFallback,
} from "@/components/wrapped-cover";
import { isValidGitHubUsername } from "@/lib/github-username";

export default function UsuarioPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <Suspense fallback={<WrappedCoverFallback />}>
        <UsuarioCover params={params} />
      </Suspense>
    </main>
  );
}

async function UsuarioCover({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;

  if (!isValidGitHubUsername(usuario)) {
    notFound();
  }

  return <WrappedCover username={usuario} />;
}
