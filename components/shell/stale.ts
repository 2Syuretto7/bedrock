"use client";

import { unstable_isUnrecognizedActionError } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * When Bedrock is updated while a page is open, the page still calls the
 * server code it was built with, which the update has replaced: Next.js
 * answers that the server action is not found, and nothing the page does
 * can reach the new code. The newer page is the fix, so the page reloads
 * itself. What the learner was writing is kept through the reload, in this
 * tab's session storage, and put back when the question is drawn again.
 */

const KEPT = "bedrock:kept:";

/** Whether a failed server call failed because Bedrock was updated since the page loaded. */
export function isStale(error: unknown): boolean {
  return (
    unstable_isUnrecognizedActionError(error) || (error instanceof Error && error.name === "UnrecognizedActionError")
  );
}

/** The drafts on the page, each read at the moment the page reloads. */
const keepers = new Map<string, () => unknown>();

/** Reloads the page for the newer Bedrock, keeping every draft on it. */
export function reloadForUpdate() {
  try {
    for (const [key, read] of keepers) sessionStorage.setItem(KEPT + key, JSON.stringify(read()));
  } catch {
    // Storage may be unavailable; the page still reloads.
  }
  window.location.reload();
}

/** Reloads for the newer Bedrock if that is why a server call failed, and says whether it did. */
export function reloadIfStale(error: unknown): boolean {
  if (!isStale(error)) return false;
  reloadForUpdate();
  return true;
}

function take(key: string): unknown {
  try {
    const raw = sessionStorage.getItem(KEPT + key);
    if (raw === null) return undefined;
    sessionStorage.removeItem(KEPT + key);
    return JSON.parse(raw) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Keeps a draft through a reload for an update. Once the page is drawn
 * again, a draft kept under the same key is handed to restore, once.
 */
export function useKeptDraft<T>(key: string, value: T, restore: (kept: T) => void, enabled = true) {
  const latest = useRef(value);
  const onRestore = useRef(restore);
  useEffect(() => {
    latest.current = value;
    onRestore.current = restore;
  });
  useEffect(() => {
    if (!enabled) return;
    keepers.set(key, () => latest.current);
    const kept = take(key);
    if (kept !== undefined) onRestore.current(kept as T);
    return () => {
      keepers.delete(key);
    };
  }, [key, enabled]);
}

/** Said beside a draft that was kept through a reload for an update. */
export const KEPT_NOTICE = "Bedrock was updated while this page was open, so the page reloaded. Your answer is kept.";
