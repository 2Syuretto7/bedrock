"use client";

import { useSyncExternalStore } from "react";

/**
 * Which of a lesson's questions are done, kept on this device, so the page
 * shows them done after a reload and can count them. A question is done
 * when it is answered correctly, or when every test of a code question
 * passes. The learning engine will record attempts on the server later.
 */

export type DoneRecord = {
  /** The answer that was marked correct, shown again on reload. */
  answer?: unknown;
  /** Why it is right, from the server. */
  explanation?: string;
};

const PREFIX = "bedrock:done:";
const listeners = new Set<() => void>();
let version = 0;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key?.startsWith(PREFIX)) notify();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function notify() {
  version++;
  listeners.forEach((listener) => listener());
}

export function readDone(id: string): DoneRecord | null {
  try {
    const raw = localStorage.getItem(PREFIX + id);
    return raw ? (JSON.parse(raw) as DoneRecord) : null;
  } catch {
    return null;
  }
}

export function markDone(id: string, record: DoneRecord = {}) {
  try {
    localStorage.setItem(PREFIX + id, JSON.stringify(record));
  } catch {
    // Storage full or off: the question still shows as done until the page closes.
  }
  memory.set(id, record);
  notify();
}

/** Done records for this page's life, for when storage is off. */
const memory = new Map<string, DoneRecord>();

function lookup(id: string) {
  return memory.get(id) ?? readDone(id);
}

/** The question's done record, or null; null while server rendering. */
export function useDone(id: string): DoneRecord | null {
  // The version makes each change a new snapshot; the record itself is read fresh.
  const snapshot = useSyncExternalStore(
    subscribe,
    () => `${version}:${localStorageValue(id)}`,
    () => "server",
  );
  if (snapshot === "server") return null;
  return lookup(id);
}

function localStorageValue(id: string) {
  if (memory.has(id)) return "memory";
  try {
    return localStorage.getItem(PREFIX + id) ?? "";
  } catch {
    return "";
  }
}

/** How many of these questions are done, and the first that is not; null while server rendering. */
export function useProgress(ids: string[]): { done: number; next: string | null } | null {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => ids.map((id) => (lookup(id) ? "1" : "0")).join(""),
    () => null,
  );
  if (snapshot === null) return null;
  const next = ids.find((_, index) => snapshot[index] === "0") ?? null;
  return { done: [...snapshot].filter((c) => c === "1").length, next };
}
