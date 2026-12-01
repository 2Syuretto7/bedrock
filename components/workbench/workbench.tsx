"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { useIsApple } from "@/components/shell/palette";
import { Button } from "@/components/ui/button";
import { BookIcon, CloseIcon, CodeIcon, PlayIcon, StopIcon, TerminalIcon } from "@/components/ui/icons";
import type { RunnerState } from "@/runners/python/client";
import { CodeEditor, PhoneKeys, type CodeEditorHandle } from "./code-editor";
import { OutputPane, testSummary, type OutputTab } from "./output-pane";
import { useIsolated, useRunner, type RunMode, type RunRecord } from "./use-runner";

type Layout = "phone" | "tablet" | "desktop";
type PhoneTab = "lesson" | "code" | "output";

const DESKTOP = "(min-width: 1024px)";
const TABLET = "(min-width: 768px)";

function subscribeLayout(callback: () => void) {
  const queries = [matchMedia(DESKTOP), matchMedia(TABLET)];
  queries.forEach((query) => query.addEventListener("change", callback));
  return () => queries.forEach((query) => query.removeEventListener("change", callback));
}

function currentLayout(): Layout {
  if (matchMedia(DESKTOP).matches) return "desktop";
  if (matchMedia(TABLET).matches) return "tablet";
  return "phone";
}

/** The layout for this screen, or null while server rendering. */
function useLayout() {
  return useSyncExternalStore(subscribeLayout, currentLayout, () => null);
}

function readStoredCode(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function announce(record: RunRecord) {
  const summary = testSummary(record);
  if (summary) return `${summary.passed} of ${summary.total} tests passed`;
  switch (record.report.status) {
    case "ok":
      return "Finished";
    case "error":
      return `Stopped with ${record.report.error?.type ?? "an error"}`;
    case "timeout":
      return "Stopped: the run took too long";
    default:
      return "Stopped";
  }
}

export type WorkbenchProps = {
  /** Identifies the question; the learner's code is kept on this device under it. */
  id: string;
  lesson: ReactNode;
  starterCode: string;
  /** Python test functions for the question, or null for free practice. */
  tests: string | null;
  fileName?: string;
};

/**
 * The lesson workbench: lesson, code editor and output.
 * From tablet width up, the lesson takes the left half, the code editor the
 * top two thirds of the right half and the output the bottom third, with
 * resizable dividers. Phones show one pane at a time with a tab bar at the
 * bottom.
 */
export function Workbench({ id, lesson, starterCode, tests, fileName = "main.py" }: WorkbenchProps) {
  const layout = useLayout();
  const runner = useRunner();
  const { execute, stop } = runner;
  const isolated = useIsolated();
  const isApple = useIsApple();
  const editor = useRef<CodeEditorHandle>(null);
  const storageKey = `bedrock:code:${id}`;
  const code = useRef<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [outputTab, setOutputTab] = useState<OutputTab>("console");
  const [phoneTab, setPhoneTab] = useState<PhoneTab>("lesson");
  const [announcement, setAnnouncement] = useState("");

  const currentCode = useCallback(() => {
    if (code.current === null) code.current = readStoredCode(storageKey) ?? starterCode;
    return code.current;
  }, [storageKey, starterCode]);

  const onChange = useCallback(
    (value: string) => {
      code.current = value;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        try {
          if (value === starterCode) localStorage.removeItem(storageKey);
          else localStorage.setItem(storageKey, value);
        } catch {
          // Storage full or disabled: the code still lives in the editor.
        }
      }, 400);
    },
    [storageKey, starterCode],
  );

  useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    [],
  );

  const run = useCallback(
    async (mode: RunMode) => {
      if (mode === "test" && !tests) return;
      setOutputTab(mode === "test" ? "tests" : "console");
      setPhoneTab("output");
      setAnnouncement(mode === "test" ? "Running the tests" : "Running");
      const record = await execute(mode, currentCode(), tests);
      if (record) setAnnouncement(announce(record));
    },
    [execute, currentCode, tests],
  );

  const reset = useCallback(() => {
    // Undo (Ctrl+Z) brings the learner's code back.
    editor.current?.setValue(starterCode);
    editor.current?.focus();
  }, [starterCode]);

  const goToLine = useCallback((line: number) => {
    setPhoneTab("code");
    // Wait a frame so the editor is visible before it scrolls.
    requestAnimationFrame(() => editor.current?.goToLine(line));
  }, []);

  // Shortcuts work anywhere on the page. Inside the editor, the editor's
  // own keymap handles Run and marks the event as handled.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || !(event.metaKey || event.ctrlKey)) return;
      if (event.key === "Enter") {
        event.preventDefault();
        void run(event.shiftKey ? "test" : "run");
      } else if (event.key === ".") {
        event.preventDefault();
        stop();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [run, stop]);

  if (layout === null) {
    return <div className="h-full" aria-busy="true" />;
  }

  const running = runner.busy;
  const mod = isApple ? "Meta" : "Control";
  const modWord = isApple ? "Cmd" : "Ctrl";

  const toolbar = (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline bg-canvas pr-2 pl-3">
      <span className="hidden font-mono text-small text-ink-secondary sm:inline">{fileName}</span>
      <RuntimeStatus state={runner.state} loadError={runner.loadError} onRetry={runner.retry} />
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={reset} disabled={running}>
          Reset
        </Button>
        {tests ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void run("test")}
            disabled={running}
            aria-keyshortcuts={`${mod}+Shift+Enter`}
            title={`Run the tests (${modWord}+Shift+Enter)`}
          >
            Run tests
          </Button>
        ) : null}
        <Button
          variant="primary"
          size="sm"
          chevron={false}
          icon={running ? <StopIcon size={16} /> : <PlayIcon size={16} />}
          onClick={() => (running ? stop() : void run("run"))}
          aria-keyshortcuts={running ? `${mod}+.` : `${mod}+Enter`}
          title={running ? `Stop (${modWord}+.)` : `Run (${modWord}+Enter)`}
          data-testid="run-button"
        >
          {running ? "Stop" : "Run"}
        </Button>
      </div>
    </div>
  );

  // The code and output panes stay dark in the light theme, like code blocks in Axiom.
  const editorPane = (
    <section aria-label="Code" className="dark flex h-full min-h-0 flex-col bg-code-bg text-ink">
      {toolbar}
      <div className="min-h-0 flex-1">
        <CodeEditor
          ref={editor}
          initialValue={currentCode}
          onChange={onChange}
          onRun={() => void run("run")}
          onTest={() => void run("test")}
          label={`Code editor, ${fileName}`}
        />
      </div>
      {layout === "phone" ? <PhoneKeys editor={editor} /> : null}
    </section>
  );

  const outputPane = (
    <OutputPane
      tab={outputTab}
      onTabChange={setOutputTab}
      output={runner.output}
      onClear={runner.clear}
      last={runner.last}
      state={runner.state}
      python={runner.python}
      isolated={isolated}
      loadError={runner.loadError}
      onRetry={runner.retry}
      onGoToLine={goToLine}
      toolbar={layout === "phone" ? toolbar : undefined}
    />
  );

  const lessonPane = (
    <section aria-label="Lesson" className="flex h-full min-h-0 flex-col bg-canvas">
      <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto focus-visible:outline-offset-[-2px]">
        {/* Left-aligned in the page gutter, so the lesson starts under the wordmark. */}
        <div className="max-w-reading px-4 py-8 sm:px-8 md:py-10">
          {lesson}
          {layout === "phone" ? (
            <div className="mt-8 border-t border-hairline pt-6">
              <Button variant="primary" onClick={() => setPhoneTab("code")} className="w-full">
                Write the code
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );

  return (
    <div
      data-testid="workbench"
      data-layout={layout}
      data-runtime={runner.state}
      className="h-full min-h-0"
    >
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {layout === "phone" ? (
        <PhoneLayout
          tab={phoneTab}
          onTabChange={setPhoneTab}
          last={runner.last}
          busy={runner.busy}
          lesson={lessonPane}
          editor={editorPane}
          output={outputPane}
        />
      ) : (
        <SplitLayout key={layout} layout={layout} lesson={lessonPane} editor={editorPane} output={outputPane} />
      )}
    </div>
  );
}

function RuntimeStatus({
  state,
  loadError,
  onRetry,
}: {
  state: RunnerState;
  loadError: string | null;
  onRetry: () => void;
}) {
  if (state === "failed" || (loadError && state !== "running" && state !== "loading")) {
    return (
      <span className="flex min-w-0 items-center gap-1.5 text-small text-error">
        <CloseIcon size={14} className="shrink-0" />
        <span className="truncate">Python did not load</span>
        <button type="button" onClick={onRetry} className="shrink-0 text-link underline-offset-4 hover:underline">
          Try again
        </button>
      </span>
    );
  }
  if (state === "idle" || state === "loading") {
    return (
      <span className="flex min-w-0 items-center gap-1.5 text-small text-ink-faint">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          aria-hidden="true"
          className="size-3.5 shrink-0 motion-safe:animate-spin-status"
        >
          <path d="M8 2a6 6 0 1 0 6 6" />
        </svg>
        <span className="truncate">
          Loading<span className="hidden sm:inline"> Python</span>
        </span>
      </span>
    );
  }
  return null;
}

/* Tablets and laptops */

const separatorBase =
  "shrink-0 bg-hairline transition-colors duration-150 ease-standard " +
  "data-[separator=hover]:bg-accent-500 data-[separator=active]:bg-accent-500 data-[separator=focus]:bg-focus";

/** Default sizes: the lesson takes half the width; code takes two thirds of the right half's height. */
export const WORKBENCH_SPLIT = { lesson: 50, editor: 200 / 3 } as const;

function SplitLayout({
  layout,
  lesson,
  editor,
  output,
}: {
  layout: "desktop" | "tablet";
  lesson: ReactNode;
  editor: ReactNode;
  output: ReactNode;
}) {
  const desktop = layout === "desktop";
  // Sizes are remembered per device, separately for tablets and laptops.
  const outer = useDefaultLayout({ id: `bedrock:workbench:v2:${layout}:outer`, onlySaveAfterUserInteractions: true });
  const inner = useDefaultLayout({ id: `bedrock:workbench:v2:${layout}:inner`, onlySaveAfterUserInteractions: true });
  const touchTargets = { coarse: 37, fine: 10 };

  return (
    <Group
      id={`workbench-${layout}`}
      orientation="horizontal"
      defaultLayout={outer.defaultLayout}
      onLayoutChanged={outer.onLayoutChanged}
      resizeTargetMinimumSize={touchTargets}
      className="h-full"
    >
      <Panel id="lesson" defaultSize={`${WORKBENCH_SPLIT.lesson}%`} minSize={desktop ? 280 : 240} className="h-full">
        {lesson}
      </Panel>
      <Separator id="lesson-separator" aria-label="Resize lesson" className={`${separatorBase} w-px`} />
      <Panel id="work" minSize={desktop ? 360 : 300} className="h-full">
        <Group
          id={`workbench-${layout}-work`}
          orientation="vertical"
          defaultLayout={inner.defaultLayout}
          onLayoutChanged={inner.onLayoutChanged}
          resizeTargetMinimumSize={touchTargets}
          className="h-full"
        >
          <Panel id="editor" defaultSize={`${WORKBENCH_SPLIT.editor}%`} minSize={120} className="h-full">
            {editor}
          </Panel>
          <Separator id="output-separator" aria-label="Resize output" className={`${separatorBase} h-px`} />
          <Panel id="output" minSize={96} className="h-full">
            {output}
          </Panel>
        </Group>
      </Panel>
    </Group>
  );
}

/* Phones */

const PHONE_TABS: { id: PhoneTab; label: string; icon: ReactNode }[] = [
  { id: "lesson", label: "Lesson", icon: <BookIcon size={18} /> },
  { id: "code", label: "Code", icon: <CodeIcon size={18} /> },
  { id: "output", label: "Output", icon: <TerminalIcon size={18} /> },
];

function outputBadge(last: RunRecord | null, busy: boolean) {
  if (busy) return "Running";
  const summary = testSummary(last);
  if (summary) return `${summary.passed} of ${summary.total} passed`;
  if (last?.report.status === "error") return "Error";
  return null;
}

function PhoneLayout({
  tab,
  onTabChange,
  last,
  busy,
  lesson,
  editor,
  output,
}: {
  tab: PhoneTab;
  onTabChange: (tab: PhoneTab) => void;
  last: RunRecord | null;
  busy: boolean;
  lesson: ReactNode;
  editor: ReactNode;
  output: ReactNode;
}) {
  const panes: Record<PhoneTab, ReactNode> = { lesson, code: editor, output };
  const badge = outputBadge(last, busy);

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        {PHONE_TABS.map((item) => (
          // Every pane stays mounted, so the editor keeps its undo history.
          <div
            key={item.id}
            role="tabpanel"
            id={`phone-panel-${item.id}`}
            aria-labelledby={`phone-tab-${item.id}`}
            hidden={tab !== item.id}
            className="h-full"
          >
            {panes[item.id]}
          </div>
        ))}
      </div>
      <div
        role="tablist"
        aria-label="Workbench"
        className="grid shrink-0 grid-cols-3 border-t border-hairline bg-canvas pb-[env(safe-area-inset-bottom)]"
      >
        {PHONE_TABS.map((item) => {
          const selected = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`phone-tab-${item.id}`}
              aria-controls={`phone-panel-${item.id}`}
              aria-selected={selected}
              onClick={() => onTabChange(item.id)}
              className={`relative flex h-14 flex-col items-center justify-center gap-0.5 text-caption transition-colors duration-150 ease-standard ${
                selected ? "text-ink" : "text-ink-secondary"
              }`}
            >
              {selected ? <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 bg-ink" /> : null}
              <span className="flex items-center gap-1.5">
                {item.icon}
                {item.label}
              </span>
              {item.id === "output" && badge ? (
                <span data-testid="output-badge" className="font-mono text-mono-label text-ink-secondary">
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
