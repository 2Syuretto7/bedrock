"use client";

import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { StatusTag } from "@/components/ui/status-tag";
import { useQuestionIds } from "./lesson-context";
import { useProgress } from "./progress";

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const say = (n: number) => NUMBERS[n] ?? String(n);
const Say = (n: number) => say(n).replace(/^./, (c) => c.toUpperCase());

function GoTo({ ids, next }: { ids: string[]; next: string }) {
  return (
    <a href={`#question-${next}`} className="text-link underline underline-offset-4">
      Go to question {ids.indexOf(next) + 1}
    </a>
  );
}

/** Under the lesson's title, as in Axiom: how many questions it holds, and where to pick up. */
export function PracticeNote() {
  const ids = useQuestionIds();
  const progress = useProgress(ids);
  const total = ids.length;
  return (
    <p data-testid="practice-note" className="mt-6 text-body text-ink-secondary">
      {!progress || progress.done === 0 ? (
        <>{Say(total)} questions sit in this lesson, each just after the part it asks about.</>
      ) : progress.next ? (
        <>
          {Say(progress.done)} of {say(total)} questions done. <GoTo ids={ids} next={progress.next} />
        </>
      ) : (
        <>All {say(total)} questions done.</>
      )}
    </p>
  );
}

/** At the end of the lesson: how the questions stand, and once all are done, the way on. */
export function LessonEnd({ next }: { next: { href: string; title: string } | null }) {
  const ids = useQuestionIds();
  const progress = useProgress(ids);
  const total = ids.length;
  const finished = progress !== null && progress.next === null;
  return (
    <section aria-label="Practice" data-testid="lesson-end" className="mt-16 flex flex-col gap-3 border-t border-hairline pt-10">
      <Eyebrow>Practice</Eyebrow>
      {finished ? (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <StatusTag status="passed">Lesson complete</StatusTag>
            <p className="text-body text-ink-secondary">Every question in this lesson is done.</p>
          </div>
          {next ? (
            <div className="mt-4 flex flex-col items-start gap-3">
              <ButtonLink href={next.href} data-testid="next-lesson">
                Next lesson
              </ButtonLink>
              <p className="text-small text-ink-faint">{next.title}</p>
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-body text-ink-secondary">
          {progress && progress.done > 0 ? (
            <>
              {Say(progress.done)} of {say(total)} questions done.
            </>
          ) : (
            <>None of the {say(total)} questions is done yet.</>
          )}{" "}
          {progress?.next ? <GoTo ids={ids} next={progress.next} /> : null}
        </p>
      )}
    </section>
  );
}
