import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CapstoneWork, PROSE, type PartView, type ResultView } from "@/components/capstone/capstone-work";
import { ArrowLink } from "@/components/ui/arrow-link";
import { PageHeader, PageSection } from "@/components/ui/page";
import { CAPSTONES } from "@/content/capstones";
import { isCodePart, type CapstoneSpec } from "@/content/capstones/types";
import { CRITERIA } from "@/engine/assess/rubric";
import { DEFAULT_TIME_ZONE } from "@/engine/learn/time";
import { partFeedback, TESTS_CRITERION } from "@/lib/capstone/grade";
import { capstoneEyebrow } from "@/lib/capstone/label";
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
  const notYet = capstone.closes.filter((id) => !progress.get(id)?.masteredAt);
  const locked = state.status === "new" && notYet.length > 0;
  const writing = state.status === "new" || state.status === "writing";

  if (locked) {
    return (
      <section className="flex flex-col items-start gap-4 border-t border-hairline py-10" data-testid="capstone-locked">
        <h2 className="text-section-title">Not open yet</h2>
        <p className="max-w-measure text-body text-ink-secondary">
          It opens once every idea it brings together is mastered. Still to master: {conceptTitles(notYet)}. Learn brings
          you here as soon as it opens.
        </p>
        <ArrowLink href="/">Back to Learn</ArrowLink>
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
          return { id: p.id, feedback: g ? partFeedback(g, graded.answers[p.id] ?? "") : null, correct: g?.shown.correct ?? false };
        }),
      }
    : null;

  // A program starts from its starter code until something is written.
  const answers = Object.fromEntries(
    capstone.parts.map((p) => [p.id, state.current?.answers[p.id] || (isCodePart(p) && writing ? p.answer.starterCode : "")]),
  );

  return (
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
    <article className="max-w-reading">
      <PageHeader eyebrow={capstoneEyebrow(capstone)} title={capstone.title} description={capstone.dek} flush />
      <p className="mt-4 pb-10 font-mono text-mono-label text-ink-faint uppercase" data-testid="capstone-meta">
        {duration(capstone.minutes)} · {capstone.parts.length} parts · {marking(capstone)}
      </p>
      <PageSection title="The brief" id="brief">
        <div
          className={`max-w-measure ${PROSE}`}
          data-testid="brief"
          // Rendered on the server by renderMarkdown, which escapes raw HTML.
          dangerouslySetInnerHTML={{ __html: renderMarkdown(capstone.brief) }}
        />
      </PageSection>
      <Suspense fallback={<p className="border-t border-hairline py-10 text-body text-ink-faint">Loading your capstone…</p>}>
        <Work capstone={capstone} />
      </Suspense>
    </article>
  );
}
