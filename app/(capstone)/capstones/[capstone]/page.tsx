import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CapstoneWork, type PartView, type ResultView } from "@/components/capstone/capstone-work";
import { PROSE } from "@/components/capstone/prose";
import { Eyebrow } from "@/components/ui/eyebrow";
import { SectionTitle } from "@/components/ui/page";
import { CAPSTONES } from "@/content/capstones";
import { isCodePart, type CapstoneSpec } from "@/content/capstones/types";
import { CRITERIA } from "@/engine/assess/rubric";
import { DEFAULT_TIME_ZONE } from "@/engine/learn/time";
import { partFeedback, TESTS_CRITERION } from "@/lib/capstone/grade";
import { capstoneEyebrow } from "@/lib/capstone/label";
import { mayBegin, notYetPractised } from "@/lib/capstone/open";
import { capstoneState } from "@/lib/capstone/store";
import { db } from "@/lib/db";
import { conceptTitles, openCapstone } from "@/lib/learn/graph";
import { learnerSettings, loadProgress, type AppDb } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/markdown";
import { tutorAvailable } from "@/lib/tutor/app";

/** Capstones are content, written ahead of time, so each page's frame is built once. */
export function generateStaticParams() {
  return CAPSTONES.map((c) => ({ capstone: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/capstones/[capstone]">): Promise<Metadata> {
  const { capstone } = await params;
  return { title: openCapstone(capstone)?.title ?? "Capstone" };
}

/** Submitting starts grading in the background, which can take several minutes. */
export const maxDuration = 300;

const duration = (minutes: number) => {
  if (minutes < 60) return `About ${minutes} minutes`;
  const hours = Math.round(minutes / 30) / 2;
  return `About ${hours} ${hours === 1 ? "hour" : "hours"}`;
};

/** How the parts are marked: by rubric, by tests, or both. */
function marking(capstone: CapstoneSpec) {
  const programs = capstone.parts.filter(isCodePart).length;
  if (programs === 0) return "Graded by rubric";
  return programs === capstone.parts.length ? "Marked by tests" : "Graded by rubric and tests";
}

/** Where the learner stands with the capstone, read fresh for each request. */
async function Work({ capstone }: { capstone: CapstoneSpec }) {
  await connection();
  const store = db() as unknown as AppDb;
  const [state, progress, settings] = await Promise.all([
    capstoneState(store, capstone.id),
    loadProgress(store),
    learnerSettings(store),
  ]);
  const restUntil = state.restUntil
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: settings.timeZone ?? DEFAULT_TIME_ZONE,
      }).format(state.restUntil)
    : null;
  const notYet = notYetPractised(capstone, progress);
  const locked = state.status === "new" && !(await mayBegin(store, capstone, progress));
  const writing = state.status === "new" || state.status === "writing";

  // Passed before its module was written again with more in it: open again for what it has gained.
  const again = state.passedBefore ? (
    <p className="max-w-measure text-body text-ink-secondary" data-testid="capstone-again">
      You passed this {capstone.kind === "mini" ? "mini-capstone" : "capstone"} on{" "}
      {new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: settings.timeZone ?? DEFAULT_TIME_ZONE,
      }).format(state.passedBefore.at)}
      , and that pass stays in your portfolio. Its module has been written again since, with more in it:{" "}
      {conceptTitles(state.passedBefore.gained)}. Pass it again to master{" "}
      {state.passedBefore.gained.length === 1 ? "that idea" : "those ideas"}.
    </p>
  ) : null;

  if (locked) {
    return (
      <section className="space-y-4 border-t border-hairline pt-8" data-testid="capstone-locked">
        <h2 className="text-section-title">Not open yet</h2>
        {again}
        {/* One to a line: an idea's title often has commas of its own. */}
        <div className="max-w-measure space-y-4 text-body text-ink-secondary">
          <p>Still to practise:</p>
          <ul className="list-disc space-y-2 pl-6">
            {notYet.map((id) => (
              <li key={id}>{conceptTitles([id])}</li>
            ))}
          </ul>
          <p>Learn will bring you here when it opens.</p>
        </div>
        <Link href="/" className="inline-flex items-center gap-1 text-link underline-offset-4 hover:underline">
          Back to Learn
        </Link>
      </section>
    );
  }

  const parts: PartView[] = capstone.parts.map((p, i) => ({
    id: p.id,
    n: i + 1,
    title: p.title,
    promptHtml: renderMarkdown(p.prompt),
    ...(isCodePart(p)
      ? {
          criteria: [TESTS_CRITERION],
          code: { fileName: p.answer.fileName, starterCode: p.answer.starterCode, tests: p.answer.tests },
        }
      : {
          criteria: p.answer.rubric.map((r) => {
            const c = CRITERIA[p.answer.genre][r.criterion];
            return { id: r.criterion, label: c?.label ?? r.criterion, describes: c?.describes ?? "" };
          }),
        }),
  }));

  // What was graded last, shown while revising, resting or passed.
  const graded = state.lastGraded;
  const result: ResultView | null = graded
    ? {
        draft: graded.draft,
        passed: !!graded.feedback.passed,
        score: graded.feedback.score ?? 0,
        parts: capstone.parts.map((p) => {
          const g = graded.feedback.parts?.[p.id];
          if (isCodePart(p)) {
            return {
              id: p.id,
              feedback: null,
              correct: g?.shown.correct ?? false,
              tests: { results: g?.tests ?? [], summary: g?.shown.summary ?? "The tests were not run." },
            };
          }
          return {
            id: p.id,
            feedback: g ? partFeedback(g, graded.answers[p.id] ?? "") : null,
            correct: g?.shown.correct ?? false,
          };
        }),
      }
    : null;

  // A program starts from its starter code until something is written.
  const answers = Object.fromEntries(
    capstone.parts.map((p) => [
      p.id,
      state.current?.answers[p.id] || (isCodePart(p) && writing ? p.answer.starterCode : ""),
    ]),
  );

  return (
    <>
      {again ? <div className="mb-10">{again}</div> : null}
      <CapstoneWork
        key={`${state.status}:${state.current?.draft ?? 0}`}
        capstoneId={capstone.id}
        parts={parts}
        status={state.status}
        answers={answers}
        submissionsLeft={state.submissionsLeft}
        submittedThisRound={state.submittedThisRound}
        restUntil={restUntil}
        error={state.current?.feedback.error ?? null}
        result={result}
        tutor={writing && tutorAvailable()}
      />
    </>
  );
}

/**
 * A capstone, as in Axiom: the brief, then each part written against its
 * rubric, saved as it is written, graded in the background once submitted,
 * and revised if it falls short. The tutor gives hints on the part being
 * written, never more. Only a capstone Learn has opened is here.
 */
export default async function CapstonePage({ params }: PageProps<"/capstones/[capstone]">) {
  const capstone = openCapstone((await params).capstone);
  if (!capstone) notFound();
  return (
    <article className="mx-auto max-w-reading space-y-12">
      <header className="space-y-4">
        <Eyebrow>{capstoneEyebrow(capstone)}</Eyebrow>
        <h1 className="text-h3 sm:text-h3-lg">{capstone.title}</h1>
        <p className="max-w-measure text-lead text-ink-secondary">{capstone.dek}</p>
        <p className="font-mono text-mono-label text-ink-faint uppercase" data-testid="capstone-meta">
          {duration(capstone.minutes)} · {capstone.parts.length} parts · {marking(capstone)}
        </p>
      </header>
      <section aria-labelledby="brief" className="border-t border-hairline pt-8">
        <SectionTitle id="brief">The brief</SectionTitle>
        <div
          className={`mt-4 max-w-measure ${PROSE}`}
          data-testid="brief"
          // Rendered on the server by renderMarkdown, which escapes raw HTML.
          dangerouslySetInnerHTML={{ __html: renderMarkdown(capstone.brief) }}
        />
      </section>
      <Suspense fallback={<p className="text-body text-ink-faint">Loading your capstone…</p>}>
        <Work capstone={capstone} />
      </Suspense>
    </article>
  );
}
