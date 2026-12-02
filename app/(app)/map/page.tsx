import type { Metadata } from "next";
import { Suspense } from "react";
import { MapBody } from "@/components/map/map-body";
import { PageHeader } from "@/components/ui/page";

export const metadata: Metadata = { title: "Map" };

export default function MapPage() {
  return (
    <>
      <PageHeader
        eyebrow="Every idea"
        title="Map"
        description="Each idea in the order it is taught, and where you stand with it. Open one to see what it builds on and what it opens the way to."
      />
      <Suspense fallback={<p className="text-body text-ink-faint">Loading your map…</p>}>
        <MapBody />
      </Suspense>
    </>
  );
}
