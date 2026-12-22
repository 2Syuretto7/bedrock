"use client";

import { useRef, useState } from "react";
import { CodeEditor, type CodeEditorHandle } from "@/components/workbench/code-editor";
import { OutputPane, type OutputTab } from "@/components/workbench/output-pane";
import { LockNotice } from "@/components/workbench/lock-notice";
import { useEditorLock } from "@/lib/client/editor-lock";
import { useIsolated, type RunMode, type useRunner } from "@/components/workbench/use-runner";
import { Button } from "@/components/ui/button";
import { PlayIcon, StopIcon } from "@/components/ui/icons";
import { StatusTag } from "@/components/ui/status-tag";
import type { CodeRun, CodeTestResult } from "@/lib/capstone/grade";
import { STOPPED } from "@/lib/capstone/tests";
import type { RunReport } from "@/runners/python/protocol";
import { languageOf } from "@/runners/runner";

/** What the page shows of a program part: its file, the code it starts from, and the tests it must pass. */
export type CodeView = { fileName: string; starterCode: string; tests: string };

export type Runner = ReturnType<typeof useRunner>;

/** A run's tests as the capstone keeps them. A program that stops before its tests fails them all. */
export function toCodeRun(report: RunReport): CodeRun {
  if (report.tests && report.tests.length > 0) {
    return { tests: report.tests.map((t) => ({ name: t.name, passed: t.status === "passed", message: t.message })) };
  }
  const why = report.error ? `${report.error.type}: ${report.error.message}` : "The program did not finish.";
  return { tests: [{ name: STOPPED, passed: false, message: why }] };
}

/** The tests a program part must pass, readable before the first run. Its rules are the part's, around it and its rubric. */
export function TestsToPass({ tests }: { tests: string }) {
  return (
    <details className="group" data-testid="part-tests">
      <summary className="flex min-h-10 cursor-pointer items-center py-2 text-small text-ink-secondary hover:text-ink">
        The tests it must pass
      </summary>
      <pre
        role="region"
        aria-label="The tests"
        tabIndex={0}
        className="dark overflow-x-auto border-t border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
      >
        {tests.replace(/\n+$/, "")}
      </pre>
    </details>
  );
}

/** A program as submitted, read-only. */
export function SubmittedCode({ code }: { code: string }) {
  return (
    <pre
      role="region"
      aria-label="The program as submitted"
      tabIndex={0}
      className="dark overflow-x-auto border border-hairline bg-code-bg px-4 py-3 font-mono text-log text-code-ink"
      data-testid="submitted-code"
    >
      {code.replace(/\n+$/, "") || " "}
    </pre>
  );
}

/**
 * How a program's tests ran when it was submitted. It ends its part, so the
 * next part's rule closes it: it draws none below.
 */
export function TestResults({ tests }: { tests: CodeTestResult[] }) {
  if (tests.length === 0) return <p className="text-small text-ink-secondary">The tests were not run.</p>;
  return (
    <ul className="divide-y divide-hairline border-t border-hairline" data-testid="test-results" aria-label="Tests">
      {tests.map((t) => (
        <li key={t.name} className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-start sm:gap-4">
          <StatusTag status={t.passed ? "passed" : "failed"} />
          <div className="min-w-0">
            <p className="font-mono text-small break-words text-ink">{t.name}</p>
            {!t.passed && t.message ? <p className="text-small break-words text-ink-secondary">{t.message}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * Where a program part is written, as a lesson's code questions are: an
 * editor with Run and Run tests, in the dark code pane, and under it the
 * output of the last run made here. The page's one runner for each language
 * is shared by every program part in it.
 */
export function ProgramEditor({
  n,
  code,
  value,
  onChange,
  runner,
  showOutput,
  lastIsOwn,
  onRun,
}: {
  n: number;
  code: CodeView;
  value: string;
  onChange: (value: string) => void;
  runner: Runner;
  /** This part made the last run, so the output is its own. */
  showOutput: boolean;
  /** The runner's last finished run is this part's, not one an earlier part made. */
  lastIsOwn: boolean;
  /** Runs this part's code, alone or with its tests. */
  onRun: (mode: RunMode) => Promise<void>;
}) {
  const editor = useRef<CodeEditorHandle>(null);
  const isolated = useIsolated();
  const [tab, setTab] = useState<OutputTab>("console");
  const running = runner.busy && showOutput;
  // Locked while a timed question is open in another tab, as the lesson's editor is.
  const lock = useEditorLock();

  const run = async (mode: RunMode) => {
    if (lock) return;
    setTab(mode === "test" ? "tests" : "console");
    await onRun(mode);
  };

  return (
    <div className="flex flex-col">
      <section
        aria-label={`Code for part ${n}`}
        className="dark flex flex-col border border-hairline bg-code-bg text-ink"
      >
        <div className="flex h-12 items-center justify-between gap-3 border-b border-hairline px-3">
          <span className="truncate font-mono text-mono-label text-ink-faint uppercase">{code.fileName}</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={runner.busy || lock !== null}
              onClick={() => void run("test")}
            >
              Run tests
            </Button>
            <Button
              variant="primary"
              size="sm"
              chevron={false}
              icon={running ? <StopIcon size={16} /> : <PlayIcon size={16} />}
              onClick={() => (running ? runner.stop() : void run("run"))}
              disabled={(runner.busy && !running) || (lock !== null && !running)}
            >
              {running ? "Stop" : "Run"}
            </Button>
          </div>
        </div>
        {/* The notice sits under the code, inside its height, so nothing moves when a lock comes or goes. */}
        <div className="flex h-72 flex-col">
          <div className="min-h-0 flex-1">
            <CodeEditor
              ref={editor}
              initialValue={value}
              onChange={onChange}
              onRun={() => void run("run")}
              onTest={() => void run("test")}
              label={`Your program for part ${n}, ${code.fileName}`}
              language={languageOf(code.fileName)}
              readOnly={lock !== null}
            />
          </div>
          {lock ? <LockNotice lock={lock} /> : null}
        </div>
      </section>
      {showOutput ? (
        <div className="dark h-64 border-x border-b border-hairline">
          <OutputPane
            tab={tab}
            onTabChange={setTab}
            output={runner.output}
            onClear={runner.clear}
            last={lastIsOwn ? runner.last : null}
            state={runner.state}
            language={runner.language}
            version={runner.version}
            isolated={isolated}
            loadError={runner.loadError}
            onRetry={runner.retry}
            onGoToLine={(line) => editor.current?.goToLine(line)}
            fileName={code.fileName}
          />
        </div>
      ) : null}
    </div>
  );
}
