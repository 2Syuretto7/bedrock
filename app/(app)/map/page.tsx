import type { Metadata } from "next";
import { Suspense } from "react";
import { MapBody } from "@/components/map/map-body";
import { PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Map" };

/**
 * Every lesson in the order Learn teaches it, and where the learner stands
 * with it, as Arnav set: lessons only, each opening the lesson, which lists
 * its ideas. Laid out as Axiom's Map.
 */
export default function MapPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your progress"
        title="Map"
        description="Every lesson, in the order Learn teaches it, from top to bottom, and where you stand with it. Open one to see its ideas and how each stands. The key at the end says what each status means."
        flush
      />
      <Suspense fallback={<p className="mt-10 text-body text-ink-faint">Loading your map…</p>}>
        <MapBody />
      </Suspense>
    </>
  );
}
