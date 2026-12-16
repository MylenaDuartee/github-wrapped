import type { ReactNode } from "react";
import { StoryPlayerShell } from "@/components/story-player";

type StoryLayoutProps = {
  children: ReactNode;
  params: Promise<{ tela: string }>;
};

export const instant = false;

export default async function StoryLayout({
  children,
  params,
}: StoryLayoutProps) {
  const { tela } = await params;

  return (
    <StoryPlayerShell initialStory={tela}>{children}</StoryPlayerShell>
  );
}
