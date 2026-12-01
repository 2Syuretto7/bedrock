import type { CSSProperties } from "react";
import { HomeTopBar } from "@/components/shell/top-bar";
import { ButtonLink } from "@/components/ui/button";
import { nextStep } from "@/lib/next-step";

/**
 * The home page: the title of what comes next, one Learn button, and a
 * single line saying why. Everything else is behind the menu and the
 * command palette.
 */
export default function Home() {
  const next = nextStep();
  const words = next.title.split(" ");

  return (
    <div className="flex min-h-full flex-1 flex-col pt-topbar">
      <HomeTopBar />
      <main id="main" className="relative flex flex-1 flex-col overflow-hidden">
        <div aria-hidden="true" className="line-grid pointer-events-none absolute inset-0" />
        <section
          aria-labelledby="next-title"
          className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-4 py-16 md:px-8 md:py-24"
        >
          <p className="font-mono text-eyebrow text-ink-faint uppercase">Up next</p>
          <h1 id="next-title" className="mt-6 max-w-[14ch] text-h2-sm md:text-display">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                <span className="reveal-word">
                  <span style={{ "--i": index } as CSSProperties}>{word}</span>
                </span>
                {index < words.length - 1 ? " " : null}
              </span>
            ))}
          </h1>
          <div className="mt-10 flex flex-col items-start gap-4">
            <ButtonLink href={next.href} data-testid="learn">
              Learn
            </ButtonLink>
            <p className="font-mono text-mono-label text-ink-secondary uppercase">{next.reason}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
