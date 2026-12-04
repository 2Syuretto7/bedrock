"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertIcon } from "@/components/ui/icons";
import { StatusTag } from "@/components/ui/status-tag";
import type { RubricFeedback } from "@/engine/assess/rubric";
import { renderInline } from "@/lib/markdown";

/**
 * A graded proof, as in Axiom: the answer line by line with the first
 * failing line marked, the rubric's marks with a reason each, and the way to
 * ask for a fresh grading.
 */
export function WrittenFeedback({
  feedback,
  correct,
  onAppeal,
}: {
  feedback: RubricFeedback;
  correct: boolean;
  /** Present when a fresh grading may be asked for. Resolves once it is back. */
  onAppeal?: (note: string) => Promise<void>;
}) {
  const id = useId();
  const [appealing, setAppealing] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const failing = feedback.failure;

  return (
    <div className="flex flex-col gap-6 border-t border-hairline pt-5" data-testid="written-feedback">
      {feedback.appeal === "raised" ? (
        <p className="text-small text-ink-secondary" data-testid="appeal-raised">
          A fresh grading, made more carefully, raised your mark. This is the mark that counts.
        </p>
      ) : null}
      {feedback.appeal === "upheld" ? (
        <p className="text-small text-ink-secondary" data-testid="appeal-upheld">
          A fresh grading, made more carefully, agreed with the first, so the mark stands.
        </p>
      ) : null}
      {feedback.flagged ? (
        <p className="flex items-start gap-1.5 text-small text-warning" data-testid="grading-flagged">
          <AlertIcon size={16} className="mt-0.5 shrink-0" />
          <span>
            Two independent gradings disagreed, so this shows the lower one. If you think your answer is right, ask for
            a fresh grading.
          </span>
        </p>
      ) : null}

      <section aria-labelledby={`${id}-lines`} className="flex flex-col gap-3">
        <h4 id={`${id}-lines`} className="font-mono text-mono-label font-normal text-ink-faint uppercase">
          Your answer, line by line
        </h4>
        <ol className="flex flex-col gap-1">
          {feedback.lines.map((line, i) => {
            const n = i + 1;
            const fails = failing?.line === n;
            return (
              <li
                key={n}
                data-testid={fails ? "failing-line" : undefined}
                aria-describedby={fails ? `${id}-why` : undefined}
                className={`grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 py-1.5 text-body ${
                  fails ? "border-l-2 border-error pl-2" : "pl-2.5"
                }`}
              >
                <span className="pt-0.5 font-mono text-small text-ink-faint">{n}</span>
                <span
                  className="min-w-0 break-words text-ink"
                  // renderMarkdown escapes raw HTML and runs KaTeX without trust.
                  dangerouslySetInnerHTML={{ __html: renderInline(line) }}
                />
                {fails ? (
                  <div id={`${id}-why`} className="col-start-2 mt-2 flex flex-col items-start gap-1.5">
                    <StatusTag status="failed">{failing.label}</StatusTag>
                    <p className="text-small text-ink-secondary">{failing.why}</p>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
        {!failing && !correct ? (
          <p className="text-small text-ink-secondary">
            No single line fails, but the rubric below shows what is still missing.
          </p>
        ) : null}
      </section>

      <section aria-labelledby={`${id}-rubric`} className="flex flex-col gap-3">
        <h4 id={`${id}-rubric`} className="font-mono text-mono-label font-normal text-ink-faint uppercase">
          Marked against the rubric
        </h4>
        <dl className="divide-y divide-hairline border-y border-hairline" data-testid="criteria">
          {feedback.criteria.map((c) => (
            <div key={c.id} className="grid gap-1 py-3 sm:grid-cols-[12rem_4rem_minmax(0,1fr)]">
              <dt className="text-small font-medium text-ink">{c.label}</dt>
              <dd className="font-mono text-small text-ink-secondary">
                <span className="sr-only">Score: </span>
                {c.score} of 2
              </dd>
              <dd className="text-small text-ink-secondary">{c.reason}</dd>
            </div>
          ))}
        </dl>
      </section>

      {onAppeal && feedback.appealable && !correct ? (
        <div className="flex flex-col gap-3">
          {appealing ? (
            <>
              <label htmlFor={`${id}-note`} className="block text-small text-ink">
                What did the grader miss? Optional, and a sentence is plenty.
              </label>
              <textarea
                id={`${id}-note`}
                rows={3}
                maxLength={1000}
                value={note}
                onChange={(e) => setNote(e.currentTarget.value)}
                className="block w-full max-w-measure-md resize-y border border-input bg-transparent px-3 py-2.5 text-small text-ink"
              />
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  disabled={pending}
                  onClick={async () => {
                    setPending(true);
                    try {
                      await onAppeal(note);
                    } finally {
                      setPending(false);
                    }
                  }}
                >
                  {pending ? "Grading again" : "Ask for a fresh grading"}
                </Button>
                {pending ? (
                  <p className="text-small text-ink-secondary">A more careful grading takes a minute or two.</p>
                ) : (
                  <Button type="button" variant="tertiary" onClick={() => setAppealing(false)}>
                    Cancel
                  </Button>
                )}
              </div>
            </>
          ) : (
            <Button type="button" variant="secondary" onClick={() => setAppealing(true)} className="self-start">
              I think this is right
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
