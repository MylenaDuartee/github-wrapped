"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function ShareModal({ children }: { children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        router.back();
      }
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [router]);

  function closeModal() {
    router.back();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <button
        aria-label="Fechar compartilhamento"
        className="absolute inset-0 cursor-default bg-black/65 backdrop-blur-sm"
        onClick={closeModal}
        type="button"
      />
      <section
        aria-labelledby="share-title"
        aria-modal="true"
        className="relative z-10 w-full max-w-lg"
        role="dialog"
      >
        <button
          aria-label="Fechar janela de compartilhamento"
          className="absolute right-4 top-4 z-10 inline-flex size-10 items-center justify-center rounded-full border border-foreground/15 bg-background/80 text-lg font-semibold transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={closeModal}
          type="button"
        >
          <span aria-hidden="true">×</span>
        </button>
        {children}
      </section>
    </div>
  );
}
