"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

/*
 * What the tutor panel and the top bar's Tutor tab share, as in Axiom:
 * whether the page has a tutor, and whether its panel is open. The tutor is
 * a tab in the top bar, never a floating button. Whether it is open lasts
 * for the visit, so it stays open from one question, and one page, to the
 * next.
 */
export const TUTOR_TAB_ID = "tutor-tab";
export const TUTOR_PANEL_ID = "tutor-panel";

const OPEN_KEY = "bedrock.tutor.open";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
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
    // Private browsing without storage: the panel simply closes on the next page.
  }
  notify();
}

// How many tutors are on the page now (one, or none while it changes question).
let docks = 0;
const readHere = () => docks > 0;

/** A tutor panel says it is on the page while it is mounted, so the tab is available. */
export function useRegisterDock() {
  useLayoutEffect(() => {
    docks += 1;
    notify();
    return () => {
      docks -= 1;
      notify();
    };
  }, []);
}

// Opening from the tab or from a question's own button puts the cursor in the message box.
let focusOnOpen = false;

/** Opens the tutor with its message box ready. A question calls this from its own button. */
export function openTutor() {
  focusOnOpen = true;
  writeOpen(true);
}

/** Closes the tutor, and puts focus back on the Tutor tab. */
export function closeTutor() {
  writeOpen(false);
  document.getElementById(TUTOR_TAB_ID)?.focus();
}

/** Whether the panel was just opened from the tab or a question, asked once. */
export function takeFocusOnOpen(): boolean {
  const take = focusOnOpen;
  focusOnOpen = false;
  return take;
}

/** Whether the tutor panel is open. */
export function useTutorOpen(): boolean {
  return useSyncExternalStore(subscribe, readOpen, () => false);
}

/** Whether the page's tutor panel is mounted, open or not. */
export function useTutorDocked(): boolean {
  return useSyncExternalStore(subscribe, readHere, () => false);
}
