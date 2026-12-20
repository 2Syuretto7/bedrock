import { Suspense } from "react";
import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";
import { LearnForm } from "@/components/learn/learn-button";
import { Button } from "@/components/ui/button";
import { nextStep } from "@/lib/learn/next";

/**
 * Learn works from the first paint, before the learner's state has loaded,
 * as in Axiom: the button decides on the server when it is pressed. Only
 * when everything open is learnt is it set aside; while a capstone is being
 * graded or resting it opens that capstone, whose page says when it is ready.
 */
async function LearnControl() {
  const step = await nextStep();
  return step.action === "rest" && !step.capstoneId ? (
    <Button disabled data-testid="learn">
      Learn
    </Button>
  ) : (
    <LearnForm className="flex" />
  );
}

/**
 * The home page, as Arnav set: the top bar and one Learn button, centred
 * across the page and between the bar and the foot of the screen. Nothing
 * else, so the page never needs a scrollbar (tests/e2e/home.spec.ts).
 */
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col pt-topbar">
      <TopBar />
      <main id="main" className="flex flex-1 flex-col">
        <Frame className="flex flex-1 flex-col items-center justify-center py-8">
          {/* The page's name, for screen readers; nothing on the screen but Learn. */}
          <h1 className="sr-only">Bedrock</h1>
          <Suspense fallback={<LearnForm className="flex" />}>
            <LearnControl />
          </Suspense>
        </Frame>
      </main>
    </div>
  );
}
