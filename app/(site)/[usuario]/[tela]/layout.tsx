import type { ReactNode } from "react";

type StoryLayoutProps = {
  children: ReactNode;
};

export default function StoryLayout({ children }: StoryLayoutProps) {
  return (
    <section
      aria-label="Player de histórias"
      className="mx-auto flex min-h-full w-full max-w-2xl flex-col px-6 py-8"
    >
      <header className="mb-8 space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
          GitHub Wrapped
        </p>
        <div
          aria-hidden="true"
          className="grid grid-cols-5 gap-2"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              className="h-1 rounded-full bg-foreground/20"
            />
          ))}
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
    </section>
  );
}
