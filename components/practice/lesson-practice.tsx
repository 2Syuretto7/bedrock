"use client";

/*
 * The parts of a lesson page that show its practice, as Axiom's do: the
 * lesson's state and the note under the title, the five spaced review
 * questions at the top, and
 * the end of the lesson with any questions that have no part of their own,
 * then how the practice stands, and once it is over, the summary and the
 * way on. Each reads the practice streamed in for this learner
 * (./practice-data.tsx), so the lesson around them can be built once.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { LearnForm } from "@/components/learn/learn-button";
import { MapList } from "@/components/map/map-list";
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

/** How many of the questions are done, as Axiom says it: the set is over once all are. */
const doneOf = (finished: number, total: number) =>
  finished === 0 ? `None of ${say(total)} questions done yet.` : `${Say(finished)} of ${say(total)} questions done.`;

/**
 * At the top of the lesson: the five spaced repetition review questions on
 * earlier ideas that open its practice, the weakest first. None before
 * anything has been learnt.
 */
export function OpeningReview({ lessonId }: { lessonId: string }) {
  const p = usePractice(lessonId);
  if (p?.kind !== "set" || p.reviews.length === 0) return null;
  return (
    // Its last question's rule sits two steps (40 px) above the lesson's text, as any block's does:
    // -mb-5 takes back the step the text keeps under the heading's rule.
    <section aria-labelledby="spaced-review" className="mt-10 -mb-5" data-testid="spaced-review">
      <h2 id="spaced-review" className="font-mono text-mono-section text-ink-faint uppercase">
        Spaced review
      </h2>
      <p className="mt-3 text-body text-ink-secondary">Questions on earlier lessons. Any answer moves you on.</p>
      {p.reviews.map((q) => (
        <PracticeQuestion key={q.instanceId} lessonId={lessonId} view={q} />
      ))}
    </section>
  );
}

const LESSON_WORD = { incomplete: "Incomplete", complete: "Complete", mastered: "Mastered" } as const;

/**
 * Under the lesson's title: its state. Incomplete until every question in it
 * is right, complete once they are, and mastered while every idea it teaches
 * is: past its spaced recalls and its module's mini-capstone
 * (engine/learn/ladder.ts). Once complete, never below it.
 */
/**
 * The ideas the lesson teaches, under its title, and where the learner
 * stands with each, as Arnav set: the Map lists lessons, and a lesson opened
 * lists its ideas, each opening its own page with its five stages. The
 * titles are the lesson's own, there from the first paint; each status
 * arrives with the learner's practice into a place held for it, so nothing
 * moves, and is read again with every answer.
 */
export function LessonIdeas({ lessonId, ideas }: { lessonId: string; ideas: { id: string; title: string }[] }) {
  const p = usePractice(lessonId);
  const status = new Map(p?.kind === "start" || p?.kind === "set" ? p.ideas.map((i) => [i.id, i.status]) : []);
  return (
    <section aria-labelledby="lesson-ideas-title" className="mt-8" data-testid="lesson-ideas">
      <h2 id="lesson-ideas-title" className="font-mono text-mono-label text-ink-faint uppercase">
        Ideas in this lesson
      </h2>
      <MapList
        kind="concept"
        testId="lesson-idea-list"
        className="mt-3"
        rows={ideas.map((idea) => ({
          id: idea.id,
          href: `/map/${idea.id}`,
          title: idea.title,
          status: status.get(idea.id) ?? null,
        }))}
      />
    </section>
  );
}

export function LessonStateTag({ lessonId }: { lessonId: string }) {
  const p = usePractice(lessonId);
  if (p?.kind !== "start" && p?.kind !== "set") return null;
  return (
    <div className="mt-6" data-testid="lesson-state" data-state={p.state}>
      <StatusTag status={p.state}>{LESSON_WORD[p.state]}</StatusTag>
    </div>
  );
}

/**
 * The note's two lines: where the questions stand, then what to do. Always two, and each short
 * enough for a phone's width, so the note keeps its height as it changes with each answer and
 * nothing below it moves under the learner's eyes.
 */
function Note({ status, action }: { status: ReactNode; action: ReactNode }) {
  return (
    <p className="mt-6 text-body text-ink-secondary" data-testid="practice-note">
      <span className="block">{status}</span> <span className="block">{action}</span>
    </p>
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
        Lesson finished. {p.summary ? "That was" : "This is"} extra practice.
      </p>
    ) : null;
  const own = p.total - p.reviews.length;
  return (
    <>
      {extra}
      {!p.next ? (
        // The set is over. The note says so rather than vanishing as the last question is answered.
        <Note
          status={p.finished === p.total ? `All ${say(p.total)} questions done.` : doneOf(p.finished, p.total)}
          action={
            p.summary ? (
              <a href={`#summary-${p.setId}`} className="text-link underline underline-offset-4">
                See how it went
              </a>
            ) : (
              "\u00a0"
            )
          }
        />
      ) : !p.begun ? (
        <Note
          status={
            p.reviews.length > 0 ? `${p.reviews.length} review questions, then ${own} more.` : `${p.total} questions.`
          }
          action={
            !p.own ? (
              <GoTo next={p.next} />
            ) : p.reviews.length > 0 ? (
              `Get the ${own} right to finish.`
            ) : (
              "Get them all right to finish."
            )
          }
        />
      ) : (
        <Note status={doneOf(p.finished, p.total)} action={<GoTo next={p.next} />} />
      )}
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
            <StatusTag status={c.stage === "learning" ? "idle" : c.stage}>
              {c.stage === "mastered"
                ? "Mastered"
                : c.stage === "practised"
                  ? c.justNow
                    ? "Practised just now"
                    : "Practised"
                  : "Not yet practised"}
            </StatusTag>
          </li>
        ))}
      </ul>
      <p className="max-w-measure text-body text-ink-secondary">
        {summary.concepts.every((c) => c.stage === "mastered")
          ? "These will come back before you forget them."
          : summary.concepts.every((c) => c.stage !== "learning")
            ? "These will come back for review in later lessons."
            : "You will practise these more in later lessons."}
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
        <div className="mt-10">
          <Eyebrow>More questions</Eyebrow>
          {p.leftover.map((q) => (
            <PracticeQuestion key={q.instanceId} lessonId={lessonId} view={q} />
          ))}
        </div>
      ) : null}
      {/* The lesson always ends with a block (Where this goes, or a question), whose closing rule
          divides it from this: it needs no rule of its own, only a heading's clearance (56 px). */}
      <section className="mt-14" aria-label="Practice" data-testid="lesson-end">
        {p.summary ? (
          <div className="flex flex-col gap-10">
            <PracticeSummary setId={p.setId} summary={p.summary} />
            {p.lessonDone ? (
              <div className="flex flex-col gap-4">
                <p className="max-w-measure text-body text-ink-secondary">Want more practice?</p>
                <PractiseLessonButton lessonId={lessonId} variant="secondary" goToFirst>
                  Practise again
                </PractiseLessonButton>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <p className="max-w-measure text-body text-ink-secondary">
                  Not every question was right. Start a new set to finish.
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
              {doneOf(p.finished, p.total)}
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
