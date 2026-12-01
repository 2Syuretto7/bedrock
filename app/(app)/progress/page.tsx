import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <>
      <PageHeader eyebrow="Mastery" title="Progress" description="Mastery, memory and fluency for every concept you have met." />
      <EmptyState label="Arrives in phase 3" title="Progress appears once you start learning">
        Each concept will show how well you have learnt it, how well you remember it and how fluent you are.
      </EmptyState>
    </>
  );
}
