import { revalidateTag } from "next/cache";
import { incrementWrappedViews } from "@/lib/supabase";
import { isValidGitHubUsername } from "@/lib/github-username";
import {
  MOST_VIEWED_WRAPPEDS_TAG,
  mostViewedWrappedsYearTag,
} from "@/lib/cache-tags";

type WrappedViewRouteContext = {
  params: Promise<{ usuario: string }>;
};

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function POST(
  _request: Request,
  { params }: WrappedViewRouteContext,
) {
  const { usuario } = await params;

  if (!isValidGitHubUsername(usuario)) {
    return Response.json(
      { error: "Nome de usuário GitHub inválido." },
      { status: 400, headers: noStoreHeaders },
    );
  }

  const year = new Date().getUTCFullYear();

  try {
    const incremented = await incrementWrappedViews(usuario, year);

    if (!incremented) {
      return Response.json(
        { error: "Wrapped não encontrado para o ano de referência." },
        { status: 404, headers: noStoreHeaders },
      );
    }
  } catch {
    return Response.json(
      { error: "Não foi possível registrar a visualização." },
      { status: 500, headers: noStoreHeaders },
    );
  }

  try {
    revalidateTag(MOST_VIEWED_WRAPPEDS_TAG, { expire: 0 });
    revalidateTag(mostViewedWrappedsYearTag(year), { expire: 0 });
  } catch {
    // The view was already persisted; the ranking cache also has a short TTL.
    console.error("Falha ao invalidar o cache do ranking após uma visualização.");
  }

  return Response.json(
    { success: true },
    { status: 200, headers: noStoreHeaders },
  );
}
