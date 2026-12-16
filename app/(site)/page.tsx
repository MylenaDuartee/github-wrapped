import { Suspense } from "react";
import {
  HomeIntroductionSection,
  HomeSectionFallback,
  PopularWrappedsSection,
} from "@/components/home-stream-sections";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">GitHub Wrapped</h1>
      <Suspense
        fallback={<HomeSectionFallback label="a apresentação do Wrapped" lines={3} />}
      >
        <HomeIntroductionSection />
      </Suspense>
      <Suspense fallback={<HomeSectionFallback label="os Wrappeds populares" />}>
        <PopularWrappedsSection />
      </Suspense>
    </main>
  );
}
