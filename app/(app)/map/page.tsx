import type { Metadata } from "next";
import { Suspense } from "react";
import { MapBody } from "@/components/map/map-body";
import { PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Map" };

/** Every idea in the order it is taught, and where the learner stands with it. As Axiom's Map. */
export default function MapPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your progress"
        title="Map"
        description="Every idea, in the order it is taught, and where you stand with it. Open one to see what it needs and what it opens up."
        flush
      />
      <Suspense fallback={<p className="mt-10 text-body text-ink-faint">Loading your map…</p>}>
        <MapBody />
      </Suspense>
    </>
  );
}
