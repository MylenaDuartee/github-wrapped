"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import styles from "./story-player.module.css";

const STORY_SLUGS = ["numeros", "linguagens", "destaque", "ritmo", "resumo"];
const AUTO_ADVANCE_SECONDS = 5;
const AUTO_ADVANCE_MS = AUTO_ADVANCE_SECONDS * 1000;

type StoryPlayerContextValue = {
  activeStory: string;
  setActiveStory: (story: string) => void;
};

const StoryPlayerContext = createContext<StoryPlayerContextValue | null>(null);

function useStoryPlayer() {
  const context = useContext(StoryPlayerContext);

  if (!context) {
    throw new Error("Os controles de histórias precisam estar dentro do player.");
  }

  return context;
}

function getStoryHref(usuario: string, tela: string) {
  return `/${encodeURIComponent(usuario)}/${tela}`;
}

export function StoryPlayerShell({
  children,
  initialStory,
}: {
  children: ReactNode;
  initialStory: string;
}) {
  const [activeStory, setActiveStory] = useState(initialStory);
  const activeIndex = Math.max(STORY_SLUGS.indexOf(activeStory), 0);

  return (
    <StoryPlayerContext.Provider value={{ activeStory, setActiveStory }}>
      <section
        aria-label="Player de histórias"
        className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-8"
      >
        <header className="mb-8 space-y-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            GitHub Wrapped
          </p>
          <div
            aria-label={`História ${activeIndex + 1} de ${STORY_SLUGS.length}`}
            aria-valuemax={STORY_SLUGS.length}
            aria-valuemin={1}
            aria-valuenow={activeIndex + 1}
            className="flex gap-2"
            role="progressbar"
          >
            {STORY_SLUGS.map((story, index) => {
              const state =
                index < activeIndex
                  ? "complete"
                  : index === activeIndex
                    ? "active"
                    : "upcoming";

              return (
                <span
                  key={story}
                  aria-hidden="true"
                  className={styles.progressSegment}
                  data-state={state}
                >
                  <span
                    className={styles.progressFill}
                    style={{ animationDuration: `${AUTO_ADVANCE_SECONDS}s` }}
                  />
                </span>
              );
            })}
          </div>
        </header>
        <div className="flex flex-1 flex-col">{children}</div>
      </section>
    </StoryPlayerContext.Provider>
  );
}

export function StoryPlayerControls({
  usuario,
  tela,
}: {
  usuario: string;
  tela: string;
}) {
  const router = useRouter();
  const { setActiveStory } = useStoryPlayer();
  const currentIndex = STORY_SLUGS.indexOf(tela);

  const previousHref =
    currentIndex > 0
      ? getStoryHref(usuario, STORY_SLUGS[currentIndex - 1])
      : `/${encodeURIComponent(usuario)}`;
  const nextHref =
    currentIndex >= 0 && currentIndex < STORY_SLUGS.length - 1
      ? getStoryHref(usuario, STORY_SLUGS[currentIndex + 1])
      : null;

  useEffect(() => {
    setActiveStory(tela);
  }, [setActiveStory, tela]);

  useEffect(() => {
    if (!nextHref) return;

    const timeoutId = window.setTimeout(() => {
      router.push(nextHref);
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [nextHref, router]);

  useEffect(() => {
    if (currentIndex < 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (isTyping) return;

      const destination =
        event.key === "ArrowRight"
          ? nextHref
          : event.key === "ArrowLeft"
            ? previousHref
            : null;

      if (!destination) return;

      event.preventDefault();
      router.push(destination);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, nextHref, previousHref, router]);

  if (currentIndex < 0) return null;

  return (
    <nav
      aria-label="Navegação das histórias"
      className="mt-8 flex items-center justify-between gap-4"
    >
      <Link
        className="rounded-full border border-foreground/20 px-4 py-2 text-sm transition-colors hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2"
        href={previousHref}
      >
        ← {currentIndex === 0 ? "Voltar à capa" : "Anterior"}
      </Link>
      {nextHref ? (
        <Link
          className="rounded-full bg-foreground px-4 py-2 text-sm text-background transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2"
          href={nextHref}
        >
          Próxima →
        </Link>
      ) : (
        <span aria-disabled="true" className="px-4 py-2 text-sm text-zinc-500">
          Fim das histórias
        </span>
      )}
      <span className="sr-only">
        Use as setas esquerda e direita para navegar. Avanço automático em {AUTO_ADVANCE_SECONDS} segundos.
      </span>
    </nav>
  );
}
