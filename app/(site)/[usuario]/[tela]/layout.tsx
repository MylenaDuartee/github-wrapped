import type { ReactNode } from "react";
import { StoryPlayerShell } from "@/components/story-player";

type StoryLayoutProps = {
  children: ReactNode;
};

export default function StoryLayout({ children }: StoryLayoutProps) {
  return (
    <StoryPlayerShell initialStory="numeros">{children}</StoryPlayerShell>
  );
}
