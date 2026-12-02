"use client";

import { useSyncExternalStore } from "react";

/*
 * Whether the Tutor tab is showing. It lasts for the visit, as Axiom's tutor
 * stays open from one page to the next, so moving to the next lesson keeps
 * the tutor in view.
 */
const OPEN_KEY = "bedrock.tutor.open";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const readOpen = () => {
  try {
    return sessionStorage.getItem(OPEN_KEY) === "1";
  } catch {
    return false;
  }
};

function writeOpen(open: boolean) {
  try {
    if (open) sessionStorage.setItem(OPEN_KEY, "1");
    else sessionStorage.removeItem(OPEN_KEY);
  } catch {
    // Private browsing without storage: the tab is simply not remembered.
  }
  listeners.forEach((listener) => listener());
}

// A question's own link puts the cursor in the message box; choosing the tab leaves it on the tab.
let focusRequested = false;

/** Whether the Tutor tab is showing. */
export function useTutorOpen() {
  return useSyncExternalStore(subscribe, readOpen, () => false);
}

/** Shows the Tutor tab; with `focus`, the message box is ready to type in. */
export function showTutor(focus = false) {
  if (focus) focusRequested = true;
  writeOpen(true);
}

export function hideTutor() {
  if (readOpen()) writeOpen(false);
}

/** Whether the tutor should take the focus now that it shows, asked once. */
export function takeFocusRequest() {
  const requested = focusRequested;
  focusRequested = false;
  return requested;
}
