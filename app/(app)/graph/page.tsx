import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Graph" };

export default function GraphPage() {
  return (
    <>
      <PageHeader eyebrow="Concepts" title="Graph" description="Every concept, its prerequisites and how the tracks connect." />
      <EmptyState label="Arrives in phase 2" title="The concept graph arrives with the content engine">
        You will be able to pan, zoom and filter all ten tracks, with mastered concepts marked in green.
      </EmptyState>
    </>
  );
}
