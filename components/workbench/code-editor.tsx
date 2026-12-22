"use client";

import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab, redo, undo } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorSelection, EditorState, type Extension } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { Language } from "@/runners/runner";

export type CodeEditorHandle = {
  focus: () => void;
  /** Moves the cursor to a line and highlights it, e.g. from a traceback. */
  goToLine: (line: number) => void;
  /** Types text at the cursor, as the phone key row does. */
  insert: (text: string) => void;
  undo: () => void;
  redo: () => void;
  moveCursor: (by: number) => void;
  indent: () => void;
  setValue: (value: string) => void;
};

// Colours come from the design tokens, never raw values.
const theme = EditorView.theme(
  {
    "&": {
      height: "100%",
      backgroundColor: "var(--color-code-bg)",
      color: "var(--color-code-ink)",
      fontSize: "13px",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      lineHeight: "20px",
    },
    ".cm-content": { padding: "12px 0", caretColor: "var(--color-white)" },
    ".cm-line": { padding: "0 16px 0 8px" },
    ".cm-gutters": {
      backgroundColor: "var(--color-code-bg)",
      // Line numbers are text: grey 400 keeps them above 4.5:1 on the code pane.
      color: "var(--color-gray-400)",
      borderRight: "1px solid var(--color-code-line)",
    },
    ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--color-white) 4%, transparent)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "var(--color-gray-200)" },
    "&.cm-focused": { outline: "none" },
    "&.cm-focused .cm-cursor": { borderLeftColor: "var(--color-white)", borderLeftWidth: "2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
      backgroundColor: "var(--color-accent-800) !important",
    },
    ".cm-matchingBracket": {
      backgroundColor: "transparent",
      outline: "1px solid var(--color-accent-300)",
    },
    ".cm-flash-line": { backgroundColor: "var(--color-error-fill)" },
  },
  { dark: true },
);

const highlight = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.definitionKeyword, t.moduleKeyword],
    color: "var(--color-code-keyword)",
  },
  { tag: [t.string, t.special(t.string)], color: "var(--color-code-string)" },
  { tag: [t.number, t.bool, t.null], color: "var(--color-code-number)" },
  { tag: [t.comment, t.lineComment], color: "var(--color-code-muted)", fontStyle: "italic" },
  { tag: [t.function(t.definition(t.variableName)), t.definition(t.className)], color: "var(--color-white)" },
  { tag: [t.self], color: "var(--color-code-keyword)" },
  { tag: [t.invalid], color: "var(--color-error)" },
]);

/** How far one indent goes: four spaces in Python, two in TypeScript and SQL, as each is written. */
const INDENT: Record<Language, string> = { python: "    ", typescript: "  ", sql: "  " };

/** The other languages' grammars, each fetched the first time a file of its own opens, so a page of Python never carries them. */
const GRAMMARS: Partial<Record<Language, () => Promise<Extension>>> = {
  typescript: () => import("@codemirror/lang-javascript").then((m) => m.javascript({ typescript: true })),
  sql: () => import("@codemirror/lang-sql").then((m) => m.sql({ dialect: m.SQLite })),
};

/** Read only: the code can be read, scrolled and copied, but not changed. */
const readOnlyOf = (readOnly: boolean) =>
  readOnly ? [EditorState.readOnly.of(true), EditorView.contentAttributes.of({ "aria-readonly": "true" })] : [];

export function CodeEditor({
  initialValue,
  onChange,
  onRun,
  onTest,
  label = "Code editor",
  language = "python",
  readOnly = false,
  ref,
}: {
  /** The starting document, read once when the editor mounts. */
  initialValue: string | (() => string);
  onChange?: (value: string) => void;
  onRun?: () => void;
  onTest?: () => void;
  label?: string;
  /** The file's language, read once when the editor mounts, as the document is. */
  language?: Language;
  /** Locked, as it is while a timed question's clock runs (lib/client/editor-lock.ts). */
  readOnly?: boolean;
  ref?: Ref<CodeEditorHandle>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const [locking] = useState(() => new Compartment());
  const [grammar] = useState(() => new Compartment());
  // Keep the latest callbacks without rebuilding the editor.
  const callbacks = useRef({ onChange, onRun, onTest });
  useEffect(() => {
    callbacks.current = { onChange, onRun, onTest };
  });

  useEffect(() => {
    if (!host.current) return;
    const runKeys = keymap.of([
      { key: "Mod-Enter", run: () => (callbacks.current.onRun?.(), true) },
      { key: "Shift-Mod-Enter", run: () => (callbacks.current.onTest?.(), true) },
    ]);
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: typeof initialValue === "function" ? initialValue() : initialValue,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          drawSelection(),
          history(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          indentUnit.of(INDENT[language]),
          EditorState.tabSize.of(INDENT[language].length),
          grammar.of(language === "python" ? python() : []),
          syntaxHighlighting(highlight),
          theme,
          runKeys,
          keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
          locking.of(readOnlyOf(readOnly)),
          EditorView.contentAttributes.of({
            "aria-label": label,
            // Already focusable as contenteditable; the explicit tab stop lets
            // accessibility checkers see the scrolling editor is reachable.
            tabindex: "0",
            autocapitalize: "off",
            autocorrect: "off",
            spellcheck: "false",
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) callbacks.current.onChange?.(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    // The code can be read and changed before its colours arrive; without them it is only plain.
    GRAMMARS[language]?.().then(
      (extension) => view.current === editor && editor.dispatch({ effects: grammar.reconfigure(extension) }),
      () => {},
    );
    return () => {
      editor.destroy();
      view.current = null;
    };
    // The editor owns its document after mount; initialValue seeds it once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: locking.reconfigure(readOnlyOf(readOnly)) });
  }, [readOnly, locking]);

  useImperativeHandle(ref, () => ({
    focus: () => view.current?.focus(),
    goToLine: (line: number) => {
      const editor = view.current;
      if (!editor) return;
      const target = editor.state.doc.line(Math.min(Math.max(line, 1), editor.state.doc.lines));
      editor.dispatch({
        selection: EditorSelection.range(target.from, target.to),
        scrollIntoView: true,
      });
      editor.focus();
    },
    insert: (text: string) => {
      const editor = view.current;
      if (!editor || editor.state.readOnly) return;
      editor.dispatch(editor.state.replaceSelection(text));
      editor.focus();
    },
    undo: () => {
      if (view.current) undo(view.current);
      view.current?.focus();
    },
    redo: () => {
      if (view.current) redo(view.current);
      view.current?.focus();
    },
    moveCursor: (by: number) => {
      const editor = view.current;
      if (!editor) return;
      const head = Math.min(Math.max(editor.state.selection.main.head + by, 0), editor.state.doc.length);
      editor.dispatch({ selection: EditorSelection.cursor(head), scrollIntoView: true });
      editor.focus();
    },
    indent: () => {
      const editor = view.current;
      if (!editor || editor.state.readOnly) return;
      editor.dispatch(editor.state.replaceSelection(INDENT[language]));
      editor.focus();
    },
    setValue: (value: string) => {
      const editor = view.current;
      if (!editor || editor.state.readOnly) return;
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
    },
  }));

  return <div ref={host} data-testid="code-editor" className="h-full min-h-0 overflow-hidden" />;
}

/** Keys a phone keyboard hides, shown in a row above it. */
export function PhoneKeys({
  editor,
  language = "python",
}: {
  editor: React.RefObject<CodeEditorHandle | null>;
  language?: Language;
}) {
  const typed = (text: string, name: string) => ({ label: text, name, press: () => editor.current?.insert(text) });
  const keys: { label: string; name: string; press: () => void }[] = [
    { label: "Tab", name: "Tab to indent", press: () => editor.current?.indent() },
    { label: "(", name: "Open bracket", press: () => editor.current?.insert("(") },
    { label: ")", name: "Close bracket", press: () => editor.current?.insert(")") },
    { label: "[", name: "Open square bracket", press: () => editor.current?.insert("[") },
    { label: "]", name: "Close square bracket", press: () => editor.current?.insert("]") },
    ...(language === "typescript"
      ? [
          typed("{", "Open brace"),
          typed("}", "Close brace"),
          typed("=>", "Arrow"),
          typed(";", "Semicolon"),
          typed("`", "Backtick"),
        ]
      : []),
    ...(language === "sql"
      ? [
          typed("*", "Star"),
          typed(",", "Comma"),
          typed(";", "Semicolon"),
          typed("<", "Less than"),
          typed(">", "Greater than"),
        ]
      : []),
    { label: ":", name: "Colon", press: () => editor.current?.insert(":") },
    { label: '"', name: "Double quote", press: () => editor.current?.insert('"') },
    { label: "'", name: "Single quote", press: () => editor.current?.insert("'") },
    { label: "=", name: "Equals", press: () => editor.current?.insert("=") },
    { label: "←", name: "Cursor left", press: () => editor.current?.moveCursor(-1) },
    { label: "→", name: "Cursor right", press: () => editor.current?.moveCursor(1) },
    { label: "Undo", name: "Undo", press: () => editor.current?.undo() },
  ];
  return (
    <div
      role="toolbar"
      aria-label="Extra keys"
      className="flex shrink-0 gap-px overflow-x-auto border-t border-hairline bg-hairline"
    >
      {keys.map((key) => (
        <button
          key={key.name}
          type="button"
          aria-label={key.name}
          // Keep focus (and the phone keyboard) in the editor.
          onPointerDown={(event) => event.preventDefault()}
          onClick={key.press}
          className="h-10 min-w-10 shrink-0 bg-raised px-3 font-mono text-small text-ink-secondary active:bg-gray-700"
        >
          {key.label}
        </button>
      ))}
    </div>
  );
}
