import type { Metadata } from "next";
import { Suspense } from "react";
import { CurriculumMap, CurriculumMapFallback } from "@/components/graph/curriculum-map";
import { PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Graph" };

export default function GraphPage() {
  return (
    <>
      <PageHeader
        eyebrow="Concepts"
        title="Graph"
        description="All ten tracks and their modules, the lessons written so far, and where you stand in each."
      />
      <Suspense fallback={<CurriculumMapFallback />}>
        <CurriculumMap />
      </Suspense>
    </>
  );
}
