"use client";

import { useEffect } from "react";
import { Frame } from "@/components/shell/frame";
import { isStale, reloadForUpdate } from "@/components/shell/stale";
import { SignedOutTopBar } from "@/components/shell/top-bar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * Shown when a page fails on the server, as in Axiom. Nothing the learner did is lost.
 * A page left open across an update of Bedrock fails only for being out of date,
 * so it loads the newer Bedrock instead.
 */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const stale = isStale(error);
  useEffect(() => {
    if (stale) reloadForUpdate();
    else console.error(error);
  }, [error, stale]);

  return (
    <>
      <SignedOutTopBar />
      <main id="main" className="flex min-h-dvh flex-1 flex-col pt-topbar">
        <Frame className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <Eyebrow>{stale ? "Bedrock was updated" : "Something went wrong"}</Eyebrow>
          <h1 className="mt-4 text-h3 sm:text-h3-lg">
            {stale ? "Loading the new version." : "This page did not load."}
          </h1>
          <p className="mt-4 max-w-measure text-lead text-ink-secondary">
            {stale
              ? "Bedrock was updated while this page was open. Your progress is saved."
              : "Your progress is saved. Try again, and if it keeps happening, come back in a few minutes."}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button onClick={() => retry()}>Try again</Button>
            <ButtonLink href="/" variant="secondary">
              Go home
            </ButtonLink>
          </div>
        </Frame>
      </main>
    </>
  );
}
