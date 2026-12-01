import type { CSSProperties } from "react";
import { Frame } from "@/components/shell/frame";
import { TopBar } from "@/components/shell/top-bar";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { nextStep, studyStats } from "@/lib/next-step";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The home page, as in Axiom: what comes next as a burning headline, one
 * line on Bedrock, one Learn button and a quiet line saying why, with a
 * footer line of where you stand.
 */
export default function Home() {
  const next = nextStep();
  const stats = studyStats();

  return (
    <div className="flex min-h-dvh flex-1 flex-col pt-topbar">
      <TopBar />
      <main id="main" className="flex flex-1 flex-col">
        <Frame className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <Eyebrow>Up next</Eyebrow>
          <BurnHeadline
            id="next-title"
            text={next.title}
            className="mt-4 max-w-[12em] text-h3-lg sm:text-h2-sm lg:text-display"
          />
          <p className="follow-in mt-6 max-w-measure text-lead text-ink-secondary" style={delay(420)}>
            Everything a frontier AI lab expects, from school mathematics and a first program upwards.
          </p>
          <div className="follow-in mt-10" style={delay(520)}>
            <ButtonLink href={next.href} data-testid="learn">
              Learn
            </ButtonLink>
          </div>
          <p className="follow-in mt-4 text-small text-ink-faint" style={delay(620)}>
            {next.reason}
          </p>
        </Frame>
      </main>
      <footer>
        <Frame>
          <div className="flex h-14 items-center border-t border-hairline">
            <Eyebrow as="span">
              {count(stats.lessons, "lesson", "lessons")} · {stats.mastered} mastered
            </Eyebrow>
          </div>
        </Frame>
      </footer>
    </div>
  );
}
