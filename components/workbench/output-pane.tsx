"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CheckIcon, ChevronDownIcon, CloseIcon, DownloadIcon, StopIcon } from "@/components/ui/icons";
import { StatusTag, type Status } from "@/components/ui/status-tag";
import { PYODIDE_VERSION, SQLITE_VERSION } from "@/runners/python/client";
import { DOWNLOAD_ERROR, type PythonError, type RunReport, type TestResult } from "@/runners/python/protocol";
import { LANGUAGE_NAME, type Language, type RunnerState } from "@/runners/runner";
import { TYPESCRIPT_VERSION } from "@/runners/typescript/client";
import { formatDuration, type ConsoleLine, type ConsoleState, type RunRecord, type Tone } from "./use-runner";

export type OutputTab = "console" | "tests" | "errors" | "plots" | "run";

/** What the last run made. The tutor is not here: it opens from the top bar. */
const TABS: { id: OutputTab; label: string }[] = [
  { id: "console", label: "Console" },
  { id: "tests", label: "Tests" },
  { id: "errors", label: "Errors" },
  { id: "plots", label: "Plots" },
  { id: "run", label: "Run" },
];

/** A test run's score, such as "4 of 6 tests passed", or null before any tests ran. */
export function testSummary(record: RunRecord | null) {
  const tests = record?.mode === "test" ? record.report.tests : null;
  if (!tests || tests.length === 0) return null;
  const passed = tests.filter((test) => test.status === "passed").length;
  return { passed, total: tests.length, all: passed === tests.length };
}

function errorsOf(report: RunReport | undefined) {
  if (!report) return [];
  const errors: { title: string; error: PythonError }[] = [];
  if (report.error)
    errors.push({ title: report.error.type === DOWNLOAD_ERROR ? "Python" : "Your code", error: report.error });
  for (const test of report.tests ?? []) {
    if (test.error) errors.push({ title: test.name, error: test.error });
  }
  return errors;
}

export function OutputPane({
  tab,
  onTabChange,
  output,
  onClear,
  last,
  state,
  language,
  version,
  isolated,
  loadError,
  onRetry,
  onGoToLine,
  fileName = "main.py",
  toolbar,
}: {
  tab: OutputTab;
  onTabChange: (tab: OutputTab) => void;
  output: ConsoleState;
  onClear: () => void;
  last: RunRecord | null;
  state: RunnerState;
  /** The language of the file in the editor, and its version once loaded. */
  language: Language;
  version: string | null;
  isolated: boolean | null;
  loadError: string | null;
  onRetry: () => void;
  onGoToLine: (line: number) => void;
  /** The learner's file, named on the buttons that jump to a line. */
  fileName?: string;
  /** Extra controls, such as Run on phones, shown above the tabs. */
  toolbar?: ReactNode;
}) {
  const baseId = useId();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const summary = testSummary(last);
  const errorCount = errorsOf(last?.report).length;
  const plotCount = last?.report.plots.length ?? 0;
  const tabs = TABS;

  const counts: Partial<Record<OutputTab, string>> = {
    tests: summary ? `${summary.passed}/${summary.total}` : undefined,
    errors: errorCount ? String(errorCount) : undefined,
    plots: plotCount ? String(plotCount) : undefined,
  };

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const index = tabs.findIndex((item) => item.id === tab);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    const id = tabs[next].id;
    onTabChange(id);
    tabRefs.current[id]?.focus();
  }

  return (
    <section aria-label="Output" className="dark flex h-full min-h-0 flex-col bg-canvas text-ink">
      {toolbar}
      <div
        role="tablist"
        aria-label="Output views"
        className="flex h-10 shrink-0 items-stretch overflow-x-auto border-b border-hairline"
      >
        {tabs.map((item) => {
          const selected = item.id === tab;
          return (
            <button
              key={item.id}
              ref={(element) => {
                tabRefs.current[item.id] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-controls={`${baseId}-panel-${item.id}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => onTabChange(item.id)}
              onKeyDown={onTabKeyDown}
              className={`relative flex shrink-0 items-center gap-1.5 px-3 text-small transition-colors duration-150 ease-standard ${
                selected ? "text-ink" : "text-ink-secondary hover:text-ink"
              }`}
            >
              {item.label}
              {counts[item.id] ? (
                <span className="font-mono text-mono-label text-ink-faint">{counts[item.id]}</span>
              ) : null}
              {selected ? <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" /> : null}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-panel-${tab}`}
        aria-labelledby={`${baseId}-tab-${tab}`}
        className="@container relative min-h-0 flex-1"
      >
        {tab === "console" ? <ConsoleView output={output} onClear={onClear} /> : null}
        {tab === "tests" ? (
          <TestsView
            last={last}
            onGoToLine={onGoToLine}
            fileName={fileName}
            onShowErrors={() => onTabChange("errors")}
          />
        ) : null}
        {tab === "errors" ? (
          <ErrorsView
            last={last}
            language={language}
            loadError={loadError}
            onRetry={onRetry}
            onGoToLine={onGoToLine}
            fileName={fileName}
          />
        ) : null}
        {tab === "plots" ? <PlotsView last={last} /> : null}
        {tab === "run" ? (
          <RunView last={last} state={state} language={language} version={version} isolated={isolated} />
        ) : null}
      </div>
    </section>
  );
}

/* Console */

function clock(at: number) {
  const date = new Date(at);
  const pad = (value: number, size = 2) => String(value).padStart(size, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}.${pad(date.getMilliseconds(), 3)}`;
}

function lineText(line: ConsoleLine) {
  if (line.kind === "separator") return `--- ${line.label} ---`;
  if (line.kind === "stderr") return `[stderr] ${line.text}`;
  return line.text;
}

function downloadConsole(lines: ConsoleLine[]) {
  const text = lines.map((line) => `${clock(line.at)}  ${lineText(line)}`).join("\n") + "\n";
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "bedrock-console.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const TONE_ICON: Record<Tone, ReactNode> = {
  ok: <CheckIcon size={14} className="shrink-0" />,
  error: <CloseIcon size={14} className="shrink-0" />,
  muted: <StopIcon size={14} className="shrink-0" />,
};

const TONE_TEXT: Record<Tone, string> = {
  ok: "text-success-ink",
  error: "text-error",
  muted: "text-ink-secondary",
};

function ConsoleView({ output, onClear }: { output: ConsoleState; onClear: () => void }) {
  const [filter, setFilter] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);
  const [seenId, setSeenId] = useState<number | null>(null);
  const filterId = useId();

  const visible = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) return output.lines;
    return output.lines.filter(
      (line) => line.kind === "separator" || ("text" in line && line.text.toLowerCase().includes(query)),
    );
  }, [output.lines, filter]);

  const lastId = output.lines.at(-1)?.id ?? null;

  // Follow new output while the reader is at the bottom.
  useLayoutEffect(() => {
    const element = scroller.current;
    if (element && pinned) element.scrollTop = element.scrollHeight;
  }, [visible, pinned]);

  function onScroll() {
    const element = scroller.current;
    if (!element) return;
    const atBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 24;
    if (atBottom !== pinned) {
      setPinned(atBottom);
      if (!atBottom) setSeenId(lastId);
    }
  }

  function jumpToEnd() {
    const element = scroller.current;
    if (!element) return;
    element.scrollTop = element.scrollHeight;
    setPinned(true);
  }

  const unseen = !pinned && lastId !== null && lastId !== seenId;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-hairline pr-1 pl-3">
        <label htmlFor={filterId} className="sr-only">
          Filter output
        </label>
        <input
          id={filterId}
          type="search"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter output"
          className="h-8 min-w-0 flex-1 bg-transparent font-mono text-log text-ink placeholder:text-ink-faint"
        />
        <button
          type="button"
          onClick={() => downloadConsole(output.lines)}
          disabled={output.lines.length === 0}
          aria-label="Download output"
          className="flex size-8 shrink-0 items-center justify-center text-ink-secondary transition-colors hover:text-ink disabled:opacity-40"
        >
          <DownloadIcon size={16} />
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={output.lines.length === 0}
          className="h-8 shrink-0 px-2 text-small text-ink-secondary transition-colors hover:text-ink disabled:opacity-40"
        >
          Clear
        </button>
      </div>
      <div
        ref={scroller}
        onScroll={onScroll}
        role="log"
        aria-live="off"
        aria-label="Console output"
        tabIndex={0}
        data-testid="console"
        className="min-h-0 flex-1 overflow-y-auto pb-3 font-mono text-log"
      >
        {output.trimmed > 0 ? (
          <p className="px-3 pt-2 text-ink-faint">
            {output.trimmed.toLocaleString("en-IN")} earlier lines hidden to keep the console fast. Download keeps what
            is shown.
          </p>
        ) : null}
        {output.lines.length === 0 ? (
          <p className="px-3 pt-3 font-sans text-small text-ink-faint">
            Output from your code appears here. Press Run to start.
          </p>
        ) : null}
        {visible.map((line) => (
          <ConsoleRow key={line.id} line={line} />
        ))}
      </div>
      {unseen ? (
        <button
          type="button"
          onClick={jumpToEnd}
          className="absolute bottom-3 left-1/2 flex h-8 -translate-x-1/2 items-center gap-1.5 rounded-control border border-input bg-raised px-3 text-small text-ink transition-colors hover:border-control-hover motion-safe:animate-fade-in"
        >
          <ChevronDownIcon size={14} />
          New output
        </button>
      ) : null}
    </div>
  );
}

function ConsoleRow({ line }: { line: ConsoleLine }) {
  if (line.kind === "separator") {
    return (
      <div className="sticky top-0 z-10 mt-2 flex items-center gap-3 border-y border-hairline bg-canvas px-3 py-1 first:mt-0 first:border-t-0">
        <span className="text-mono-label text-ink-secondary uppercase">{line.label}</span>
        <span className="text-ink-faint">{clock(line.at)}</span>
      </div>
    );
  }
  if (line.kind === "note") {
    return (
      <div className={`flex items-center gap-2 px-3 pt-1 ${TONE_TEXT[line.tone]}`}>
        {TONE_ICON[line.tone]}
        <span>{line.text}</span>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-3 px-3 hover:bg-raised">
      <span className="text-ink-faint select-none">{clock(line.at)}</span>
      <span className={`break-words whitespace-pre-wrap ${line.kind === "stderr" ? "text-error" : "text-ink"}`}>
        {line.kind === "stderr" ? <span className="sr-only">Error output: </span> : null}
        {line.text}
      </span>
    </div>
  );
}

/* Tests */

const TEST_STATUS: Record<TestResult["status"], { word: string; status: Status }> = {
  passed: { word: "Passed", status: "passed" },
  failed: { word: "Failed", status: "failed" },
  error: { word: "Error", status: "failed" },
};

function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-6">
      <p className="text-body text-ink">{title}</p>
      {children ? <div className="text-small text-ink-faint">{children}</div> : null}
    </div>
  );
}

function Scroll({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="h-full overflow-y-auto">
      {children}
    </div>
  );
}

function TestsView({
  last,
  onGoToLine,
  fileName,
  onShowErrors,
}: {
  last: RunRecord | null;
  onGoToLine: (line: number) => void;
  fileName: string;
  onShowErrors: () => void;
}) {
  if (!last || last.mode !== "test") {
    return <Empty title="No test results yet">Run the tests to check your answer.</Empty>;
  }
  const { report } = last;
  if (report.status !== "ok") {
    return (
      <Empty
        title={
          report.error?.type === DOWNLOAD_ERROR
            ? "The tests could not start"
            : report.error
              ? "Your code stopped before the tests could run"
              : "The tests did not finish"
        }
      >
        {report.error ? (
          <button type="button" onClick={onShowErrors} className="text-link underline-offset-4 hover:underline">
            See the error
          </button>
        ) : (
          "Run the tests again when you are ready."
        )}
      </Empty>
    );
  }
  const tests = report.tests ?? [];
  if (tests.length === 0) return <Empty title="This question has no tests" />;
  const summary = testSummary(last)!;

  return (
    <Scroll label="Test results">
      <div className="flex items-center gap-2 border-b border-hairline px-4 py-3">
        <StatusTag status={summary.all ? "passed" : "failed"}>
          {summary.all ? `All ${summary.total} tests passed` : `${summary.passed} of ${summary.total} tests passed`}
        </StatusTag>
        <span className="font-mono text-mono-label text-ink-faint uppercase">{formatDuration(report.ms)}</span>
      </div>
      <ol className="flex flex-col">
        {tests.map((test) => {
          const status = TEST_STATUS[test.status];
          return (
            <li key={test.name} className="flex flex-col gap-2 border-b border-hairline px-4 py-3 last:border-b-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <StatusTag status={status.status}>{status.word}</StatusTag>
                <code className="font-mono text-small text-ink">{test.name}</code>
              </div>
              {test.message ? <p className="text-small text-ink-secondary">{test.message}</p> : null}
              {test.expected !== null || test.actual !== null ? (
                <dl className="grid grid-cols-1 gap-px border border-hairline bg-hairline @md:grid-cols-2">
                  <div className="bg-canvas px-3 py-2">
                    <dt className="font-mono text-mono-label text-ink-faint uppercase">Expected</dt>
                    <dd className="font-mono text-log break-words whitespace-pre-wrap text-ink">{test.expected}</dd>
                  </div>
                  <div className="bg-canvas px-3 py-2">
                    <dt className="font-mono text-mono-label text-ink-faint uppercase">Your result</dt>
                    <dd className="font-mono text-log break-words whitespace-pre-wrap text-ink">{test.actual}</dd>
                  </div>
                </dl>
              ) : null}
              {test.error?.line ? (
                <LineButton line={test.error.line} fileName={fileName} onGoToLine={onGoToLine} />
              ) : null}
            </li>
          );
        })}
      </ol>
    </Scroll>
  );
}

function LineButton({
  line,
  fileName,
  onGoToLine,
}: {
  line: number;
  fileName: string;
  onGoToLine: (line: number) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onGoToLine(line)}
      aria-label={`Go to line ${line} in ${fileName}`}
      className="inline-flex h-7 w-fit items-center gap-1.5 rounded-control border border-input px-2 font-mono text-mono-label text-ink-secondary uppercase transition-colors hover:border-control-hover hover:text-ink"
    >
      Line {line}
    </button>
  );
}

/* Errors */

function ErrorsView({
  last,
  language,
  loadError,
  onRetry,
  onGoToLine,
  fileName,
}: {
  last: RunRecord | null;
  language: Language;
  loadError: string | null;
  onRetry: () => void;
  onGoToLine: (line: number) => void;
  fileName: string;
}) {
  const errors = errorsOf(last?.report);
  if (loadError) {
    return (
      <Empty title={`${LANGUAGE_NAME[language]} could not start`}>
        <p className="mb-3 font-mono text-log">{loadError}</p>
        <button
          type="button"
          onClick={onRetry}
          className="h-8 rounded-control border border-input px-3 text-small text-ink transition-colors hover:border-control-hover"
        >
          Try again
        </button>
      </Empty>
    );
  }
  if (errors.length === 0) {
    return <Empty title={last ? "No errors in the last run" : "No errors yet"} />;
  }
  return (
    <Scroll label="Errors">
      <ol className="flex flex-col">
        {errors.map(({ title, error }, index) => (
          <li
            key={`${title}-${index}`}
            className="flex flex-col gap-2 border-b border-hairline px-4 py-3 last:border-b-0"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <StatusTag status="failed">{error.type}</StatusTag>
              <span className="font-mono text-mono-label text-ink-faint uppercase">{title}</span>
              {error.line ? <LineButton line={error.line} fileName={fileName} onGoToLine={onGoToLine} /> : null}
            </div>
            <p className="text-small break-words text-ink">{error.message}</p>
            <pre className="border border-hairline bg-raised px-3 py-2 font-mono text-log break-words whitespace-pre-wrap text-ink-secondary">
              {error.traceback}
            </pre>
          </li>
        ))}
      </ol>
    </Scroll>
  );
}

/* Plots */

function PlotsView({ last }: { last: RunRecord | null }) {
  const plots = last?.report.plots ?? [];
  if (plots.length === 0) {
    return <Empty title="No plots">Plots from your code appear here.</Empty>;
  }
  return (
    <Scroll label="Plots">
      <ul className="grid grid-cols-1 gap-4 p-4 @2xl:grid-cols-2">
        {plots.map((plot, index) => (
          <li key={index} className="border border-hairline bg-white">
            {/* Plots are generated per run as data URLs; there is nothing for the image optimiser to fetch. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/png;base64,${plot}`}
              alt={`Figure ${index + 1} from run ${last!.number}`}
              className="h-auto w-full"
            />
          </li>
        ))}
      </ul>
    </Scroll>
  );
}

/* Run details */

const RUN_STATUS: Record<RunReport["status"], { word: string; icon: ReactNode }> = {
  ok: { word: "Finished", icon: <CheckIcon size={14} /> },
  error: { word: "Error", icon: <CloseIcon size={14} /> },
  interrupted: { word: "Stopped", icon: <StopIcon size={14} /> },
  stopped: { word: "Stopped", icon: <StopIcon size={14} /> },
  timeout: { word: "Timed out", icon: <CloseIcon size={14} /> },
  crashed: { word: "Restarted", icon: <CloseIcon size={14} /> },
};

const STATE_WORDS: Record<RunnerState, string> = {
  idle: "Not started",
  loading: "Loading",
  ready: "Ready",
  running: "Running",
  failed: "Could not start",
};

function RunView({
  last,
  state,
  language,
  version,
  isolated,
}: {
  last: RunRecord | null;
  state: RunnerState;
  language: Language;
  version: string | null;
  isolated: boolean | null;
}) {
  const rows: [string, ReactNode][] = [
    ["Where", "Your browser, on this device"],
    language === "typescript"
      ? ["TypeScript", `${version ?? TYPESCRIPT_VERSION}, run as JavaScript`]
      : language === "sql"
        ? ["SQL", `SQLite ${SQLITE_VERSION}, a new database in memory for each run`]
        : ["Python", version ? `${version} (Pyodide ${PYODIDE_VERSION})` : `Pyodide ${PYODIDE_VERSION}`],
    ["Runtime", STATE_WORDS[state]],
    [
      "Stop",
      language === "typescript"
        ? "Instant: each run has a worker of its own, which ends"
        : isolated === null
          ? "Checking"
          : isolated
            ? `Instant: ${LANGUAGE_NAME[language]} stops where it is`
            : `Restarts ${LANGUAGE_NAME[language]}, which takes a moment`,
    ],
    ["Cost", "US$0.00. Browser runs are free."],
  ];
  if (last) {
    const status = RUN_STATUS[last.report.status];
    rows.unshift(
      [
        `Run ${last.number}`,
        <span key="status" className="inline-flex items-center gap-1.5">
          {status.icon}
          {status.word}
          {last.mode === "test" ? " with tests" : ""}
        </span>,
      ],
      ["Duration", formatDuration(last.report.ms)],
    );
  }
  return (
    <Scroll label="Run details">
      <dl className="grid grid-cols-[minmax(88px,auto)_1fr] gap-x-6 px-4 py-3 text-small">
        {rows.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="border-b border-hairline py-2 font-mono text-mono-label text-ink-faint uppercase">{term}</dt>
            <dd className="border-b border-hairline py-2 text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </Scroll>
  );
}
