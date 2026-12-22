"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import {
  answerPracticeItem,
  appealPracticeItem,
  recordPracticeCodeRun,
  reportPracticeProblem,
  showPracticeHint,
  showPracticeSolution,
  startPracticeItem,
} from "@/app/(lesson)/lessons/actions";
import { Code, CodeBlock } from "@/components/lesson/code-block";
import { EditorSlot, turnEditorOnClick } from "@/components/lesson/code-question";
import { MathsField } from "@/components/maths/maths-field";
import { activateQuestion, forgetQuestion, reportQuestion } from "@/components/tutor/active-question";
import { openTutor } from "@/components/tutor/tutor-state";
import { setWorking } from "@/components/tutor/working";
import { KEPT_NOTICE, reloadIfStale, useKeptDraft } from "@/components/shell/stale";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Input } from "@/components/ui/input";
import { StatusTag } from "@/components/ui/status-tag";
import { useWorkbench, type TestRun } from "@/components/workbench/workbench";
import { finishEditorLock, holdEditorLock } from "@/lib/client/editor-lock";
import { editorIdOf } from "./practice-store";
import type { Answer } from "@/engine/assess/answers";
import { blankAnswer } from "@/engine/assess/blank";
import { proofText } from "@/engine/assess/logic/describe";
import type { LineIssue, ProofLine } from "@/engine/assess/logic/fitch";
import { parseFormula } from "@/engine/assess/logic/formula";
import { letters } from "@/engine/assess/logic/truth-table";
import type { CodeTask, FitchTask, WrittenTask } from "@/engine/learn/items";
import type { CodeContext, ReviewQuestion } from "@/engine/review/types";
import type { GradedView, QuestionView, SolutionView, Timing } from "@/lib/learn/view-types";
import { clockLine, timeWords, timingNote, type FirstAnswer } from "./timing-words";

// A proof's editor and its grading are typeset with KaTeX in the browser, so they load on demand, as in Axiom.
const WrittenEditor = dynamic(() => import("./written-editor").then((m) => m.WrittenEditor), {
  loading: () => <div className="min-h-40 border border-input" aria-hidden="true" />,
});
const WrittenFeedback = dynamic(() => import("./written-feedback").then((m) => m.WrittenFeedback));
// Axiom's logic tools come in their own chunks too, so a lesson without logic does not carry them.
const TruthTableInput = dynamic(() => import("./truth-table-input").then((m) => m.TruthTableInput), {
  loading: () => <div className="min-h-40 border border-hairline" aria-hidden="true" />,
});
const ValidityInput = dynamic(() => import("./validity-input").then((m) => m.ValidityInput), {
  loading: () => <div className="min-h-24 border border-hairline" aria-hidden="true" />,
});
const ProofEditor = dynamic(() => import("./proof-editor").then((m) => m.ProofEditor), {
  loading: () => <div className="min-h-40 border border-input" aria-hidden="true" />,
});
const ProofView = dynamic(() => import("./proof-editor").then((m) => m.ProofView));

/** A validity answer as it is being given: the verdict, and the row that shows an invalid one. */
type ValidityDraft = { valid: boolean | null; row: Record<string, boolean | null> };

/*
 * One practice question in the flow of a lesson, as Axiom's: a mono label,
 * whether it is quick (timed) or slow, the prompt, an answer box and Check.
 * A quick question is timed, as System 1 is: it stays covered, its prompt on
 * the server, until the learner presses Start, and then shows with its clock
 * running, timed on the server from that press. A slow question has no clock.
 * Answers are marked on the server; hints come one at a time from the
 * server and cost a little credit; after a first answer the worked solution
 * can be shown; a faulty question can be reported and set aside. Only the
 * first answer to a quick question counts. A code question is written in
 * the editor and counts once, when every test passes. A proof is written in
 * words and maths and graded against its rubric, with a second opinion when
 * the grade is close, and one fresh grading on appeal. Axiom's logic tools
 * have inputs of their own: a truth table's column, filled in row by row, and
 * a verdict on an argument, both quick; and a Fitch-style proof, written line
 * by line in the proof editor and checked by code, which is slow.
 */

/** Plain text with `code` between backticks. */
export function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text
        .split("`")
        .map((part, index) =>
          index % 2 === 1 ? <Code key={index}>{part}</Code> : <Fragment key={index}>{part}</Fragment>,
        )}
    </>
  );
}

/** Rendered on the server by renderMarkdown, which escapes raw HTML. A line of code or output too long for the page scrolls. */
function Html({ html, className }: { html: string; className?: string }) {
  return <div className={`[&_pre]:overflow-x-auto ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** What a question's code is, above it: Python needs no word, as every editor runs it. */
const CODE_LABEL: Record<NonNullable<CodeContext["lang"]> | "python", string | undefined> = {
  python: undefined,
  shell: "At the terminal",
  c: "In C",
  cpp: "In C++",
  ts: "In TypeScript",
  sql: "In SQL",
  sessions: "Two sessions in Postgres",
  dockerfile: "Dockerfile",
  yaml: "In YAML",
  text: "The file",
};

/** What the box for what a piece of code gives is called, and how to write in it. */
const OUTPUT_BOX = {
  program: { label: "What it prints", note: "One line for each line it prints." },
  rows: {
    label: "The rows it gives",
    note: "One line for each row, in order, with | between its values, such as Asha | 91. Leave out the column names. NULL is NULL.",
  },
};

const QUIET = "text-small text-ink-faint underline-offset-4 hover:text-ink-secondary hover:underline";

/**
 * Counts the time a question is on screen, so a quick question is timed
 * from when it can be read, not from when the page opened, as in Axiom.
 */
function useTimeOnScreen(ref: RefObject<HTMLElement | null>, active: boolean) {
  const time = useRef({ total: 0, since: null as number | null });
  useEffect(() => {
    const el = ref.current;
    if (!el || !active || typeof IntersectionObserver === "undefined") return;
    const t = time.current;
    const observer = new IntersectionObserver(
      ([e]) => {
        const half = e.intersectionRect.height >= (e.rootBounds?.height ?? innerHeight) / 2;
        const inView = e.intersectionRatio >= 0.5 || half;
        if (inView && t.since === null) t.since = performance.now();
        if (!inView && t.since !== null) {
          t.total += performance.now() - t.since;
          t.since = null;
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (t.since !== null) {
        t.total += performance.now() - t.since;
        t.since = null;
      }
    };
  }, [ref, active]);
  return () => {
    const t = time.current;
    const ms = t.total + (t.since === null ? 0 : performance.now() - t.since);
    return ms > 0 ? Math.round(ms) : null;
  };
}

/**
 * Puts the cursor in an element without scrolling anything. MathLive's
 * field scrolls itself into view when focused, whatever it is asked, so
 * every box around it is put back where it was.
 */
function focusInPlace(el: HTMLElement) {
  const kept: Array<[Element, number]> = [];
  for (let box = el.parentElement; box; box = box.parentElement) kept.push([box, box.scrollTop]);
  el.focus({ preventScroll: true });
  for (const [box, top] of kept) if (box.scrollTop !== top) box.scrollTop = top;
}

/** An answer sent that did not come back marked, in Axiom's words. */
const NOT_CHECKED = "Could not check your answer. Try again.";

/** What goes to the tutor with each message about a question: its code, its proof as it stands, or nothing. */
function workKind(kind: string | undefined): "code" | "draft" | null {
  if (kind === "code") return "code";
  return kind === "written" || kind === "fitch" ? "draft" : null;
}

function modeLine(view: QuestionView): string {
  // A long answer, a proof or a program, has no clock, as in Axiom.
  if (view.question?.kind === "code" || view.question?.kind === "written" || view.question?.kind === "fitch")
    return "Slow · take your time";
  if (view.clock) return `Quick · ${timeWords(view.clock.seconds * 1000)}`;
  // A short answer served before short answers were timed keeps the pace it was served with.
  return view.mode === "fluency"
    ? `Quick · about ${timeWords((view.seconds ?? 45) * 1000)}`
    : "Short answer · no clock";
}

/**
 * A timed question's clock, counting from the server's start: the time so
 * far, in milliseconds, ticking while it runs. The server's figure is taken
 * as the page was drawn, so a reload carries on where the clock was.
 */
function useClock(elapsedMs: number | null, running: boolean): number | null {
  const [base] = useState(() => (elapsedMs === null ? null : { at: performance.now(), elapsed: elapsedMs }));
  const [now, setNow] = useState<number | null>(base?.elapsed ?? null);
  useEffect(() => {
    if (!base || !running) return;
    const tick = () => setNow(base.elapsed + performance.now() - base.at);
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [base, running]);
  return now;
}

/** What every question does around its answer: hints, solution, report, and the tutor. */
function useQuestionState(view: QuestionView) {
  const router = useRouter();
  const [hints, setHints] = useState(view.hints);
  const [attempts, setAttempts] = useState(view.attempts);
  const [solution, setSolution] = useState<SolutionView | null>(view.solution);
  const [solved, setSolved] = useState(view.solved);
  const [voided, setVoided] = useState(view.voided);
  const [notice, setNotice] = useState<string | null>(null);
  /** A proof that cannot be graded, here or any more: its solution is the way on. */
  const [canReveal, setCanReveal] = useState(false);
  const [pending, startTransition] = useTransition();
  // Finished before the page was drawn: say how it went, since the result is not on show.
  const [earlier] = useState(view.solved || view.revealed || view.voided);
  const done = solution !== null || voided;
  const over = done || view.closed;

  // The tutor talks about the question last turned to, so it needs to know how each stands.
  useEffect(() => {
    reportQuestion(view.instanceId, {
      label: view.label,
      finished: done,
      work: workKind(view.question?.kind),
      attempts,
    });
  }, [view.instanceId, view.label, done, view.question?.kind, attempts]);
  useEffect(() => () => forgetQuestion(view.instanceId), [view.instanceId]);

  /** Answering or finishing a question moves the page on: the count and, at the end, the summary. */
  const finished = () => startTransition(() => router.refresh());

  /** A call that did not reach Bedrock: the page reloads if Bedrock was updated, and otherwise says so. */
  const failed = (error: unknown, message = "That did not reach Bedrock. Check your connection and try again.") => {
    if (!reloadIfStale(error)) setNotice(message);
  };

  const hint = () =>
    startTransition(async () => {
      try {
        const r = await showPracticeHint(view.instanceId);
        if (r.ok) setHints(r.hints);
        else setNotice(r.message);
      } catch (error) {
        failed(error);
      }
    });

  const reveal = () =>
    startTransition(async () => {
      try {
        const r = await showPracticeSolution(view.instanceId);
        if (r.ok) {
          setSolution(r.solution);
          finished();
        } else setNotice(r.message);
      } catch (error) {
        failed(error);
      }
    });

  const report = (note: string) =>
    startTransition(async () => {
      try {
        const r = await reportPracticeProblem(view.instanceId, note);
        if (r.ok) {
          setVoided(true);
          finished();
        } else setNotice(r.message);
      } catch (error) {
        failed(error);
      }
    });

  return {
    hints,
    attempts,
    setAttempts,
    solution,
    setSolution,
    solved,
    setSolved,
    voided,
    notice,
    setNotice,
    failed,
    canReveal,
    setCanReveal,
    pending,
    earlier,
    done,
    over,
    finished,
    hint,
    reveal,
    report,
  };
}

type State = ReturnType<typeof useQuestionState>;

/**
 * A question's label and, beside it, its mode or its clock: the same before
 * Start and after, so pressing Start never moves the question. Side by side
 * where the clock's longest words fit beside the longest label ("Question 15
 * of 15" and "Quick · over an hour, over 1 min 15 s" take 414 px with the gap
 * between them), and one under the other where they might not, so the clock's
 * words changing as it runs never move the question either.
 */
function QuestionHeader({ id, label, mode }: { id: string; label: string; mode: ReactNode }) {
  return (
    <div className="@container">
      <div className="flex flex-col gap-1 @min-[26rem]:flex-row @min-[26rem]:items-baseline @min-[26rem]:justify-between @min-[26rem]:gap-3">
        <h3
          id={`${id}-heading`}
          tabIndex={-1}
          data-part="block-label"
          className="font-mono text-mono-label font-normal text-ink-faint uppercase outline-none"
        >
          {label}
        </h3>
        {mode}
      </div>
    </div>
  );
}

/** A question's mode when it has no clock running: quick and its time, or slow. */
function ModeLine({ view }: { view: QuestionView }) {
  return (
    <Eyebrow as="span" className="text-ink-secondary">
      {modeLine(view)}
    </Eyebrow>
  );
}

/** The frame every practice question shares, quick or code. */
function Frame({
  view,
  state,
  frame,
  children,
  mode,
  onPointerDownCapture,
}: {
  view: QuestionView;
  state: State;
  frame: RefObject<HTMLElement | null>;
  children: ReactNode;
  /** In place of the mode line: a timed question's clock. */
  mode?: ReactNode;
  onPointerDownCapture?: (event: PointerEvent) => void;
}) {
  const [reporting, setReporting] = useState(false);
  const [note, setNote] = useState("");
  const { over, voided, done, solution, solved, earlier, notice, attempts } = state;
  const askTutor = () => {
    activateQuestion(view.instanceId);
    openTutor();
  };
  const id = view.instanceId;

  return (
    <section
      ref={frame}
      id={`question-${id}`}
      aria-labelledby={`${id}-heading`}
      data-question={id}
      data-template={view.templateId}
      data-review={view.review ? "true" : undefined}
      data-done={done ? "true" : undefined}
      className="lesson-frame flex scroll-mt-6 flex-col gap-6 border-t-accent-500"
      onFocusCapture={() => activateQuestion(id)}
      onPointerDownCapture={(event) => {
        activateQuestion(id);
        onPointerDownCapture?.(event);
      }}
    >
      <QuestionHeader id={id} label={view.label} mode={mode ?? <ModeLine view={view} />} />

      {children}

      {notice ? (
        <p role="status" className="text-small text-ink-secondary">
          {notice}
        </p>
      ) : null}

      {state.hints.length > 0 && !done ? (
        <ol aria-label="Hints" className="flex flex-col gap-3 border-t border-hairline pt-5">
          {state.hints.map((h, index) => (
            <li key={index} className="flex flex-col gap-1 text-body text-ink-secondary sm:flex-row sm:gap-3">
              <span className="shrink-0 font-mono text-mono-label text-ink-faint uppercase sm:pt-1">
                Hint {index + 1}
              </span>
              <span>
                <InlineCode text={h} />
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      {voided ? (
        <p
          role="status"
          data-testid="reported"
          className="max-w-measure border-t border-hairline pt-5 text-body text-ink-secondary"
        >
          Thanks. This question is removed.
        </p>
      ) : solution ? (
        <div data-testid="solution" className="flex flex-col gap-3 border-t border-accent-500 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <Eyebrow>{solved ? "Solution" : "Worked solution"}</Eyebrow>
            {earlier ? (
              <StatusTag status={solved ? "passed" : "idle"}>
                {solved
                  ? view.rightFirstTime
                    ? "Right first time"
                    : "Solved"
                  : view.review
                    ? // A recall question answered wrong shows its solution at once: missed, not shown.
                      "Missed"
                    : "Solution shown"}
              </StatusTag>
            ) : null}
          </div>
          {solution.kind === "quick" ? (
            <>
              <Html html={solution.answerHtml} className="text-body text-ink [&_p]:my-0 [&_pre]:my-2" />
              <p className="text-body text-ink">
                <InlineCode text={solution.explanation} />
              </p>
            </>
          ) : solution.kind === "written" ? (
            <Html
              html={solution.html}
              className="flex flex-col gap-3 text-body text-ink [&_.katex-display]:overflow-x-auto [&_p]:my-0"
            />
          ) : solution.kind === "fitch" ? (
            <ProofView lines={solution.lines} />
          ) : (
            <CodeBlock>{solution.code}</CodeBlock>
          )}
          {view.freshOne && !solved ? (
            <p data-testid="fresh-one" className="max-w-measure text-body text-ink-secondary">
              A new one like it is below. Get it right to finish.{" "}
              <a href={`#question-${view.freshOne.instanceId}`} className="text-link underline underline-offset-4">
                Go to {view.freshOne.label.toLowerCase()}
              </a>
            </p>
          ) : view.review && !solved ? (
            <p data-testid="missed-recall" className="max-w-measure text-body text-ink-secondary">
              Done. Reviews only need an answer.
            </p>
          ) : null}
        </div>
      ) : view.closed ? (
        <p data-testid="unanswered" className="border-t border-hairline pt-5 text-body text-ink-secondary">
          {attempts > 0 ? "Practice ended before you got this right." : "Practice ended before you answered this."}
        </p>
      ) : null}

      {reporting && !over ? (
        <form
          className="flex flex-col gap-3 border-t border-hairline pt-5"
          onSubmit={(e) => {
            e.preventDefault();
            state.report(note);
            setReporting(false);
          }}
        >
          <label htmlFor={`${id}-report`} className="block font-mono text-mono-label text-ink-faint uppercase">
            What is wrong with this question? (optional)
          </label>
          <textarea
            id={`${id}-report`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={2000}
            className="block w-full resize-y border border-input bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-disabled sm:text-small"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="secondary" disabled={state.pending}>
              Report and remove it
            </Button>
            <Button type="button" variant="tertiary" onClick={() => setReporting(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {!voided || (!over && !reporting) ? (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {!voided ? (
            <button type="button" onClick={askTutor} className={QUIET}>
              Ask the tutor about this question
            </button>
          ) : null}
          {!over && !reporting ? (
            <button type="button" onClick={() => setReporting(true)} className={QUIET}>
              Report a problem
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** The buttons beside Check: hints, and once answered, the solution. */
function HelpButtons({ state, attempted, total }: { state: State; attempted: boolean; total: number }) {
  if (state.over) return null;
  return (
    <>
      {state.hints.length < total ? (
        <Button type="button" variant="secondary" onClick={state.hint} disabled={state.pending}>
          {state.hints.length === 0 ? "Hint" : `Another hint (${state.hints.length + 1} of ${total})`}
        </Button>
      ) : null}
      {attempted || state.canReveal ? (
        <Button type="button" variant="secondary" onClick={state.reveal} disabled={state.pending}>
          Show solution
        </Button>
      ) : null}
    </>
  );
}

function initialDraft(kind: ReviewQuestion["kind"], answer: Answer | null): Answer {
  if (answer?.kind === kind) return answer;
  if (kind === "number") return { kind: "number", text: "" };
  if (kind === "expression") return { kind: "expression", latex: "" };
  if (kind === "output") return { kind: "output", text: "" };
  if (kind === "word") return { kind: "word", text: "" };
  if (kind === "truth-table") return { kind: "truth-table", column: [] };
  if (kind === "validity") return { kind: "validity", valid: false };
  return { kind: "choice", selected: -1 };
}

/** How many rows a sentence's truth table has. */
const rowCount = (formula: string) => 2 ** letters(parseFormula(formula)).length;

/** The answer a logic question's draft makes, or what is still missing; other kinds answer as drafted. */
function logicAnswer(
  question: ReviewQuestion,
  table: Array<boolean | null>,
  verdict: ValidityDraft,
  current: Answer,
): Answer | string {
  if (question.kind === "truth-table") {
    const total = rowCount(question.formula);
    const column = Array.from({ length: total }, (_, i) => table[i] ?? null);
    return column.some((v) => v === null)
      ? `Fill in all ${total} rows first.`
      : { kind: "truth-table", column: column as boolean[] };
  }
  if (question.kind === "validity") {
    if (verdict.valid === null) return "Say whether the argument is valid first.";
    if (verdict.valid) return { kind: "validity", valid: true };
    const names = letters(...question.premises.map(parseFormula), parseFormula(question.conclusion));
    if (names.some((n) => verdict.row[n] == null)) return "Give every letter a value in your row first.";
    return {
      kind: "validity",
      valid: false,
      counterexample: Object.fromEntries(names.map((n) => [n, verdict.row[n] as boolean])),
    };
  }
  return current;
}

type Result = { correct: boolean; message: string; wrongRows?: number[] };

function QuickQuestion({
  view,
  question,
  justStarted = false,
}: {
  view: QuestionView;
  question: ReviewQuestion;
  /** Uncovered by Start just now: the cursor goes to the answer. */
  justStarted?: boolean;
}) {
  const state = useQuestionState(view);
  const frame = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const formId = useId();
  const [draft, setDraft] = useState<Answer | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const elapsed = useTimeOnScreen(frame, !state.over);
  // A timed question's clock runs from Start until the first answer, which is the one that counts.
  const [first, setFirst] = useState<FirstAnswer | null>(null);
  const answered: FirstAnswer | null =
    first ??
    (view.clock?.answeredMs != null ? { ms: view.clock.answeredMs, right: view.clock.answeredRight !== false } : null);
  // The latest answer's time, from Start: the note under a right answer is about that answer, never an earlier one.
  const [timing, setTiming] = useState<Timing | null>(null);
  const clockRunning = view.clock !== null && state.attempts === 0 && !state.over;
  const clockNow = useClock(view.clock?.elapsedMs ?? null, clockRunning);
  // While the clock runs, the editor is locked: a question about code is answered by reading it, not running it.
  useEffect(() => {
    if (!clockRunning) return;
    return holdEditorLock(view.instanceId, view.label);
  }, [clockRunning, view.instanceId, view.label]);
  // Answered or over, here or before a reload: another tab still showing it running holds the editor no longer.
  const clockStopped = view.clock !== null && !clockRunning;
  useEffect(() => {
    if (clockStopped) finishEditorLock(view.instanceId);
  }, [clockStopped, view.instanceId]);

  // The cursor goes to the answer without scrolling: the question stays where Start was pressed.
  useEffect(() => {
    if (!justStarted) return;
    const target = form.current?.querySelector<HTMLElement>(
      "input:not([type=radio]), textarea, math-field, input[type=radio], button[aria-pressed]",
    );
    if (target) focusInPlace(target);
  }, [justStarted]);
  const current = draft ?? initialDraft(question.kind, view.answer);
  const locked = state.over;
  const resultId = `${formId}-result`;
  const code = "code" in question ? question.code : undefined;
  const lang = "lang" in question ? question.lang : undefined;
  const command = "command" in question ? question.command : undefined;
  const box = OUTPUT_BOX[lang === "sql" || lang === "sessions" ? "rows" : "program"];
  // A truth table's column and a verdict on an argument are drafted with gaps, and sent only once complete.
  const [table, setTable] = useState<Array<boolean | null>>(
    view.answer?.kind === "truth-table" ? view.answer.column : [],
  );
  const [verdict, setVerdict] = useState<ValidityDraft>(
    view.answer?.kind === "validity"
      ? { valid: view.answer.valid, row: view.answer.counterexample ?? {} }
      : { valid: null, row: {} },
  );
  // The rows the last check found wrong, each cleared as it is changed.
  const [wrongRows, setWrongRows] = useState<number[]>([]);

  const edit = (next: Answer) => {
    setDraft(next);
    if (result && !result.correct) setResult(null);
  };

  // Kept through a reload, should Bedrock be updated while the question is open.
  useKeptDraft(
    `answer:${view.instanceId}`,
    { current, table, verdict },
    (kept) => {
      setDraft(kept.current);
      setTable(kept.table);
      setVerdict(kept.verdict);
      state.setNotice(KEPT_NOTICE);
    },
    !locked,
  );

  /** Marks the answer drafted, or the one given: the maths field's own, at once on Enter. */
  const check = async (given?: Answer) => {
    if (locked || state.pending) return;
    const answer = logicAnswer(question, table, verdict, given ?? current);
    if (typeof answer === "string") {
      // Not sent: an unfinished table or verdict is not an answer, so it costs nothing.
      setResult({ correct: false, message: `Not yet. ${answer}` });
      return;
    }
    // Nor is nothing typed or chosen: Check or Enter pressed too soon spends nothing.
    const blank = blankAnswer(answer);
    if (blank) {
      setResult({ correct: false, message: blank });
      return;
    }
    let r: Awaited<ReturnType<typeof answerPracticeItem>>;
    try {
      r = await answerPracticeItem(view.instanceId, answer, elapsed());
    } catch (error) {
      state.failed(error, NOT_CHECKED);
      return;
    }
    if (!r.ok) {
      setResult({ correct: false, message: r.message });
      return;
    }
    state.setAttempts((n) => n + 1);
    setResult(r.result);
    setWrongRows(r.result.wrongRows ?? []);
    setTiming(r.timing ?? null);
    if (r.timing?.attempt === 1) setFirst({ ms: r.timing.ms, right: r.result.correct });
    if (r.solved) state.setSolved(true);
    // Solved, or a recall question answered wrong, which shows its worked solution at once.
    if (r.solution) state.setSolution(r.solution);
    // Any answer moves the page on: the count, and the summary once every question is done.
    state.finished();
  };

  const [checking, startChecking] = useTransition();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    startChecking(check);
  };

  // In a typed-out answer, Enter starts a new line; Ctrl+Enter checks it.
  const onOutputKey = (event: KeyboardEvent) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      startChecking(check);
    }
  };

  // The clock is the label itself, never wrapped in another box: a wrapper's own line height stood
  // taller than the label's, so the header grew and the question moved down when Start was pressed.
  const clock = view.clock ? (
    <Eyebrow
      as="span"
      role="timer"
      data-testid="clock"
      aria-label={clockLine(view.clock.seconds, clockNow, answered).replace("Quick · ", "Timed: ")}
      className="text-ink-secondary"
    >
      {clockLine(view.clock.seconds, clockNow, answered)}
    </Eyebrow>
  ) : undefined;

  return (
    <Frame view={view} state={state} frame={frame} mode={clock}>
      <form ref={form} onSubmit={submit} aria-describedby={resultId} className="flex flex-col gap-5">
        <Html html={view.promptHtml} className="flex flex-col gap-3 text-body text-ink [&_p]:my-0 [&_pre]:my-3" />
        {code ? <CodeBlock label={CODE_LABEL[lang ?? "python"]}>{code}</CodeBlock> : null}
        {command ? <CodeBlock label="Run with">{command}</CodeBlock> : null}

        {question.kind === "truth-table" ? (
          <TruthTableInput
            formula={question.formula}
            value={table}
            wrongRows={wrongRows}
            disabled={locked}
            onChange={(next) => {
              const changed = next.findIndex((v, i) => v !== table[i]);
              setTable(next);
              setWrongRows((rows) => rows.filter((r) => r !== changed));
              if (result && !result.correct) setResult(null);
            }}
          />
        ) : null}

        {question.kind === "validity" ? (
          <ValidityInput
            premises={question.premises}
            conclusion={question.conclusion}
            value={verdict}
            disabled={locked}
            onChange={(next) => {
              setVerdict(next);
              if (result && !result.correct) setResult(null);
            }}
          />
        ) : null}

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

        {current.kind === "word" ? (
          <div className="flex max-w-[320px] flex-col gap-2">
            <label htmlFor={`${formId}-word`} className="block font-mono text-mono-label text-ink-faint uppercase">
              Your answer
            </label>
            <Input
              id={`${formId}-word`}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              value={current.text}
              readOnly={locked}
              aria-invalid={result?.correct === false ? true : undefined}
              aria-describedby={resultId}
              onChange={(event) => edit({ kind: "word", text: event.target.value })}
            />
            <p className="text-small text-ink-faint">A word or a name.</p>
          </div>
        ) : null}

        {current.kind === "output" ? (
          <div className="flex flex-col gap-2">
            <label htmlFor={`${formId}-output`} className="block font-mono text-mono-label text-ink-faint uppercase">
              {box.label}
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
              className="block min-h-24 w-full resize-y border border-input bg-transparent px-3 py-2.5 font-mono text-log text-ink placeholder:text-disabled aria-invalid:border-error"
            />
            <p className="text-small text-ink-faint">{box.note}</p>
          </div>
        ) : null}

        {current.kind === "expression" ? (
          <div className="max-w-[480px]">
            <MathsField
              label="Your answer"
              defaultValue={current.latex}
              disabled={locked}
              hint="Type / for a fraction and ^ for a power."
              autoFocus={justStarted}
              onChange={(latex) => edit({ kind: "expression", latex })}
              // Enter checks, as in every other answer box; on a phone the maths keyboard's own
              // Enter key does, so Check need not be found under it. The field's value is the
              // answer: the draft may not have caught up with the last key.
              onSubmit={(latex) => {
                const answer: Answer = { kind: "expression", latex };
                edit(answer);
                startChecking(() => check(answer));
              }}
            />
          </div>
        ) : null}

        {current.kind === "choice" && question.kind === "choice" ? (
          <fieldset className="flex flex-col gap-2" disabled={locked}>
            <legend className="sr-only">Choose one option</legend>
            {question.options.map((option, index) => {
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
                    aria-label={view.choices?.[index]?.label}
                    onChange={() => edit({ kind: "choice", selected: index })}
                    className="mt-1 size-4 shrink-0 cursor-pointer appearance-none rounded-control border border-input bg-clip-content p-[3px] checked:border-focus checked:bg-focus"
                  />
                  {view.choices?.[index] !== undefined ? (
                    <Html
                      html={view.choices[index].html}
                      className="min-w-0 [&_code]:border [&_code]:border-hairline [&_code]:bg-raised [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_code]:text-ink [&_pre]:m-0 [&_pre]:overflow-x-auto [&_pre]:font-mono [&_pre]:text-log [&_pre>code]:border-0 [&_pre>code]:bg-transparent [&_pre>code]:p-0 [&_pre>code]:text-[1em]"
                    />
                  ) : (
                    <span>
                      <InlineCode text={option} />
                    </span>
                  )}
                </label>
              );
            })}
          </fieldset>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          {locked ? null : (
            <Button type="submit" disabled={checking}>
              {checking ? "Checking" : "Check"}
            </Button>
          )}
          <HelpButtons state={state} attempted={state.attempts > 0} total={view.hintsTotal} />
          <div
            id={resultId}
            role="status"
            aria-live="polite"
            data-testid="result"
            className="flex flex-wrap items-center gap-3"
          >
            {state.solved && !result ? (
              <StatusTag status="passed">Correct</StatusTag>
            ) : result ? (
              <>
                <StatusTag status={result.correct ? "passed" : "failed"}>
                  {result.correct ? "Correct" : "Not yet"}
                </StatusTag>
                <p className="text-small text-ink-secondary">{result.message.replace(/^(Correct|Not yet)\.\s*/, "")}</p>
                {timing && result.correct ? (
                  <p data-testid="timing" className="text-small text-ink-secondary">
                    {timingNote(timing)}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </form>
    </Frame>
  );
}

function WrittenQuestion({ view, question }: { view: QuestionView; question: WrittenTask }) {
  const state = useQuestionState(view);
  const frame = useRef<HTMLElement>(null);
  const formId = useId();
  const [text, setText] = useState(view.answer?.kind === "written" ? view.answer.text : "");
  const [graded, setGraded] = useState<GradedView | null>(view.grading);
  const [checking, startChecking] = useTransition();
  const locked = state.over;
  const resultId = `${formId}-result`;
  const { setAttempts, setSolved, setSolution, finished, setNotice, setCanReveal } = state;

  // The tutor reads the proof as it stands, so "am I close?" needs no pasting.
  useEffect(() => setWorking(view.instanceId, locked ? null : text), [view.instanceId, locked, text]);
  useEffect(() => () => setWorking(view.instanceId, null), [view.instanceId]);

  // Kept through a reload, should Bedrock be updated while the proof is being written.
  useKeptDraft(
    `proof:${view.instanceId}`,
    text,
    (kept) => {
      setText(kept);
      setNotice(KEPT_NOTICE);
    },
    !locked,
  );

  const settle = (r: Awaited<ReturnType<typeof answerPracticeItem>>, counted: boolean) => {
    if (!r.ok) {
      setNotice(r.message);
      if (r.canReveal) setCanReveal(true);
      return;
    }
    setNotice(null);
    if (counted) setAttempts((n) => n + 1);
    if (r.result.rubric) setGraded({ correct: r.result.correct, message: r.result.message, rubric: r.result.rubric });
    if (r.solved) {
      setSolved(true);
      setSolution(r.solution);
    }
    if (counted || r.solved) finished();
  };

  const check = () => {
    if (locked || checking) return;
    if (text.trim() === "") {
      setNotice("Write an answer first.");
      return;
    }
    startChecking(async () => {
      try {
        settle(await answerPracticeItem(view.instanceId, { kind: "written", text }, null), true);
      } catch (error) {
        if (!reloadIfStale(error)) setNotice(NOT_CHECKED);
      }
    });
  };

  const appeal = async (note: string) => {
    try {
      settle(await appealPracticeItem(view.instanceId, note), false);
    } catch (error) {
      if (!reloadIfStale(error)) setNotice("The new grading failed. Try again.");
    }
  };

  return (
    <Frame view={view} state={state} frame={frame}>
      <form
        aria-describedby={resultId}
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <Html
          html={view.promptHtml}
          className="flex flex-col gap-3 text-body text-ink [&_.katex-display]:overflow-x-auto [&_p]:my-0 [&_pre]:my-3"
        />
        <p className="text-small text-ink-secondary">Marked on: {question.criteria.join(" · ")}.</p>
        <WrittenEditor
          id={`${formId}-proof`}
          label={GENRE_LABEL[question.genre]}
          value={text}
          readOnly={locked}
          invalid={graded?.correct === false}
          describedBy={resultId}
          onSubmit={check}
          onChange={(next) => {
            setText(next);
            setNotice(null);
          }}
        />

        <div className="flex flex-wrap items-center gap-4">
          {locked ? null : (
            <Button type="submit" disabled={checking}>
              {checking ? "Grading" : "Check"}
            </Button>
          )}
          <HelpButtons state={state} attempted={state.attempts > 0} total={view.hintsTotal} />
          <div
            id={resultId}
            role="status"
            aria-live="polite"
            data-testid="result"
            className="flex flex-wrap items-center gap-3"
          >
            {checking ? (
              <p className="text-small text-ink-secondary">Grading takes up to a minute.</p>
            ) : graded ? (
              <>
                <StatusTag status={graded.correct ? "passed" : "failed"}>
                  {graded.correct ? "Correct" : "Not yet"}
                </StatusTag>
                <p className="text-small text-ink-secondary">{graded.message.replace(/^(Correct|Not yet)\.\s*/, "")}</p>
              </>
            ) : state.solved ? (
              <StatusTag status="passed">Correct</StatusTag>
            ) : null}
          </div>
        </div>

        {graded ? (
          <WrittenFeedback feedback={graded.rubric} correct={graded.correct} onAppeal={locked ? undefined : appeal} />
        ) : null}
      </form>
    </Frame>
  );
}

/** What the box for a written answer is called, by its genre. */
const GENRE_LABEL: Record<WrittenTask["genre"], string> = {
  proof: "Your proof",
  argument: "Your argument",
  objection: "Your objection and reply",
};

/** The lines a Fitch proof starts with: its premises, then a line to write on. */
const startingLines = (question: FitchTask): ProofLine[] => [
  ...question.premises.map((p) => ({ depth: 0, formula: p, rule: "PR", cites: "" })),
  { depth: 0, formula: "", rule: "", cites: "" },
];

/**
 * A Fitch-style proof, as in Axiom: written line by line in the proof
 * editor, slow and untimed, and checked by code on the server, which points
 * at each line that fails and why, never at the fix.
 */
function FitchQuestion({ view, question }: { view: QuestionView; question: FitchTask }) {
  const state = useQuestionState(view);
  const frame = useRef<HTMLElement>(null);
  const formId = useId();
  const [lines, setLines] = useState<ProofLine[]>(
    view.answer?.kind === "fitch" ? view.answer.lines : startingLines(question),
  );
  const [result, setResult] = useState<{ correct: boolean; message: string } | null>(null);
  const [issues, setIssues] = useState<LineIssue[]>([]);
  const [checking, startChecking] = useTransition();
  const locked = state.over;
  const resultId = `${formId}-result`;
  const { setAttempts, setSolved, setSolution, finished, setNotice } = state;

  // The tutor reads the proof as it stands, the lines written so far.
  useEffect(() => {
    const written = lines.filter((l) => l.formula.trim() !== "" || l.rule !== "");
    setWorking(view.instanceId, locked || written.length <= question.premises.length ? null : proofText(written));
  }, [view.instanceId, locked, lines, question.premises.length]);
  useEffect(() => () => setWorking(view.instanceId, null), [view.instanceId]);

  // Kept through a reload, should Bedrock be updated while the proof is being written.
  useKeptDraft(
    `fitch:${view.instanceId}`,
    lines,
    (kept) => {
      setLines(kept);
      setNotice(KEPT_NOTICE);
    },
    !locked,
  );

  const check = () => {
    if (locked || checking) return;
    const written = lines.filter((l) => l.formula.trim() !== "" || l.rule !== "");
    if (written.length <= question.premises.length) {
      setNotice("Write a line of your proof first.");
      return;
    }
    startChecking(async () => {
      try {
        const r = await answerPracticeItem(view.instanceId, { kind: "fitch", lines: written }, null);
        if (!r.ok) {
          setNotice(r.message);
          return;
        }
        setNotice(null);
        setAttempts((n) => n + 1);
        setResult(r.result);
        setIssues(r.result.lineIssues ?? []);
        if (r.solved) {
          setSolved(true);
          setSolution(r.solution);
        }
        finished();
      } catch (error) {
        if (!reloadIfStale(error)) setNotice(NOT_CHECKED);
      }
    });
  };

  return (
    <Frame view={view} state={state} frame={frame}>
      <form
        aria-describedby={resultId}
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          check();
        }}
      >
        <Html html={view.promptHtml} className="flex flex-col gap-3 text-body text-ink [&_p]:my-0 [&_pre]:my-3" />
        <ProofEditor
          lines={lines}
          rules={question.rules}
          issues={result?.correct ? [] : issues}
          readOnly={locked}
          onChange={(next) => {
            setLines(next);
            setNotice(null);
          }}
        />
        <div className="flex flex-wrap items-center gap-4">
          {locked ? null : (
            <Button type="submit" disabled={checking}>
              {checking ? "Checking" : "Check"}
            </Button>
          )}
          <HelpButtons state={state} attempted={state.attempts > 0} total={view.hintsTotal} />
          <div
            id={resultId}
            role="status"
            aria-live="polite"
            data-testid="result"
            className="flex flex-wrap items-center gap-3"
          >
            {state.solved && !result ? (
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
    </Frame>
  );
}

function CodeQuestion({ view, question }: { view: QuestionView; question: CodeTask }) {
  const state = useQuestionState(view);
  const frame = useRef<HTMLElement>(null);
  const { layout, activeId, activate, inlineWork, addItem } = useWorkbench();
  const editorId = editorIdOf(view.instanceId);
  const phone = layout === "phone";
  const active = activeId === editorId;
  const [lastRun, setLastRun] = useState<TestRun | null>(null);
  const { setAttempts, setSolved, setSolution, finished, setNotice, failed } = state;
  const over = state.over;

  // Each test run comes back here. Held in a ref, so registering with the editor
  // below depends only on the question: a handler that changed with every render
  // would register it afresh after each one, and the editor's update would render
  // it again, round and round, starving any refresh of the page.
  const onTestRun = useRef<(run: TestRun) => void>(() => {});
  useEffect(() => {
    onTestRun.current = (run) => {
      setLastRun(run);
      if (over) return;
      setAttempts((n) => n + 1);
      // The code itself is kept in the editor's storage, so a reload for an update loses nothing.
      void recordPracticeCodeRun(view.instanceId, run).then((r) => {
        if (!r.ok) return setNotice(r.message);
        if (r.solved) {
          setSolved(true);
          setSolution(r.solution);
        }
        // A run answers the question, and the first can complete the lesson.
        finished();
      }, failed);
    };
  });

  // The editor beside the lesson can hold this question, and its test runs come back here.
  const registered = !over || state.solution !== null;
  const { fileName, starterCode, tests } = question;
  const label = view.label.replace(/ of \d+$/, "");
  useEffect(() => {
    if (!registered) return;
    return addItem({ id: editorId, fileName, starterCode, tests, label }, (run) => onTestRun.current(run));
  }, [addItem, editorId, fileName, starterCode, tests, label, registered]);

  return (
    <Frame view={view} state={state} frame={frame} onPointerDownCapture={turnEditorOnClick(editorId, phone, activate)}>
      <Html html={view.promptHtml} className="flex flex-col gap-3 text-body text-ink [&_p]:my-0 [&_pre]:my-3" />

      <EditorSlot
        id={editorId}
        phone={phone}
        active={active}
        activate={activate}
        inlineWork={inlineWork}
        phoneLabel="Write the code here"
      />

      <details className="group border border-hairline">
        <summary className="cursor-pointer px-4 py-3 text-small text-ink transition-colors hover:bg-raised">
          See the tests
        </summary>
        <pre
          tabIndex={0}
          className="dark overflow-x-auto border-t border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
        >
          {question.tests}
        </pre>
      </details>

      <div className="flex flex-wrap items-center gap-4">
        <HelpButtons state={state} attempted={state.attempts > 0} total={view.hintsTotal} />
        <div role="status" aria-live="polite" data-testid="result" className="flex flex-wrap items-center gap-3">
          {state.solved ? (
            <StatusTag status="passed">Every test passes</StatusTag>
          ) : lastRun && !over ? (
            <p className="text-small text-ink-secondary">
              {lastRun.passed} of {lastRun.total} tests pass.
            </p>
          ) : null}
        </div>
      </div>
    </Frame>
  );
}

/**
 * A timed question before Start: its label, its time, and the button that
 * shows it and starts its clock together. Its prompt has not left the
 * server, so it cannot be read ahead.
 */
function CoveredQuestion({ view, onStart }: { view: QuestionView; onStart: (shown: QuestionView) => void }) {
  const [pending, startTransition] = useTransition();
  const [notice, setNotice] = useState<string | null>(null);
  const id = view.instanceId;
  const start = () =>
    startTransition(async () => {
      try {
        const r = await startPracticeItem(id);
        if (r.ok)
          onStart({
            ...view,
            covered: false,
            promptHtml: r.promptHtml,
            question: r.question,
            choices: r.choices,
            clock: r.clock,
          });
        else setNotice(r.message);
      } catch (error) {
        if (!reloadIfStale(error)) setNotice("That did not reach Bedrock. Check your connection and try again.");
      }
    });

  return (
    <section
      id={`question-${id}`}
      aria-labelledby={`${id}-heading`}
      data-question={id}
      data-template={view.templateId}
      data-review={view.review ? "true" : undefined}
      data-covered="true"
      className="lesson-frame flex scroll-mt-6 flex-col gap-6 border-t-accent-500"
    >
      <QuestionHeader id={id} label={view.label} mode={<ModeLine view={view} />} />
      <p className="max-w-measure text-body text-ink-secondary">Press Start to see the question.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" onClick={start} disabled={pending}>
          {pending ? "Starting" : "Start"}
        </Button>
        {notice ? (
          <p role="status" className="text-small text-ink-secondary">
            {notice}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/**
 * A timed question: covered until Start, then a quick question with its
 * clock. What Start brought stands until the page is drawn again with the
 * question uncovered, so nothing typed is lost between the two.
 */
function TimedQuestion({ view }: { view: QuestionView }) {
  const [started, setStarted] = useState<QuestionView | null>(null);
  const shown = view.covered ? started : view;
  if (
    !shown?.question ||
    shown.question.kind === "code" ||
    shown.question.kind === "written" ||
    shown.question.kind === "fitch"
  ) {
    return <CoveredQuestion view={view} onStart={setStarted} />;
  }
  return <QuickQuestion view={shown} question={shown.question} justStarted={started !== null} />;
}

/** A practice question, quick, code or proof, as the set served it. */
export function PracticeQuestion({ view }: { lessonId: string; view: QuestionView }) {
  if (view.clock) return <TimedQuestion view={view} />;
  const question = view.question;
  if (!question) return null;
  if (question.kind === "code") return <CodeQuestion view={view} question={question} />;
  if (question.kind === "written") return <WrittenQuestion view={view} question={question} />;
  if (question.kind === "fitch") return <FitchQuestion view={view} question={question} />;
  return <QuickQuestion view={view} question={question} />;
}
