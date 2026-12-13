import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { PrintButton } from "@/components/capstone/print-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PageHeader } from "@/components/ui/page";
import { CAPSTONES } from "@/content/capstones";
import { isCodePart } from "@/content/capstones/types";
import { readProof } from "@/engine/assess/proof-text";
import { DEFAULT_TIME_ZONE } from "@/engine/learn/time";
import { capstoneEyebrow } from "@/lib/capstone/label";
import { portfolio } from "@/lib/capstone/store";
import { db } from "@/lib/db";
import { learnerSettings, type AppDb } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/markdown";
import { renderStep } from "@/lib/proof-html";

export const metadata: Metadata = { title: "Portfolio" };

const PROSE =
  "text-body [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-hairline [&_blockquote]:pl-4 [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_p]:my-2 [&_strong]:font-medium [&_.katex-display]:overflow-x-auto " +
  "[&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-hairline [&_pre]:px-4 [&_pre]:py-3 [&_pre]:text-log";

/** A written answer, typeset line by line as it was written. */
function Answer({ text }: { text: string }) {
  const { steps, macros } = readProof(text);
  return (
    <div className="flex flex-col gap-1.5 border-l-2 border-hairline pl-4" data-testid="portfolio-answer">
      {steps.map((line, i) => (
        <p
          key={i}
          className="min-w-0 break-words text-body text-ink [&_strong]:font-medium"
          // renderStep escapes raw HTML and runs KaTeX without trust.
          dangerouslySetInnerHTML={{ __html: renderStep(line, macros) }}
        />
      ))}
    </div>
  );
}

/** A program, as it was submitted, with the tests it passed. */
function Program({ code }: { code: string }) {
  return (
    <pre
      role="region"
      aria-label="The program"
      tabIndex={0}
      className="overflow-x-auto border border-hairline bg-raised px-4 py-3 font-mono text-log text-ink print:whitespace-pre-wrap"
      data-testid="portfolio-program"
    >
      {code.replace(/\n+$/, "")}
    </pre>
  );
}

/** Each passed capstone, with the submission that passed it, newest first. */
async function Entries() {
  await connection();
  const store = db() as unknown as AppDb;
  const [entries, settings] = await Promise.all([portfolio(store), learnerSettings(store)]);
  const day = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: settings.timeZone ?? DEFAULT_TIME_ZONE,
  });
  const shown = entries.flatMap((entry) => {
    const capstone = CAPSTONES.find((c) => c.id === entry.capstoneId);
    return capstone ? [{ entry, capstone }] : [];
  });

  if (shown.length === 0) {
    return (
      <div className="mt-10 max-w-measure space-y-4" data-testid="portfolio-empty">
        <p className="text-body text-ink-secondary">
          Nothing here yet. Capstones you pass appear here, ready to print.
        </p>
        <Link href="/" className="inline-flex items-center gap-1 text-link underline-offset-4 hover:underline">
          Back to Learn
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-6">
        <PrintButton />
      </div>
      {shown.map(({ entry, capstone }) => (
        <article
          key={capstone.id}
          aria-labelledby={`work-${capstone.id}`}
          className="mt-12 max-w-reading border-t border-hairline pt-8"
          data-testid="portfolio-entry"
        >
          <Eyebrow>{capstoneEyebrow(capstone)}</Eyebrow>
          <h2 id={`work-${capstone.id}`} className="mt-2 text-section-title">
            {capstone.title}
          </h2>
          <p className="mt-2 text-small text-ink-secondary">
            Passed on {day.format(entry.gradedAt)} with {Math.round(entry.score * 100)} per cent
            {entry.draft > 1 ? `, at draft ${entry.draft}` : ", at the first submission"}.
          </p>
          {capstone.parts.map((part, i) => {
            const grade = entry.feedback.parts?.[part.id]?.shown;
            return (
              <section key={part.id} className="print-avoid-break mt-10 flex flex-col gap-4">
                <p className="font-mono text-mono-label text-ink-faint uppercase">
                  Part {i + 1} · {part.title}
                </p>
                <div
                  className={`${PROSE} text-ink-secondary`}
                  // Rendered on the server by renderMarkdown, which escapes raw HTML.
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(part.prompt) }}
                />
                {isCodePart(part) ? (
                  <Program code={entry.answers[part.id] ?? ""} />
                ) : (
                  <Answer text={entry.answers[part.id] ?? ""} />
                )}
                {grade ? (
                  <p className="text-small text-ink-faint">
                    {grade.criteria.map((c) => `${c.label} ${c.score} of 2`).join(" · ")}
                  </p>
                ) : null}
              </section>
            );
          })}
        </article>
      ))}
    </>
  );
}

/**
 * Every capstone the learner has passed, in their own words and code,
 * typeset and ready to print, as Axiom's Portfolio. A mini-capstone closes
 * each module; until the first is passed, the page says what will be here.
 */
export default function PortfolioPage() {
  return (
    <>
      <PageHeader
        eyebrow="Your work"
        title="Portfolio"
        description="Every capstone you have passed, in your own words and code, typeset and ready to print."
        flush
      />
      <Suspense fallback={<p className="mt-10 text-body text-ink-faint">Gathering your work…</p>}>
        <Entries />
      </Suspense>
    </>
  );
}
