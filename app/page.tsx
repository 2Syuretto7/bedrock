import { Suspense, type CSSProperties } from "react";
import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { nextStep, studyStats } from "@/lib/next-step";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The module the Learn button opens, above the headline. */
async function ModuleLine() {
  const next = await nextStep();
  return <Eyebrow>{next.module}</Eyebrow>;
}

/** The Learn button and the line under it naming the lesson it opens and why. */
async function Learn() {
  const next = await nextStep();
  return (
    <>
      <div className="follow-in mt-10 short:mt-6" style={delay(520)}>
        <ButtonLink href={next.href} data-testid="learn">
          Learn
        </ButtonLink>
      </div>
      <p data-testid="learn-line" className="follow-in mt-4 text-small text-ink-faint" style={delay(620)}>
        {next.title}: {next.reason}
      </p>
    </>
  );
}

/** While progress loads: the same button, opening the Lab, which goes to the same place. */
function LearnFallback() {
  return (
    <>
      <div className="mt-10 short:mt-6">
        <ButtonLink href="/lab">Learn</ButtonLink>
      </div>
      <p aria-hidden="true" className="mt-4 text-small text-ink-faint">
        &nbsp;
      </p>
    </>
  );
}

async function StandLine() {
  const stats = await studyStats();
  return (
    <Eyebrow as="span">
      {count(stats.concepts, "concept", "concepts")} · {stats.mastered} mastered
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
          <p
            data-part="lead"
            className="follow-in mt-6 max-w-measure text-lead text-ink-secondary short:mt-4 short:text-body"
            style={delay(420)}
          >
            Mathematics, code and machine learning, taught from first principles up to the work of a frontier AI lab.
          </p>
          <Suspense fallback={<LearnFallback />}>
            <Learn />
          </Suspense>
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
