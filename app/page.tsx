import { Suspense, type CSSProperties } from "react";
import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { LearnForm } from "@/components/learn/learn-button";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { moduleLabel, nextStep, studyStats } from "@/lib/learn/next";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The module the Learn button opens, above the headline. */
async function ModuleLine() {
  return <Eyebrow>{moduleLabel(await nextStep())}</Eyebrow>;
}

/**
 * Learn works from the first paint, before the learner's state has loaded,
 * as in Axiom: the button decides on the server when it is pressed. Only
 * when there is nothing to do now is it set aside.
 */
async function LearnControl() {
  const step = await nextStep();
  return step.action !== "rest" ? (
    <LearnForm />
  ) : (
    <Button disabled data-testid="learn">
      Learn
    </Button>
  );
}

async function LearnLine() {
  return (await nextStep()).line;
}

/**
 * Learn, and one quiet line saying what it will do and why. The two arrive
 * once, and only what is inside them streams in, so nothing on the page
 * vanishes and fades in again when the learner's state arrives.
 */
function Learn() {
  return (
    <>
      <div className="follow-in mt-10 short:mt-6" style={delay(520)}>
        <Suspense fallback={<LearnForm />}>
          <LearnControl />
        </Suspense>
      </div>
      {/* A no-break space holds the line's height while it loads. */}
      <p data-testid="learn-line" className="follow-in mt-4 text-small text-ink-faint" style={delay(620)}>
        <Suspense fallback={"\u00a0"}>
          <LearnLine />
        </Suspense>
      </p>
    </>
  );
}

async function StandLine() {
  const stats = await studyStats();
  return (
    <Eyebrow as="span">
      {count(stats.concepts, "concept", "concepts")} · {stats.mastered} mastered ·{" "}
      {count(stats.lessonsComplete, "lesson", "lessons")} complete
    </Eyebrow>
  );
}

/**
 * The home page, as in Axiom: the module you are in, Bedrock's line as a
 * burning headline, one sentence on it, one Learn button and a quiet line
 * naming the lesson it opens, with a footer line of where you stand.
 */
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col pt-topbar">
      <TopBar />
      <main id="main" className="flex flex-1 flex-col">
        {/* One screen, as in Axiom: centred between the bar and the footer,
            with only a little padding of its own, so it never needs a
            scrollbar (tests/e2e/home.spec.ts). */}
        <Frame className="flex flex-1 flex-col justify-center py-8 short:py-4">
          <Suspense fallback={<Eyebrow>&nbsp;</Eyebrow>}>
            <ModuleLine />
          </Suspense>
          <BurnHeadline
            text="From first code to the frontier."
            className="mt-4 max-w-[12em] text-h3-lg sm:text-h2-sm lg:text-display"
          />
          {/* Set as Axiom sets its lead, at every size. Bedrock's sentence is a line
              longer, so only on the smallest phones (under 360 px wide and short)
              does it drop to body text, to keep the page on one screen there. */}
          <p
            data-part="lead"
            className="follow-in mt-6 max-w-measure text-lead text-ink-secondary short:mt-4 short:max-[359px]:text-body"
            style={delay(420)}
          >
            Mathematics, code and machine learning, taught from first principles up to the work of a frontier AI lab.
          </p>
          <Learn />
        </Frame>
      </main>
      <footer>
        <Frame>
          <div data-part="footer" className="flex h-14 items-center border-t border-hairline">
            <Suspense fallback={<Eyebrow as="span">&nbsp;</Eyebrow>}>
              <StandLine />
            </Suspense>
          </div>
        </Frame>
      </footer>
    </div>
  );
}
