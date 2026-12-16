"use client";

import { useState } from "react";

export function CopyWrappedLink({ path }: { path: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function handleCopy() {
    try {
      const publicUrl = new URL(path, window.location.origin).toString();
      await navigator.clipboard.writeText(publicUrl);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <button
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
        onClick={handleCopy}
        type="button"
      >
        Copiar link público
      </button>
      <p
        aria-live="polite"
        className={`mt-2 min-h-5 text-sm ${status === "copied" ? "text-emerald-600" : status === "error" ? "text-rose-500" : "text-transparent"}`}
        role="status"
      >
        {status === "copied"
          ? "Link copiado!"
          : status === "error"
            ? "Não foi possível copiar. Tente novamente."
            : ""}
      </p>
    </div>
  );
}
