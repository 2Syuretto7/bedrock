"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { useIsApple } from "@/lib/client/use-is-apple";
import { Button } from "@/components/ui/button";
import { ChevronDownIcon, CloseIcon, PlayIcon, StopIcon } from "@/components/ui/icons";
import { hideTutor, showTutor, useTutorOpen } from "@/components/tutor/tutor-state";
import { markDone } from "@/components/lesson/progress";
import { recordCodeRun } from "@/app/(lesson)/lab/actions";
import type { RunnerState } from "@/runners/python/client";
import { CodeEditor, PhoneKeys, type CodeEditorHandle } from "./code-editor";
import { OutputPane, testSummary, type OutputTab } from "./output-pane";
import { useIsolated, useRunner, type RunMode, type RunRecord } from "./use-runner";

export type Layout = "phone" | "tablet" | "desktop";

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

/** Something the editor can hold: a code question, or code to try with nothing to mark. */
export type WorkbenchItem = {
  /** The learner's code is kept on this device under this id. */
  id: string;
  fileName: string;
  starterCode: string;
  /** Python test functions, shown to the learner too; empty for code to try. */
  tests: string;
  /** A code question's place among all the lesson's questions; absent for code to try. */
  number?: number;
};

export type WorkbenchProps = {
  /** The lesson these belong to, so passing code is recorded against it. */
  lessonId: string;
  /** The lesson: one page, with its questions among its sections. */
  lesson: ReactNode;
  /** What the editor can hold, in the lesson's order; it shows one at a time. */
  questions: WorkbenchItem[];
  /** The tutor, at the bottom right of the lesson so it never sits on the editor. */
  tutor?: ReactNode;
};

/** For a lesson with no code of its own: an empty file to try things in. */
const SCRATCH: WorkbenchItem = {
  id: "scratch",
  fileName: "scratch.py",
  starterCode: "# Try anything here, then press Run.\n",
  tests: "",
};

type WorkbenchContextValue = {
  layout: Layout | null;
  activeId: string;
  /** Puts a code question in the editor; `focus` moves the keyboard there too. */
  activate: (id: string, focus?: boolean) => void;
  /** On phones, the editor and output, shown inside the active code question. */
  inlineWork: ReactNode;
  /** A code question's code as the learner has it now, for the tutor; null for anything else. */
  codeOf: (id: string) => string | null;
};

const WorkbenchContext = createContext<WorkbenchContextValue | null>(null);

/** For a code question in the lesson: whether it is in the editor, and how to put it there. */
export function useWorkbench() {
  const value = useContext(WorkbenchContext);
  if (!value) throw new Error("useWorkbench is for code questions inside a Workbench");
  return value;
}

/**
 * The lesson workbench. The lesson is one page, theory and questions in one
 * flow. From tablet width up it takes the left half, the code editor the
 * top half of the right side and the output the bottom half, resizable; the
 * editor holds whichever code question the learner last turned to, and the
 * tutor is the output's first tab. On phones the lesson is the whole page,
 * and the editor and output open inside the code question itself, so
 * nothing moves to another screen; the tutor's tab sits along the bottom.
 */
export function Workbench({ lessonId, lesson, questions: given, tutor }: WorkbenchProps) {
  const questions = given.length > 0 ? given : [SCRATCH];
  const layout = useLayout();
  const runner = useRunner();
  const { execute, stop, clear } = runner;
  const isolated = useIsolated();
  const isApple = useIsApple();
  const editor = useRef<CodeEditorHandle>(null);
  const output = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(questions[0]?.id ?? "");
  const active = questions.find((question) => question.id === activeId) ?? questions[0];
  const { id, starterCode, tests, fileName, number } = active;
  const storageKey = `bedrock:code:${id}`;
  // The learner's code for each question, as last typed on this page.
  const codes = useRef(new Map<string, string>());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [outputTab, setOutputTab] = useState<OutputTab>("console");
  const tutorOpen = useTutorOpen();
  const [announcement, setAnnouncement] = useState("");
  const pendingFocus = useRef(false);

  const currentCode = useCallback(() => {
    if (!codes.current.has(id)) codes.current.set(id, readStoredCode(storageKey) ?? starterCode);
    return codes.current.get(id)!;
  }, [id, storageKey, starterCode]);

  const codeOf = useCallback(
    (questionId: string) => {
      const item = given.find((question) => question.id === questionId && question.number !== undefined);
      if (!item) return null;
      return codes.current.get(questionId) ?? readStoredCode(`bedrock:code:${questionId}`) ?? item.starterCode;
    },
    [given],
  );

  const onChange = useCallback(
    (value: string) => {
      codes.current.set(id, value);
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
    [id, storageKey, starterCode],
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
      // Beside the lesson, the run's output takes over the tab the tutor was in.
      if (layout !== "phone") hideTutor();
      // On phones the output sits under the editor: bring it into view.
      if (layout === "phone") output.current?.scrollIntoView({ block: "nearest" });
      setAnnouncement(mode === "test" ? "Running the tests" : "Running");
      const code = currentCode();
      const record = await execute(mode, code, tests, fileName);
      if (!record) return;
      setAnnouncement(announce(record));
      const summary = testSummary(record);
      if (mode !== "test" || number === undefined) return;
      if (summary?.all) markDone(id);
      // Every test run is evidence of learning; recording it must never get in the way.
      recordCodeRun(lessonId, id, { passed: summary?.passed ?? 0, total: summary?.total ?? 0, code }).catch(() => {});
    },
    [execute, currentCode, tests, fileName, layout, id, number, lessonId],
  );

  const activate = useCallback(
    (next: string, focus = false) => {
      if (focus) pendingFocus.current = true;
      if (next === activeId) {
        if (focus) {
          pendingFocus.current = false;
          editor.current?.focus();
        }
        return;
      }
      // The output belongs to the question that made it.
      stop();
      clear();
      setOutputTab("console");
      setActiveId(next);
    },
    [activeId, stop, clear],
  );

  // After a switch, the new question's editor takes the keyboard if asked.
  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    requestAnimationFrame(() => editor.current?.focus());
  }, [activeId]);

  const reset = useCallback(() => {
    // Undo (Ctrl+Z) brings the learner's code back.
    editor.current?.setValue(starterCode);
    editor.current?.focus();
  }, [starterCode]);

  const goToLine = useCallback((line: number) => {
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
      <span data-testid="editor-label" className="min-w-0 truncate font-mono text-small text-ink-secondary">
        <span className="hidden sm:inline">{number !== undefined ? `Question ${number}` : id === SCRATCH.id ? "Scratch" : "Try it"} · </span>
        {fileName}
      </span>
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

  const phone = layout === "phone";

  // The code and output panes stay dark in the light theme, like code blocks in Axiom.
  const editorPane = (
    <section
      aria-label="Code"
      className={`dark flex min-h-0 flex-col bg-code-bg text-ink ${phone ? "h-[60svh] min-h-80" : "h-full"}`}
    >
      {toolbar}
      <div className="min-h-0 flex-1">
        <CodeEditor
          // Each question has its own document and undo history.
          key={id}
          ref={editor}
          initialValue={currentCode}
          onChange={onChange}
          onRun={() => void run("run")}
          onTest={() => void run("test")}
          label={`Code editor, ${fileName}`}
        />
      </div>
      {phone ? <PhoneKeys editor={editor} /> : null}
    </section>
  );

  // From tablet width up, the tutor is the first tab of the output, under the editor. On
  // phones the output opens inside a code question, so the tutor has a tab of its own.
  const shownTab: OutputTab = tutor && !phone && tutorOpen ? "tutor" : outputTab;
  const onTabChange = (tab: OutputTab) => {
    if (tab === "tutor") return showTutor();
    hideTutor();
    setOutputTab(tab);
  };

  const outputPane = (
    <OutputPane
      tab={shownTab}
      onTabChange={onTabChange}
      tutor={phone ? undefined : tutor}
      output={runner.output}
      onClear={runner.clear}
      last={runner.last}
      state={runner.state}
      python={runner.python}
      isolated={isolated}
      loadError={runner.loadError}
      onRetry={runner.retry}
      onGoToLine={goToLine}
      fileName={fileName}
    />
  );

  // Phones: the editor and output open inside the code question, one under the other.
  const inlineWork = phone ? (
    <div data-testid="inline-work" className="-mx-4 flex flex-col border-y border-hairline sm:-mx-8">
      {editorPane}
      <div ref={output} className="dark h-[45svh] min-h-64 scroll-mb-4 border-t border-hairline">
        {outputPane}
      </div>
    </div>
  ) : null;

  const lessonPane = (
    <section aria-label="Lesson" className="flex h-full min-h-0 flex-col bg-canvas">
      <div tabIndex={0} className="min-h-0 flex-1 overflow-y-auto focus-visible:outline-offset-[-2px]">
        {/* Left-aligned in the page gutter, so the lesson starts under the wordmark. */}
        <div className="max-w-reading px-4 py-8 sm:px-8 md:py-10">{lesson}</div>
      </div>
    </section>
  );

  return (
    <WorkbenchContext.Provider value={{ layout, activeId: id, activate, inlineWork, codeOf }}>
      <div
        data-testid="workbench"
        data-layout={layout}
        data-runtime={runner.state}
        data-active-question={id}
        className="h-full min-h-0"
      >
        <p role="status" className="sr-only">
          {announcement}
        </p>
        {phone ? (
          <div className="flex h-full min-h-0 flex-col">
            <div className="min-h-0 flex-1">{lessonPane}</div>
            {tutor ? <PhoneTutor open={tutorOpen}>{tutor}</PhoneTutor> : null}
          </div>
        ) : (
          <SplitLayout key={layout} layout={layout} lesson={lessonPane} editor={editorPane} output={outputPane} />
        )}
      </div>
    </WorkbenchContext.Provider>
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

/* Phones */

/**
 * The tutor's tab on a phone, along the bottom of the lesson. The output
 * opens inside a code question there, so the tutor cannot share its tabs.
 * Shown, the tutor takes the lower part of the screen and the lesson
 * scrolls above it, as the output sits under the editor on a laptop.
 */
function PhoneTutor({ open, children }: { open: boolean; children: ReactNode }) {
  const id = useId();
  const tab = useRef<HTMLButtonElement>(null);
  return (
    <div
      data-testid="phone-tutor"
      className={`flex shrink-0 flex-col border-t border-hairline bg-canvas ${open ? "h-[60%]" : ""}`}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        hideTutor();
        tab.current?.focus();
      }}
    >
      <button
        ref={tab}
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-tutor`}
        onClick={() => (open ? hideTutor() : showTutor(true))}
        className="flex h-10 shrink-0 items-stretch justify-between px-4 text-small text-ink"
      >
        <span className="relative flex items-center">
          Tutor
          {open ? <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" /> : null}
        </span>
        <span className="flex items-center text-ink-secondary">
          <ChevronDownIcon size={16} className={open ? undefined : "rotate-180"} />
        </span>
      </button>
      <section id={`${id}-tutor`} aria-label="Tutor" hidden={!open} className="min-h-0 flex-1 border-t border-hairline">
        {children}
      </section>
    </div>
  );
}

/* Tablets and laptops */

const separatorBase =
  "shrink-0 bg-hairline transition-colors duration-150 ease-standard " +
  "data-[separator=hover]:bg-accent-500 data-[separator=active]:bg-accent-500 data-[separator=focus]:bg-focus";

/** Default sizes: the lesson takes half the width; code takes the top half of the right side, output the bottom half. */
export const WORKBENCH_SPLIT = { lesson: 50, editor: 50 } as const;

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
  // v3: the editor and output became half and half, so sizes saved for the old split start afresh.
  const outer = useDefaultLayout({ id: `bedrock:workbench:v3:${layout}:outer`, onlySaveAfterUserInteractions: true });
  const inner = useDefaultLayout({ id: `bedrock:workbench:v3:${layout}:inner`, onlySaveAfterUserInteractions: true });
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
