"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { practiseLesson } from "@/app/(lesson)/lessons/actions";
import { Button } from "@/components/ui/button";
import { reloadIfStale } from "@/components/shell/stale";
import type { PracticeState } from "./practice-store";

const NUMBERS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];
export const say = (n: number) => NUMBERS[n] ?? String(n);
export const Say = (n: number) => say(n).replace(/^./, (c) => c.toUpperCase());

/**
 * Starts a lesson's questions where the reader is, as Axiom's button does:
 * the page refreshes in place and the questions appear among its parts.
 * When spaced review questions open them, or from the end of a lesson, the
 * page then goes up to the first question.
 */
export function PractiseLessonButton({
  lessonId,
  children,
  goToFirst = false,
  variant = "primary",
}: {
  lessonId: string;
  children: string;
  goToFirst?: boolean;
  variant?: "primary" | "secondary";
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);

  const start = () =>
    startTransition(async () => {
      setNotice(null);
      let r: Awaited<ReturnType<typeof practiseLesson>>;
      try {
        r = await practiseLesson(lessonId);
      } catch (error) {
        if (!reloadIfStale(error)) setNotice("That did not reach Bedrock. Check your connection and try again.");
        return;
      }
      if (!r.ok) {
        setNotice(r.message);
        return;
      }
      router.refresh();
      if ((goToFirst || r.review) && r.first) whenShown(`question-${r.first}`);
    });

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="button" variant={variant} onClick={start} disabled={pending} data-testid="practise-lesson">
        {pending ? "Starting" : children}
      </Button>
      {notice ? (
        <p role="status" className="text-small text-ink-secondary">
          {notice}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Goes to a question once the refreshed page shows it. The button is gone by
 * then, so the page is watched instead.
 */
function whenShown(id: string) {
  const go = () => {
    const el = document.getElementById(id);
    if (!el) return false;
    el.scrollIntoView({ block: "start" });
    return true;
  };
  if (go()) return;
  const observer = new MutationObserver(() => {
    if (go()) observer.disconnect();
  });
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => observer.disconnect(), 15_000);
}

/** At the first place questions sit, before they start: what they will be, and the way to start them. */
export function StartQuestions({
  lessonId,
  start,
}: {
  lessonId: string;
  start: Extract<PracticeState, { kind: "start" }>;
}) {
  const { done, count, reviews } = start;
  return (
    <section className="lesson-frame border-t-accent-500" data-testid="start-questions">
      <p data-part="block-label" className="font-mono text-mono-label text-ink-faint uppercase">
        Practice
      </p>
      <p className="mt-5">
        {done
          ? "You have finished this lesson. For more practice, a fresh set of questions can sit among its sections again."
          : `${Say(count)} questions sit in this lesson, each just after the part it asks about. Each quick one is a choice of four or a short typed answer, timed: it stays covered until you press Start, and its clock starts as it shows. Each slow one is a proof or a program, with no clock. The lesson is complete once every one is right, and only your first answer to each counts towards mastery.`}
        {reviews > 0
          ? ` ${Say(reviews)} spaced review questions on earlier ideas open them, at the top of the page.`
          : null}
      </p>
      <div className="mt-5">
        <PractiseLessonButton lessonId={lessonId}>
          {done ? "Practise again" : "Start the questions"}
        </PractiseLessonButton>
      </div>
    </section>
  );
}
