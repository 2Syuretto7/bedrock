import type { CSSProperties } from "react";
import { HomeTopBar } from "@/components/shell/top-bar";
import { BurnHeadline } from "@/components/ui/burn-headline";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { nextStep } from "@/lib/next-step";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

/**
 * The home page, as in Axiom: what comes next as a burning headline, one
 * line on Bedrock, one Learn button and a quiet line saying why. Everything
 * else is in the header, the menu and search.
 */
export default function Home() {
  const next = nextStep();

  return (
    <div className="flex min-h-full flex-1 flex-col pt-topbar">
      <HomeTopBar />
      <main
        id="main"
        className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-16 sm:px-8 sm:py-24"
      >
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
      </main>
    </div>
  );
}
