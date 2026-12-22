"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Group, Panel, Separator, useDefaultLayout } from "react-resizable-panels";
import { useIsApple } from "@/lib/client/use-is-apple";
import { Button } from "@/components/ui/button";
import { CloseIcon, PlayIcon, StopIcon } from "@/components/ui/icons";
import { useEditorLock } from "@/lib/client/editor-lock";
import { LANGUAGE_NAME, languageOf, type Language, type RunnerState } from "@/runners/runner";
import { CodeEditor, PhoneKeys, type CodeEditorHandle } from "./code-editor";
import { LockNotice } from "./lock-notice";
import { makeLessonScroller, type LessonScroller } from "./lesson-scroller";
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
  /** The question's tests, in the file's language, shown to the learner too; empty for code to try. */
  tests: string;
  /** A code question's label, such as "Question 4"; absent for code to try. */
  label?: string;
};

/** A test run's result, for the code question that made it. */
export type TestRun = { passed: number; total: number; code: string };

export type WorkbenchProps = {
  /** The lesson: one page, with its questions among its sections. */
  lesson: ReactNode;
  /**
   * Code to try, in the lesson's order. The practice set's code questions
   * join it as they appear on the page (`addItem`); the editor shows one at
   * a time.
   */
  questions: WorkbenchItem[];
  /** The tutor's panel, which the top bar's Tutor tab opens. */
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
  /** A code question on the page: the editor can hold it, and its test runs go to `onTestRun`. Returns its removal. */
  addItem: (item: WorkbenchItem, onTestRun: (run: TestRun) => void) => () => void;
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
 * editor holds whichever code question the learner last turned to. On
 * phones the lesson is the whole page, and the editor and output open
 * inside the code question itself, so nothing moves to another screen. The
 * tutor opens from the top bar, as in Axiom: a panel on the right on a
 * laptop, where the workbench makes room for it, and a bottom sheet below.
 */
export function Workbench({ lesson, questions: tries, tutor }: WorkbenchProps) {
  const [added, setAdded] = useState<WorkbenchItem[]>([]);
  const testRuns = useRef(new Map<string, (run: TestRun) => void>());
  const given = [...tries, ...added];
  const questions = given.length > 0 ? given : [SCRATCH];
  const layout = useLayout();
  // Locked while a timed question's clock runs, here or in another tab: code is read, not run.
  const lock = useEditorLock();
  const locked = lock !== null;
  const isolated = useIsolated();
  const isApple = useIsApple();
  const editor = useRef<CodeEditorHandle>(null);
  const output = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(questions[0]?.id ?? "");
  const active = questions.find((question) => question.id === activeId) ?? questions[0];
  const { id, starterCode, tests, fileName, label } = active;
  const runner = useRunner({ fileName });
  const { execute, stop, clear } = runner;
  const storageKey = `bedrock:code:${id}`;
  // The learner's code for each question, as last typed on this page.
  const codes = useRef(new Map<string, string>());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [outputTab, setOutputTab] = useState<OutputTab>("console");
  const [announcement, setAnnouncement] = useState("");
  const pendingFocus = useRef(false);
  // The lesson's own scrolling box, made once (never on the server) and moved
  // whole between layouts, so the lesson stays mounted and the reader keeps
  // their place: see ./lesson-scroller.ts.
  const [lessonScroller] = useState(() => (typeof document === "undefined" ? null : makeLessonScroller()));
  useEffect(() => lessonScroller?.watch(), [lessonScroller]);

  const currentCode = useCallback(() => {
    if (!codes.current.has(id)) codes.current.set(id, readStoredCode(storageKey) ?? starterCode);
    return codes.current.get(id)!;
  }, [id, storageKey, starterCode]);

  const codeOf = useCallback(
    (questionId: string) => {
      const item = added.find((question) => question.id === questionId);
      if (!item) return null;
      return codes.current.get(questionId) ?? readStoredCode(`bedrock:code:${questionId}`) ?? item.starterCode;
    },
    [added],
  );

  const addItem = useCallback((item: WorkbenchItem, onTestRun: (run: TestRun) => void) => {
    testRuns.current.set(item.id, onTestRun);
    setAdded((items) => [...items.filter((x) => x.id !== item.id), item]);
    return () => {
      testRuns.current.delete(item.id);
      setAdded((items) => items.filter((x) => x.id !== item.id));
    };
  }, []);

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
      if (locked || (mode === "test" && !tests)) return;
      setOutputTab(mode === "test" ? "tests" : "console");
      // On phones the output sits under the editor: bring it into view.
      if (layout === "phone") output.current?.scrollIntoView({ block: "nearest" });
      setAnnouncement(mode === "test" ? "Running the tests" : "Running");
      const code = currentCode();
      const record = await execute(mode, code, tests, fileName);
      if (!record) return;
      setAnnouncement(announce(record));
      const summary = testSummary(record);
      // Every test run is evidence of learning, for the question that asked for it. A run whose
      // code stopped before any test ran says nothing more than the error under the editor does.
      if (mode !== "test" || !summary) return;
      testRuns.current.get(id)?.({ passed: summary.passed, total: summary.total, code });
    },
    [execute, currentCode, tests, fileName, layout, id, locked],
  );

  // A run going when a timed question starts stops with it.
  useEffect(() => {
    if (locked) stop();
  }, [locked, stop]);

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

  if (layout === null || lessonScroller === null) {
    return <div className="h-full" aria-busy="true" />;
  }

  const running = runner.busy;
  const mod = isApple ? "Meta" : "Control";
  const modWord = isApple ? "Cmd" : "Ctrl";

  const toolbar = (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline bg-canvas pr-2 pl-3">
      <span data-testid="editor-label" className="min-w-0 truncate font-mono text-small text-ink-secondary">
        <span className="hidden sm:inline">{label ?? (id === SCRATCH.id ? "Scratch" : "Try it")} · </span>
        {fileName}
      </span>
      <RuntimeStatus
        language={runner.language}
        state={runner.state}
        loadError={runner.loadError}
        onRetry={runner.retry}
      />
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="ghost" size="sm" onClick={reset} disabled={running || locked}>
          Reset
        </Button>
        {tests ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void run("test")}
            disabled={running || locked}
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
          disabled={locked && !running}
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
          language={languageOf(fileName)}
          readOnly={locked}
        />
      </div>
      {/* Below the code, within the pane's own height: starting a timed question never moves the code. */}
      {lock ? <LockNotice lock={lock} /> : phone ? <PhoneKeys editor={editor} language={languageOf(fileName)} /> : null}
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
      language={runner.language}
      version={runner.version}
      isolated={isolated}
      loadError={runner.loadError}
      onRetry={runner.retry}
      onGoToLine={goToLine}
      fileName={fileName}
    />
  );

  // Phones: the editor and output open inside the code question, one under the other. Last in its
  // block (a Try it), it reaches down over the block's padding, so its rule is the block's closing one.
  const inlineWork = phone ? (
    <div
      data-testid="inline-work"
      className="-mx-4 flex flex-col border-y border-hairline last:-mb-[calc(1.25rem+1px)] sm:-mx-8"
    >
      {editorPane}
      <div ref={output} className="dark h-[45svh] min-h-64 scroll-mb-4 border-t border-hairline">
        {outputPane}
      </div>
    </div>
  ) : null;

  return (
    <WorkbenchContext.Provider value={{ layout, activeId: id, activate, inlineWork, codeOf, addItem }}>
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
          <LessonPane scroller={lessonScroller} />
        ) : (
          <SplitLayout
            key={layout}
            layout={layout}
            lesson={<LessonPane scroller={lessonScroller} />}
            editor={editorPane}
            output={outputPane}
          />
        )}
      </div>
      {/* After the panes, so the lesson's box is in place before anything in the lesson measures itself. */}
      {createPortal(
        // Left-aligned in the page gutter, so the lesson starts under the wordmark.
        <div className="max-w-reading px-4 py-8 sm:px-8 md:py-10">{lesson}</div>,
        lessonScroller.element,
      )}
      {tutor}
    </WorkbenchContext.Provider>
  );
}

/**
 * The lesson's pane in a layout. The lesson itself is rendered once, into
 * its scrolling box, and each layout's pane holds that box (./lesson-scroller.ts).
 */
function LessonPane({ scroller }: { scroller: LessonScroller }) {
  const pane = useRef<HTMLElement>(null);
  useLayoutEffect(() => scroller.mount(pane.current!), [scroller]);
  return <section ref={pane} aria-label="Lesson" className="flex h-full min-h-0 flex-col bg-canvas" />;
}

function RuntimeStatus({
  language,
  state,
  loadError,
  onRetry,
}: {
  language: Language;
  state: RunnerState;
  loadError: string | null;
  onRetry: () => void;
}) {
  if (state === "failed" || (loadError && state !== "running" && state !== "loading")) {
    return (
      <span className="flex min-w-0 items-center gap-1.5 text-small text-error">
        <CloseIcon size={14} className="shrink-0" />
        <span className="truncate">{LANGUAGE_NAME[language]} did not load</span>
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
          Loading<span className="hidden sm:inline"> {LANGUAGE_NAME[language]}</span>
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
