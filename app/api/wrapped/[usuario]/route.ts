import { findWrapped, SupabaseWrappedDataError } from "@/lib/supabase";
import { isValidGitHubUsername } from "@/lib/github-username";

type WrappedRouteContext = {
  params: Promise<{ usuario: string }>;
};

const noStoreHeaders = { "Cache-Control": "no-store" };

export async function GET(
  _request: Request,
  { params }: WrappedRouteContext,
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
    const wrapped = await findWrapped(usuario, year);

    if (!wrapped) {
      return Response.json(
        { error: "Wrapped não encontrado para o ano de referência." },
        { status: 404, headers: noStoreHeaders },
      );
    }

    return Response.json(wrapped, { headers: noStoreHeaders });
  } catch (error) {
    if (!(error instanceof SupabaseWrappedDataError)) {
      console.error("Falha inesperada ao consultar o Wrapped pela API.");
    }

    return Response.json(
      { error: "Não foi possível consultar o Wrapped." },
      { status: 500, headers: noStoreHeaders },
    );
  }
}
