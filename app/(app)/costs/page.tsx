import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Costs" };

export default function CostsPage() {
  return (
    <>
      <PageHeader eyebrow="Spend" title="Costs" description="AI and cloud spend against the monthly caps." />
      <EmptyState label="Arrives in phase 4" title="Spending appears once the tutor and cloud runs are live">
        The cloud cap is US$10 a month and the AI budget is US$20. Both will be shown here as they are used.
      </EmptyState>
    </>
  );
}
