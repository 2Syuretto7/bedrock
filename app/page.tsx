import { Wordmark } from "@/components/wordmark";
import { StatusTag } from "@/components/status-tag";

const tracks = [
  "Foundations",
  "Mathematics for ML",
  "Machine learning",
  "ML engineering",
  "Software engineering",
  "Distributed systems and cloud",
  "Data engineering",
  "MLOps",
  "Hardware and HPC",
  "Security and reliability",
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-input bg-canvas px-4 md:px-8">
        <Wordmark />
        <StatusTag status="building" label="Phase 0" />
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
        <section className="border-b border-hairline px-4 py-16 md:px-8 md:py-32">
          <p className="font-mono text-eyebrow text-ink-faint uppercase motion-safe:animate-fade-up">
            A personal university
          </p>
          <h1 className="mt-6 max-w-[16ch] text-h3-lg md:text-display motion-safe:animate-fade-up motion-safe:[animation-delay:120ms]">
            From first principles to the frontier.
          </h1>
          <p className="mt-6 max-w-[540px] text-lead text-ink-secondary motion-safe:animate-fade-up motion-safe:[animation-delay:240ms]">
            School mathematics to distributed training, one connected idea at a
            time. Each lesson builds only on what you have already mastered.
          </p>
          <p className="mt-10 max-w-[480px] text-small text-ink-faint motion-safe:animate-fade-up motion-safe:[animation-delay:360ms]">
            The Learn button arrives once sign-in and the first track are ready.
          </p>
        </section>

        <section
          aria-labelledby="tracks-heading"
          className="px-4 py-16 md:px-8"
        >
          <h2
            id="tracks-heading"
            className="font-mono text-mono-section text-ink-faint uppercase"
          >
            Tracks
          </h2>
          <ol className="mt-6 grid grid-cols-1 border-t border-hairline sm:grid-cols-2 lg:grid-cols-5">
            {tracks.map((track, index) => (
              <li
                key={track}
                className="flex items-baseline gap-3 border-b border-hairline py-4 pr-4"
              >
                <span className="font-mono text-mono-label text-ink-faint tabular-nums">
                  {String(index).padStart(2, "0")}
                </span>
                <span className="text-small text-ink-secondary">{track}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-hairline px-4 py-6 md:px-8">
        <p className="font-mono text-caption text-ink-faint">
          Built in the open, one pull request at a time.
        </p>
      </footer>
    </div>
  );
}
