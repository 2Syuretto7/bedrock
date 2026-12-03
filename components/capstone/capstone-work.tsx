"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { regradeCapstone, reviseCapstone, saveCapstoneDraft, submitCapstone } from "@/app/(capstone)/capstones/actions";
import { WrittenEditor } from "@/components/practice/written-editor";
import { useRunner, type RunMode } from "@/components/workbench/use-runner";
import { WrittenFeedback } from "@/components/practice/written-feedback";
import { TutorPanel } from "@/components/tutor/tutor-panel";
import { ProgramEditor, SubmittedCode, TestResults, TestsToPass, toCodeRun, type CodeView } from "./capstone-code";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import { numberLines, type RubricFeedback } from "@/engine/assess/rubric";
import type { CodeRun, CodeTestResult } from "@/lib/capstone/grade";
import type { CapstoneStatus } from "@/lib/capstone/state";
import { renderInline } from "@/lib/markdown";
import { reloadIfStale, useKeptDraft } from "@/components/shell/stale";

export type PartView = {
  id: string;
  n: number;
  title: string;
  /** Rendered on the server by renderMarkdown, which escapes raw HTML. */
  promptHtml: string;
  criteria: Array<{ id: string; label: string; describes: string }>;
  /** A program part: written in the editor and marked by its tests. */
  code?: CodeView;
};

export type ResultView = {
  draft: number;
  passed: boolean;
  score: number;
  parts: Array<{
    id: string;
    feedback: (RubricFeedback & { summary: string }) | null;
    correct: boolean;
    /** A program part's tests, as they ran when it was submitted. */
    tests?: { results: CodeTestResult[]; summary: string };
  }>;
};

/** How long typing pauses before the draft is saved. */
const SAVE_AFTER_MS = 1200;
/** How often the page looks for the grade while grading runs. */
const POLL_MS = 8000;

export const PROSE =
  "text-body text-ink [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-hairline [&_blockquote]:pl-4 [&_blockquote]:text-ink-secondary " +
  "[&_li]:my-1.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_p]:my-3 [&_p:first-child]:mt-0 [&_strong]:font-medium " +
  "[&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden " +
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-hairline [&_pre]:px-4 [&_pre]:py-3 [&_pre]:text-log";

const percent = (x: number) => `${Math.round(x * 100)} per cent`;

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

/** A submitted answer, numbered as the grader sees it. */
function Lines({ text }: { text: string }) {
  const lines = numberLines(text);
  if (lines.length === 0) return <p className="text-small text-ink-faint">Nothing written.</p>;
  return (
    <ol className="flex flex-col gap-1">
      {lines.map((line, i) => (
        <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 py-1 pl-2.5">
          <span className="pt-0.5 font-mono text-small text-ink-faint">{i + 1}</span>
          <span
            className="min-w-0 break-words text-body text-ink"
            // renderInline escapes raw HTML and runs KaTeX without trust.
            dangerouslySetInnerHTML={{ __html: renderInline(line) }}
          />
        </li>
      ))}
    </ol>
  );
}

function Rubric({ part }: { part: PartView }) {
  return (
    <details className="group border-y border-hairline" data-testid="part-rubric">
      <summary className="flex min-h-10 cursor-pointer items-center py-2 text-small text-ink-secondary hover:text-ink">
        Marked on: {part.criteria.map((c) => c.label).join(" · ")}
      </summary>
      <dl className="divide-y divide-hairline border-t border-hairline">
        {part.criteria.map((c) => (
          <div key={c.id} className="grid gap-1 py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
            <dt className="text-small font-medium text-ink">{c.label}</dt>
            <dd className="text-small text-ink-secondary">{c.describes}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

/**
 * The capstone itself, as in Axiom: the parts with their rubrics, an editor
 * for each while writing, saved as the learner types; then the grade, part
 * by part, and the way on: revise, wait for a fresh round, or the Portfolio.
 * The tutor gives hints on the part being written, and never writes any of it.
 */
export function CapstoneWork({
  capstoneId,
  parts,
  status,
  answers: initial,
  submissionsLeft,
  submittedThisRound,
  restUntil,
  error,
  result,
  tutor,
}: {
  capstoneId: string;
  parts: PartView[];
  status: CapstoneStatus;
  answers: Record<string, string>;
  submissionsLeft: number;
  submittedThisRound: number;
  /** When a fresh round opens, in words, in the learner's time zone. */
  restUntil: string | null;
  error: string | null;
  result: ResultView | null;
  /** The tutor is on the page: the capstone is open for writing. */
  tutor: boolean;
}) {
  const router = useRouter();
  const id = useId();
  const writing = status === "new" || status === "writing";
  const [answers, setAnswers] = useState(initial);
  const [saved, setSaved] = useState<{ state: "idle" | "saving" | "saved"; at?: string }>({ state: "idle" });
  const [problem, setProblem] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [active, setActive] = useState(parts[0]?.id ?? "");
  const dirty = useRef(false);
  const latest = useRef(answers);
  useEffect(() => {
    latest.current = answers;
  }, [answers]);

  // Kept through a reload, should Bedrock be updated while the capstone is being written;
  // put back as unsaved, so that it saves at once.
  useKeptDraft(
    `capstone:${capstoneId}`,
    answers,
    (kept) => {
      dirty.current = true;
      setAnswers(kept);
      setProblem("Bedrock was updated while this page was open, so the page reloaded. Your answers are kept.");
    },
    writing,
  );

  const save = useCallback(async () => {
    if (!dirty.current) return true;
    dirty.current = false;
    setSaved({ state: "saving" });
    try {
      const r = await saveCapstoneDraft(capstoneId, latest.current);
      if (!r.ok) {
        setProblem(r.message);
        setSaved({ state: "idle" });
        return false;
      }
      setProblem(null);
      setSaved({ state: "saved", at: r.savedAt });
      return true;
    } catch (error) {
      dirty.current = true;
      if (reloadIfStale(error)) return false;
      setSaved({ state: "idle" });
      setProblem("Your latest changes could not be saved. Check your connection; saving retries as you type.");
      return false;
    }
  }, [capstoneId]);

  // Save a moment after typing stops.
  useEffect(() => {
    if (!writing || !dirty.current) return;
    const t = setTimeout(save, SAVE_AFTER_MS);
    return () => clearTimeout(t);
  }, [answers, writing, save]);

  // Save before the page is hidden or closed.
  useEffect(() => {
    if (!writing) return;
    const onHide = () => {
      if (document.visibilityState === "hidden") void save();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [writing, save]);

  // While grading runs, look for the grade now and then.
  useEffect(() => {
    if (status !== "grading") return;
    const t = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(t);
  }, [status, router]);

  const act = async (run: () => Promise<{ ok: boolean; message?: string }>) => {
    setPending(true);
    setProblem(null);
    try {
      const r = await run();
      if (!r.ok) setProblem(r.message ?? "That did not work. Try again.");
      else router.refresh();
    } catch (error) {
      if (!reloadIfStale(error)) setProblem("That did not reach Bedrock. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  };

  // One Python runner for every program part, made only when there is code to run.
  const programs = parts.filter((p) => p.code);
  const runner = useRunner({ enabled: writing && programs.length > 0 });
  const [ranPart, setRanPart] = useState<string | null>(null);
  const runPart = async (part: PartView, mode: RunMode) => {
    if (!part.code) return null;
    setRanPart(part.id);
    const record = await runner.execute(mode, latest.current[part.id] ?? "", part.code.tests, part.code.fileName);
    return record;
  };

  /** Every program's tests, run afresh on the code being submitted. */
  const testPrograms = async (): Promise<Record<string, CodeRun> | null> => {
    const runs: Record<string, CodeRun> = {};
    for (const part of programs) {
      const record = await runPart(part, "test");
      if (!record) return null;
      runs[part.id] = toCodeRun(record.report);
    }
    return runs;
  };

  const empty = parts.filter((p) => (answers[p.id] ?? "").trim() === "");
  const showResult = result && (status === "revise" || status === "resting" || status === "passed");
  const activePart = parts.find((p) => p.id === active);

  return (
    <div className="flex flex-col">
      <section aria-labelledby={`${id}-status`} className="flex flex-col gap-4 border-t border-hairline py-10" data-testid="capstone-status">
        <h2 id={`${id}-status`} className="sr-only">
          Where you are
        </h2>
        {writing ? (
          <p className="max-w-measure text-body text-ink-secondary">
            {submittedThisRound === 0
              ? `Write each part below. Your answers save as you write. You may submit up to ${submissionsLeft} times in this round.`
              : `Revision ${submittedThisRound} of 2. Your answers from last time are here to improve, and save as you write.`}
          </p>
        ) : null}
        {status === "grading" ? (
          <div className="flex flex-col items-start gap-2" role="status">
            <StatusTag status="building">Grading</StatusTag>
            <p className="max-w-measure text-body text-ink-secondary">
              Each part is being graded against its rubric. It takes a few minutes and runs on its own, so you can leave
              this page: the result is shown here when it is ready.
            </p>
          </div>
        ) : null}
        {status === "stalled" ? (
          <div className="flex flex-col items-start gap-3" role="status">
            <StatusTag status="due">Grading paused</StatusTag>
            <p className="max-w-measure text-body text-ink-secondary">
              {error ??
                "Grading stopped before it finished. Your answers are kept, and any part already graded keeps its grade."}
            </p>
            <Button type="button" disabled={pending} onClick={() => act(() => regradeCapstone(capstoneId))}>
              {pending ? "Starting" : "Start the grading again"}
            </Button>
          </div>
        ) : null}
        {showResult ? (
          <div className="flex flex-col items-start gap-3" role="status" data-testid="capstone-verdict">
            <StatusTag status={result.passed ? "passed" : "due"}>{result.passed ? "Passed" : "Not yet passed"}</StatusTag>
            <p className="max-w-measure text-body text-ink">
              {result.passed
                ? `Passed with ${percent(result.score)}. Every criterion is met, and the work is in your Portfolio.`
                : `${percent(result.score)} overall. To pass, every criterion needs at least 1 of 2, no line may fail, and the total must reach 75 per cent.`}
            </p>
            {result.passed ? <ArrowLink href="/portfolio">Open your Portfolio</ArrowLink> : null}
            {status === "revise" ? (
              <div className="flex flex-wrap items-center gap-4">
                <Button type="button" disabled={pending} onClick={() => act(() => reviseCapstone(capstoneId))}>
                  {submittedThisRound === 0 ? "Start a fresh round" : "Revise"}
                </Button>
                <p className="text-small text-ink-secondary">
                  {submittedThisRound === 0
                    ? "Your last answers carry over, to improve with what you now know."
                    : `${submissionsLeft} ${submissionsLeft === 1 ? "submission" : "submissions"} left in this round.`}
                </p>
              </div>
            ) : null}
            {status === "resting" && restUntil ? (
              <p className="max-w-measure text-body text-ink-secondary" data-testid="capstone-rest">
                This round is used up. A fresh round opens on {restUntil}. Meanwhile, Learn brings back the ideas behind
                the criteria that fell short.
              </p>
            ) : null}
          </div>
        ) : null}
        {problem ? (
          <p role="alert" className="max-w-measure text-small text-error">
            {problem}
          </p>
        ) : null}
      </section>

      {parts.map((part) => {
        const graded = showResult ? result.parts.find((r) => r.id === part.id) : undefined;
        return (
          <section
            key={part.id}
            aria-labelledby={`${id}-${part.id}`}
            className="flex flex-col gap-5 border-t border-hairline py-10"
            data-testid={`part-${part.id}`}
            onFocus={() => setActive(part.id)}
          >
            <div className="flex flex-col gap-2">
              <p className="font-mono text-mono-label text-ink-faint uppercase">
                Part {part.n} of {parts.length}
              </p>
              <h2 id={`${id}-${part.id}`} className="text-section-title">
                {part.title}
              </h2>
            </div>
            <div className={PROSE} dangerouslySetInnerHTML={{ __html: part.promptHtml }} />
            <Rubric part={part} />
            {part.code ? <TestsToPass tests={part.code.tests} /> : null}
            {writing && part.code ? (
              <ProgramEditor
                n={part.n}
                code={part.code}
                value={answers[part.id] ?? part.code.starterCode}
                onChange={(text) => {
                  dirty.current = true;
                  setAnswers((a) => ({ ...a, [part.id]: text }));
                }}
                runner={runner}
                showOutput={ranPart === part.id}
                onRun={async (mode) => {
                  await runPart(part, mode);
                }}
              />
            ) : graded?.tests ? (
              <div className="flex flex-col gap-3">
                <p className="text-body text-ink-secondary">{graded.tests.summary}</p>
                <SubmittedCode code={answers[part.id] ?? ""} />
                <TestResults tests={graded.tests.results} />
              </div>
            ) : part.code ? (
              <div className="flex flex-col gap-2">
                <h3 className="font-mono text-mono-label font-normal text-ink-faint uppercase">Your program</h3>
                <SubmittedCode code={answers[part.id] ?? ""} />
              </div>
            ) : writing ? (
              <WrittenEditor
                id={`${id}-${part.id}-answer`}
                label={`Your answer to part ${part.n}`}
                rows={10}
                value={answers[part.id] ?? ""}
                onChange={(text) => {
                  dirty.current = true;
                  setAnswers((a) => ({ ...a, [part.id]: text }));
                }}
              />
            ) : graded?.feedback ? (
              <div className="flex flex-col gap-3">
                <p className="text-body text-ink-secondary">{graded.feedback.summary}</p>
                <WrittenFeedback feedback={graded.feedback} correct={graded.correct} />
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <h3 className="font-mono text-mono-label font-normal text-ink-faint uppercase">Your answer</h3>
                <Lines text={answers[part.id] ?? ""} />
              </div>
            )}
          </section>
        );
      })}

      {writing ? (
        <section className="flex flex-col gap-4 border-t border-hairline py-10" aria-label="Submit">
          <p className="text-small text-ink-secondary" role="status" data-testid="save-state">
            {saved.state === "saving"
              ? "Saving…"
              : saved.state === "saved" && saved.at
                ? `Saved at ${time(saved.at)}.`
                : "Your answers save as you write."}
          </p>
          {confirming ? (
            <div className="flex flex-col gap-3">
              <p className="max-w-measure text-body text-ink">
                Submit now?{" "}
                {programs.length === parts.length
                  ? "Each program's tests run once more to mark it"
                  : programs.length > 0
                    ? "Each program's tests run first, then grading begins"
                    : "Grading begins at once"}
                , and this is submission {submittedThisRound + 1} of 3 in this round.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    act(async () => {
                      const runs = await testPrograms();
                      if (!runs) return { ok: false, message: "Python could not start, so the programs could not be tested. Try again." };
                      const r = await submitCapstone(capstoneId, latest.current, runs);
                      if (r.ok) dirty.current = false;
                      return r;
                    })
                  }
                >
                  {pending ? (programs.length > 0 ? "Testing, then submitting" : "Submitting") : "Submit for grading"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
                  Keep writing
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <Button type="button" variant="secondary" disabled={empty.length > 0} onClick={() => setConfirming(true)}>
                Submit
              </Button>
              {empty.length > 0 ? (
                <p className="text-small text-ink-secondary">
                  Write an answer for every part to submit. Still empty: {empty.map((p) => `part ${p.n}`).join(", ")}.
                </p>
              ) : null}
            </div>
          )}
        </section>
      ) : null}

      {writing && tutor && activePart ? (
        <TutorPanel
          key={activePart.id}
          scope={{ kind: "capstone", capstoneId, partId: activePart.id }}
          partTitle={`part ${activePart.n}, ${activePart.title}`}
          codeOf={activePart.code ? () => latest.current[activePart.id] ?? null : undefined}
        />
      ) : null}
    </div>
  );
}
