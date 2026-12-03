"use client";

/*
 * The parts of a lesson page that show its practice, as Axiom's do: the
 * three spaced review questions at the top, the note under the title, and
 * the end of the lesson with any questions that have no part of their own,
 * then how the practice stands, and once it is over, the summary and the
 * way on. Each reads the practice streamed in for this learner
 * (./practice-data.tsx), so the lesson around them can be built once.
 */
import Link from "next/link";
import { LearnForm } from "@/components/learn/learn-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { StatusTag } from "@/components/ui/status-tag";
import type { SummaryView } from "@/lib/learn/view-types";
import { PracticeQuestion } from "./practice-question";
import { usePractice } from "./practice-store";
import { PractiseLessonButton, Say, say } from "./start-questions";

const LINK = "text-link underline-offset-4 hover:underline";

function GoTo({ next }: { next: { instanceId: string; label: string } }) {
  return (
    // Underlined, as a link in a line of text must be: colour alone does not mark it.
    <a href={`#question-${next.instanceId}`} className="text-link underline underline-offset-4">
      Go to {next.label.replace(/ of \d+$/, "").toLowerCase()}
    </a>
  );
}

/** How many of the questions are right: the lesson is complete once all are. */
const rightOf = (right: number, total: number) =>
  right === 0 ? `None of ${say(total)} questions right yet.` : `${Say(right)} of ${say(total)} questions right.`;

const RULE = "The lesson is complete once every one is right, and only your first answer to each counts towards mastery.";
/** How a quick question is timed, said once, before any is answered. */
const TIMED = "Quick ones are a choice of four, timed: each stays covered until you press Start, and its clock starts as it shows. Slow ones are typed, with no clock.";

/**
 * At the top of the lesson: the three spaced repetition review questions on
 * earlier ideas that open its practice. None before anything has been learnt.
 */
export function OpeningReview({ lessonId }: { lessonId: string }) {
  const p = usePractice(lessonId);
  if (p?.kind !== "set" || p.reviews.length === 0) return null;
  // The questions first served: a fresh one in place of a shown solution is not another review.
  const served = p.reviews.filter((q) => q.replaces === null).length;
  return (
    <section aria-labelledby="spaced-review" className="mt-10" data-testid="spaced-review">
      <h2 id="spaced-review" className="font-mono text-mono-section text-ink-faint uppercase">
        Spaced review
      </h2>
      <p className="mt-3 text-body text-ink-secondary">
        {Say(served)} questions on earlier ideas, the ones most due for review, before the lesson begins.
      </p>
      {p.reviews.map((q) => (
        <PracticeQuestion key={q.instanceId} lessonId={lessonId} view={q} />
      ))}
    </section>
  );
}

/** Under the lesson's title: how many questions the lesson holds, and where to pick up. */
export function PracticeNote({ lessonId }: { lessonId: string }) {
  const p = usePractice(lessonId);
  if (p?.kind !== "set") return null;
  // A finished lesson stays finished: questions on it now are practice the learner chose.
  const extra =
    p.lessonDone && !p.own ? (
      <p className="mt-6 text-body text-ink-secondary" data-testid="extra-practice">
        You have completed this lesson. {p.summary ? "This was" : "These questions are"} extra practice on it, which
        changes nothing about the lesson.
      </p>
    ) : null;
  if (!p.next) return extra;
  return (
    <>
      {extra}
      <p className="mt-6 text-body text-ink-secondary" data-testid="practice-note">
        {!p.begun ? (
          p.reviews.length > 0 ? (
            <>
              {Say(p.reviews.length)} spaced review questions open this lesson, and {say(p.total - p.reviews.length)} more sit
              in it, each just after the part it asks about. {p.own ? RULE : "Only your first answer to each one counts."} {TIMED}
            </>
          ) : (
            <>
              {Say(p.total)} questions sit in this lesson, each just after the part it asks about.{" "}
              {p.own ? RULE : "Only your first answer to each one counts."} {TIMED}
            </>
          )
        ) : (
          <>
            {rightOf(p.right, p.total)} <GoTo next={p.next} />
          </>
        )}
      </p>
    </>
  );
}

/** The end of a set: how it went, where each idea stands, and the way on. */
function PracticeSummary({ setId, summary }: { setId: string; summary: SummaryView }) {
  return (
    <section className="flex flex-col gap-8" aria-labelledby={`summary-${setId}`} data-testid="summary">
      <div>
        <h2 id={`summary-${setId}`} className="text-h3">
          {!summary.complete ? "Practice ended" : summary.lesson ? "Lesson complete" : "Practice done"}
        </h2>
        <p className="mt-4 text-lead text-ink-secondary">
          {summary.right} of {summary.counted} right first time.
        </p>
      </div>
      <ul className="divide-y divide-hairline border-y border-hairline">
        {summary.concepts.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <span className="text-body text-ink">{c.title}</span>
            <StatusTag status={c.mastered ? "mastered" : "idle"}>
              {c.mastered ? (c.justNow ? "Mastered just now" : "Mastered") : "Not yet mastered"}
            </StatusTag>
          </li>
        ))}
      </ul>
      <p className="max-w-measure text-body text-ink-secondary">
        {summary.concepts.every((c) => c.mastered)
          ? "Learn will bring these back just before you would start to forget them."
          : "Ideas not yet mastered come back in the review questions that open your next lessons. Learn takes you on."}
      </p>
      <LearnForm className="flex flex-wrap items-center gap-4">
        <Link href="/" className={LINK}>
          Home
        </Link>
      </LearnForm>
    </section>
  );
}

/**
 * After the lesson: questions with no part of their own, then how the
 * practice stands. Once the set is over, the summary and the way on.
 */
export function LessonEnd({ lessonId }: { lessonId: string }) {
  const p = usePractice(lessonId);
  if (p?.kind !== "set") return null;
  return (
    <>
      {p.leftover.length > 0 ? (
        <div className="mt-16">
          <Eyebrow>More questions</Eyebrow>
          {p.leftover.map((q) => (
            <PracticeQuestion key={q.instanceId} lessonId={lessonId} view={q} />
          ))}
        </div>
      ) : null}
      <section className="mt-16 border-t border-hairline pt-10" aria-label="Practice" data-testid="lesson-end">
        {p.summary ? (
          <div className="flex flex-col gap-10">
            <PracticeSummary setId={p.setId} summary={p.summary} />
            {p.lessonDone ? (
              <div className="flex flex-col gap-4">
                <p className="max-w-measure text-body text-ink-secondary">
                  For more practice on this lesson, a fresh set of questions can take the place of these.
                </p>
                <PractiseLessonButton lessonId={lessonId} variant="secondary" goToFirst>
                  Practise again
                </PractiseLessonButton>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <p className="max-w-measure text-body text-ink-secondary">
                  This practice ended before every question was right. A new set of questions will finish the lesson.
                </p>
                <PractiseLessonButton lessonId={lessonId} goToFirst>
                  Start the questions again
                </PractiseLessonButton>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Eyebrow>Practice</Eyebrow>
            <p className="text-body text-ink-secondary">
              {rightOf(p.right, p.total)}
              {p.next ? (
                <>
                  {" "}
                  <GoTo next={p.next} />
                </>
              ) : null}
            </p>
          </div>
        )}
      </section>
    </>
  );
}
