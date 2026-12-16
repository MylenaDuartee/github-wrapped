"use client";

import { useEffect, useRef } from "react";

/** Records one Wrapped view after its saved data is available. */
export function WrappedViewTracker({
  username,
  year,
}: {
  username: string;
  year: number;
}) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;

    const sessionKey = `github-wrapped:view:${username.toLowerCase()}:${year}`;
    let canDeduplicate = true;

    try {
      const previousView = window.sessionStorage.getItem(sessionKey);
      if (previousView === "recorded") return;
      if (previousView?.startsWith("pending:")) {
        const startedAt = Number(previousView.slice("pending:".length));
        if (Number.isFinite(startedAt) && Date.now() - startedAt < 30_000) {
          return;
        }
      }
      window.sessionStorage.setItem(sessionKey, `pending:${Date.now()}`);
    } catch {
      canDeduplicate = false;
    }

    void fetch(`/api/wrapped/${encodeURIComponent(username)}/view`, {
      method: "POST",
    })
      .then((response) => {
        if (!response.ok) {
          if (canDeduplicate) {
            try {
              window.sessionStorage.removeItem(sessionKey);
            } catch {
              // Storage can be unavailable in restricted browser contexts.
            }
          }
          console.error("Não foi possível registrar a visualização do Wrapped.");
          return;
        }

        if (canDeduplicate) {
          try {
            window.sessionStorage.setItem(sessionKey, "recorded");
          } catch {
            // The recorded view remains valid even if session storage fails.
          }
        }
      })
      .catch(() => {
        if (canDeduplicate) {
          try {
            window.sessionStorage.removeItem(sessionKey);
          } catch {
            // Storage can be unavailable in restricted browser contexts.
          }
        }
        console.error("Não foi possível registrar a visualização do Wrapped.");
      });
  }, [username, year]);

  return null;
}
