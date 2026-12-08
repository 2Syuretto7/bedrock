"use client";

/**
 * The editor locks while a timed question's clock runs, so a question about
 * code is answered by reading the code, never by pasting it into the editor
 * and running it, as Arnav asked. A timed question holds the lock from
 * Start until its first answer, the one that counts, or until it is over
 * (its solution shown, or set aside); a reload keeps it, since the clock
 * runs on the server. Other tabs lock too: the tab that holds the lock says
 * so in local storage every few seconds, naming the questions it holds,
 * and a tab that stops saying so, closed or answered, lets the others go
 * within a few seconds. A tab that has seen a question answered pays no heed
 * to another tab still holding it on a page from before the answer.
 */
import { useSyncExternalStore } from "react";

export type EditorLock = {
  /** The question's label, such as "Question 4", or null when it is open in another tab. */
  label: string | null;
  /** The question's id on this page, to go to it; null in another tab. */
  questionId: string | null;
};

type Hold = { questionId: string; label: string };

const KEY = "bedrock:editor-lock";
/** How often the holding tab says it still holds the lock, and how long the others believe it. */
const BEAT_MS = 2_000;
const STALE_MS = 6_000;

const TAB = Math.random().toString(36).slice(2);

let holds: Hold[] = [];
/** Questions this tab has seen answered or over: another tab's hold on one is out of date. */
const finished = new Set<string>();
let elsewhere = false;
let snapshot: EditorLock | null = null;
const listeners = new Set<() => void>();

function compute(): EditorLock | null {
  const first = holds[0];
  if (first) return { label: first.label, questionId: first.questionId };
  return elsewhere ? { label: null, questionId: null } : null;
}

function emit() {
  const next = compute();
  const same =
    next === snapshot ||
    (next !== null && snapshot !== null && next.label === snapshot.label && next.questionId === snapshot.questionId);
  if (same) return;
  snapshot = next;
  listeners.forEach((l) => l());
}

function readElsewhere(): boolean {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const { tab, at, ids } = JSON.parse(raw) as { tab?: string; at?: number; ids?: string[] };
    if (tab === TAB || typeof at !== "number" || Date.now() - at >= STALE_MS) return false;
    return !Array.isArray(ids) || ids.some((id) => !finished.has(id));
  } catch {
    return false;
  }
}

function beat() {
  try {
    if (holds.length > 0)
      localStorage.setItem(KEY, JSON.stringify({ tab: TAB, at: Date.now(), ids: holds.map((h) => h.questionId) }));
    else {
      const raw = localStorage.getItem(KEY);
      if (raw && (JSON.parse(raw) as { tab?: string }).tab === TAB) localStorage.removeItem(KEY);
    }
  } catch {
    // Storage disabled: this tab still locks its own editor.
  }
}

let beating: ReturnType<typeof setInterval> | null = null;

function syncBeat() {
  beat();
  if (holds.length > 0 && beating === null) beating = setInterval(beat, BEAT_MS);
  if (holds.length === 0 && beating !== null) {
    clearInterval(beating);
    beating = null;
  }
}

/**
 * A timed question's clock is running: the editor locks until the returned
 * release is called. Holding the same question twice holds it once.
 */
export function holdEditorLock(questionId: string, label: string): () => void {
  holds = [...holds.filter((h) => h.questionId !== questionId), { questionId, label }];
  syncBeat();
  emit();
  return () => {
    holds = holds.filter((h) => h.questionId !== questionId);
    syncBeat();
    emit();
  };
}

/** A question's clock has stopped for good here: answered, or its solution shown. */
export function finishEditorLock(questionId: string) {
  if (finished.has(questionId)) return;
  finished.add(questionId);
  refreshElsewhere();
}

let watching: ReturnType<typeof setInterval> | null = null;

function refreshElsewhere() {
  const next = readElsewhere();
  if (next === elsewhere) return;
  elsewhere = next;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    refreshElsewhere();
    window.addEventListener("storage", refreshElsewhere);
    // A tab closed mid-question never says it let go: its word goes stale instead.
    watching = setInterval(refreshElsewhere, BEAT_MS);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("storage", refreshElsewhere);
      if (watching !== null) clearInterval(watching);
      watching = null;
    }
  };
}

/** The lock on the editor, or null when it is free. Free while server rendering. */
export function useEditorLock(): EditorLock | null {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => null,
  );
}
