"use client";

import {
  Fragment,
  useEffect,
  useId,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { markAnswer, type MarkResult } from "@/app/(lesson)/lab/actions";
import { MathsField } from "@/components/maths/maths-field";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import type { QuickQuestionSpec } from "@/content/types";
import type { Answer } from "@/engine/assess/answers";
import type { ReviewQuestion } from "@/engine/review/types";
import { activateQuestion, forgetQuestion, reportQuestion } from "@/components/tutor/active-question";
import { showTutor } from "@/components/tutor/tutor-state";
import { Code, CodeBlock } from "./code-block";
import { useQuestion } from "./lesson-context";
import { markDone, useDone, type DoneRecord } from "./progress";

/*
 * A question inside the lesson, just after the part it asks about, as in
 * Axiom: a mono label, the prompt, an answer box and Check. The answer is
 * marked on the server; hints come one at a time on request, and the
 * explanation only once the answer is right. Nothing here is explain-back:
 * answers are numbers, formulas, a choice, or exactly what code prints.
 *
 * What kind of question it is, and any code it shows, comes from the
 * lesson's spec (content/lessons/<id>/lesson.ts); the page supplies the
 * prompt and the hints.
 */

type Kind = QuickQuestionSpec["kind"];

/** A quick question's shape, whether from a lesson's spec or a generated review. */
export type QuickShape = ReviewQuestion;

function modeOf(spec: QuickShape): string {
  switch (spec.kind) {
    case "number":
      return spec.code ? "Read the code" : "Quick · a number";
    case "expression":
      return "Quick · a formula";
    case "choice":
      return spec.code ? "Read the code" : "Quick · choose one";
    case "output":
      return "Read the code · what it prints";
  }
}

/** Plain text with `code` between backticks. */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? <Code key={index}>{part}</Code> : <Fragment key={index}>{part}</Fragment>,
      )}
    </>
  );
}

const QUIET = "text-small text-ink-faint underline-offset-4 hover:text-ink-secondary hover:underline";

/**
 * The frame every question shares, code questions included. As in Axiom,
 * the one tutor on the page talks about the question last turned to, so
 * each question says how it stands, and offers its own way to ask. Review
 * questions are generated, not part of the lesson, so the tutor leaves
 * them alone: they carry their own hints.
 */
export function QuestionFrame({
  id,
  number,
  total,
  heading,
  mode,
  done,
  code = false,
  review = false,
  children,
  onPointerDownCapture,
}: {
  id: string;
  number: number;
  total: number;
  /** The label at the top; "Question n of N" unless given. */
  heading?: string;
  mode: string;
  done: boolean;
  /** A code question: the tutor reads the code in the editor too. */
  code?: boolean;
  /** A review question from earlier lessons, outside the lesson's own count. */
  review?: boolean;
  children: ReactNode;
  onPointerDownCapture?: (event: PointerEvent) => void;
}) {
  const label = heading ?? `Question ${number} of ${total}`;
  const tutored = !review;

  useEffect(() => {
    if (tutored) reportQuestion(id, { label, finished: done, code });
  }, [tutored, id, label, done, code]);
  useEffect(() => (tutored ? () => forgetQuestion(id) : undefined), [tutored, id]);

  const askTutor = () => {
    activateQuestion(id);
    showTutor(true);
  };

  return (
    <section
      id={`question-${id}`}
      aria-labelledby={`${id}-heading`}
      data-question={review ? undefined : id}
      data-review={review ? id : undefined}
      data-done={done ? "true" : undefined}
      className="lesson-frame flex scroll-mt-6 flex-col gap-6 border-t-accent-500"
      onFocusCapture={tutored ? () => activateQuestion(id) : undefined}
      onPointerDownCapture={(event) => {
        if (tutored) activateQuestion(id);
        onPointerDownCapture?.(event);
      }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 id={`${id}-heading`} tabIndex={-1} className="font-mono text-mono-label font-normal text-ink-faint uppercase outline-none">
          {label}
        </h3>
        <Eyebrow as="span" className="text-ink-secondary">
          {mode}
        </Eyebrow>
      </div>
      {children}
      {tutored && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" onClick={askTutor} className={QUIET}>
            Ask the tutor about this question
          </button>
        </div>
      )}
    </section>
  );
}

function initialDraft(kind: Kind, answer: unknown): Answer {
  const given = answer as Answer | undefined;
  if (given?.kind === kind) return given;
  if (kind === "number") return { kind: "number", text: "" };
  if (kind === "expression") return { kind: "expression", latex: "" };
  if (kind === "output") return { kind: "output", text: "" };
  return { kind: "choice", selected: -1 };
}

export function Question({
  id,
  hints = [],
  children,
}: {
  id: string;
  /** Shown one at a time, on request; never the answer. */
  hints?: string[];
  /** The prompt. */
  children: ReactNode;
}) {
  const { lessonId, spec, number, total } = useQuestion<Kind>(id, ["number", "expression", "choice", "output"]);
  const done = useDone(id);
  return (
    <QuickQuestion
      id={id}
      spec={spec}
      number={number}
      total={total}
      hints={hints}
      done={done}
      mark={(answer, shown) => markAnswer(lessonId, id, answer, shown)}
      onSolved={(record) => markDone(id, record)}
    >
      {children}
    </QuickQuestion>
  );
}

/**
 * A quick question as the learner sees it: the prompt, an answer box,
 * Check and hints. Who marks it, and where a solved answer is kept, is up
 * to the caller: a lesson's own questions or the review at its top.
 */
export function QuickQuestion({
  id,
  spec,
  number,
  total,
  heading,
  review = false,
  hints,
  done,
  mark,
  onSolved,
  children,
}: {
  id: string;
  spec: QuickShape;
  number: number;
  total: number;
  heading?: string;
  review?: boolean;
  hints: string[];
  done: DoneRecord | null;
  mark: (answer: Answer, hintsShown: number) => Promise<MarkResult>;
  onSolved: (record: DoneRecord) => void;
  children: ReactNode;
}) {
  const kind = spec.kind;
  const formId = useId();
  const [draft, setDraft] = useState<Answer | null>(null);
  const [result, setResult] = useState<MarkResult | null>(null);
  const [shown, setShown] = useState(0);
  const [pending, startTransition] = useTransition();
  const current = draft ?? initialDraft(kind, done?.answer);
  const locked = done !== null;
  const resultId = `${formId}-result`;
  const code = "code" in spec ? spec.code : undefined;

  const edit = (next: Answer) => {
    setDraft(next);
    if (result && !result.correct) setResult(null);
  };

  const check = () => {
    if (locked) return;
    startTransition(async () => {
      try {
        const marked = await mark(current, shown);
        setResult(marked);
        if (marked.correct) onSolved({ answer: current, explanation: marked.explanation });
      } catch {
        setResult({ correct: false, message: "The answer could not be checked just now. Try again in a moment." });
      }
    });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    check();
  };

  // In a typed-out answer, Enter starts a new line; Ctrl+Enter checks it,
  // instead of running the editor's code.
  const onOutputKey = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      check();
    }
  };

  const explanation = done?.explanation ?? (result?.correct ? result.explanation : undefined);

  return (
    <QuestionFrame
      id={id}
      number={number}
      total={total}
      heading={heading}
      review={review}
      mode={modeOf(spec)}
      done={locked}
    >
      <form onSubmit={submit} aria-describedby={resultId} className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 text-body text-ink [&_pre]:my-3">{children}</div>
        {code ? <CodeBlock>{code}</CodeBlock> : null}

        {current.kind === "number" ? (
          <div className="flex max-w-[240px] flex-col gap-2">
            <label htmlFor={`${formId}-number`} className="block font-mono text-mono-label text-ink-faint uppercase">
              Your answer
            </label>
            <Input
              id={`${formId}-number`}
              inputMode="decimal"
              autoComplete="off"
              value={current.text}
              readOnly={locked}
              aria-invalid={result?.correct === false ? true : undefined}
              aria-describedby={resultId}
              onChange={(event) => edit({ kind: "number", text: event.target.value })}
            />
          </div>
        ) : null}

        {current.kind === "output" ? (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${formId}-output`} className="block font-mono text-mono-label text-ink-faint uppercase">
              What it prints
            </label>
            <textarea
              id={`${formId}-output`}
              rows={3}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              value={current.text}
              readOnly={locked}
              aria-invalid={result?.correct === false ? true : undefined}
              aria-describedby={resultId}
              onKeyDown={onOutputKey}
              onChange={(event) => edit({ kind: "output", text: event.target.value })}
              className="min-h-24 w-full resize-y border border-input bg-transparent px-3 py-2.5 font-mono text-log text-ink transition-colors placeholder:text-ink-faint hover:border-control-hover focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus aria-invalid:border-error"
            />
            <p className="text-small text-ink-faint">One line for each line it prints.</p>
          </div>
        ) : null}

        {current.kind === "expression" ? (
          <div className="max-w-[480px]">
            <MathsField
              label="Your answer"
              defaultValue={current.latex}
              disabled={locked}
              hint="Type / for a fraction and ^ for a power."
              onChange={(latex) => edit({ kind: "expression", latex })}
            />
          </div>
        ) : null}

        {current.kind === "choice" && spec.kind === "choice" ? (
          <fieldset className="flex flex-col gap-2" disabled={locked}>
            <legend className="sr-only">Choose one answer</legend>
            {spec.options.map((option, index) => {
              const checked = current.selected === index;
              return (
                <label
                  key={index}
                  className={`flex cursor-pointer items-start gap-3 border px-3 py-2.5 text-body ${
                    checked ? "border-focus bg-active-fill" : "border-hairline hover:border-input"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${formId}-choice`}
                    checked={checked}
                    onChange={() => edit({ kind: "choice", selected: index })}
                    className="mt-1 size-4 shrink-0 cursor-pointer appearance-none rounded-control border border-input bg-clip-content p-[3px] checked:border-focus checked:bg-focus"
                  />
                  <span>
                    <InlineCode text={option} />
                  </span>
                </label>
              );
            })}
          </fieldset>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          {locked ? null : (
            <Button type="submit" disabled={pending}>
              {pending ? "Checking" : "Check"}
            </Button>
          )}
          {!locked && shown < hints.length ? (
            <Button type="button" variant="secondary" onClick={() => setShown((n) => n + 1)}>
              {shown === 0 ? "Hint" : `Another hint (${shown + 1} of ${hints.length})`}
            </Button>
          ) : null}
          <div id={resultId} role="status" aria-live="polite" data-testid="result" className="flex flex-wrap items-center gap-3">
            {locked ? (
              <StatusTag status="passed">Correct</StatusTag>
            ) : result ? (
              <>
                <StatusTag status={result.correct ? "passed" : "failed"}>
                  {result.correct ? "Correct" : "Not yet"}
                </StatusTag>
                <p className="text-small text-ink-secondary">{result.message.replace(/^(Correct|Not yet)\.\s*/, "")}</p>
              </>
            ) : null}
          </div>
        </div>
      </form>

      {shown > 0 && !locked ? (
        <ol aria-label="Hints" className="flex flex-col gap-3 border-t border-hairline pt-5">
          {hints.slice(0, shown).map((hint, index) => (
            <li key={index} className="flex flex-col gap-1 text-body text-ink-secondary sm:flex-row sm:gap-3">
              <span className="shrink-0 font-mono text-mono-label text-ink-faint uppercase sm:pt-1">Hint {index + 1}</span>
              <span>
                <InlineCode text={hint} />
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      {explanation ? (
        <div data-testid="explanation" className="flex flex-col gap-3 border-t border-accent-500 pt-5">
          <Eyebrow>Why</Eyebrow>
          <p className="text-body text-ink">
            <InlineCode text={explanation} />
          </p>
        </div>
      ) : null}
    </QuestionFrame>
  );
}
