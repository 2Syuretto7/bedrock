import type { ReactNode } from "react";
import { ArrowRightIcon, CheckIcon, ClockIcon, CloseIcon, LockIcon } from "./icons";

/**
 * Status tags. Status is never shown by colour alone: every tag carries an
 * icon and a word. Square, 28 px tall.
 */
export type Status =
  // System states
  | "live"
  | "building"
  | "failed"
  | "idle"
  // Answers and tests
  | "passed"
  // Concept states
  | "mastered"
  | "learnt"
  | "ready"
  | "learning"
  | "due"
  | "locked";

function Spinner() {
  return (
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
  );
}

function HalfCircle() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 shrink-0">
      <circle cx="8" cy="8" r="5.25" fill="none" stroke="currentColor" strokeWidth={1.5} />
      <path d="M8 2.75a5.25 5.25 0 0 1 0 10.5z" fill="currentColor" />
    </svg>
  );
}

function PauseBars() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" className="size-3.5 shrink-0">
      <path d="M6 4v8M10 4v8" />
    </svg>
  );
}

/*
 * As in Axiom: a 24 px bordered tag in dense text. Only success has a fill;
 * the other states colour the icon and word.
 */
const config: Record<Status, { word: string; style: string; icon: ReactNode }> = {
  live: { word: "Live", style: "bg-success-fill text-success-ink", icon: <CheckIcon size={14} /> },
  building: { word: "Building", style: "text-ink-secondary", icon: <Spinner /> },
  failed: { word: "Failed", style: "text-error", icon: <CloseIcon size={14} /> },
  idle: { word: "Idle", style: "text-ink-faint", icon: <PauseBars /> },
  passed: { word: "Passed", style: "bg-success-fill text-success-ink", icon: <CheckIcon size={14} /> },
  mastered: { word: "Mastered", style: "bg-success-fill text-success-ink", icon: <CheckIcon size={14} /> },
  learnt: { word: "Learnt", style: "bg-success-fill text-success-ink", icon: <CheckIcon size={14} /> },
  ready: { word: "Ready to learn", style: "text-ink", icon: <ArrowRightIcon size={14} /> },
  learning: { word: "Learning", style: "text-ink-secondary", icon: <HalfCircle /> },
  due: { word: "Due", style: "text-warning", icon: <ClockIcon size={14} /> },
  locked: { word: "Locked", style: "text-ink-faint", icon: <LockIcon size={14} /> },
};

/** An icon and a word for a state. `children` replaces the word, as in "Under the cap". */
export function StatusTag({ status, children }: { status: Status; children?: ReactNode }) {
  const { word, style, icon } = config[status];
  return (
    <span
      data-part="status-tag"
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 border border-tag px-2 text-dense font-medium ${style}`}
    >
      {icon}
      <span>{children ?? word}</span>
    </span>
  );
}

/** A small bordered mono label for metadata, such as "BETA" or a track code. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center border border-tag px-1.5 font-mono text-mono-label text-ink-secondary uppercase">
      {children}
    </span>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-control border border-hairline px-1.5 font-mono text-mono-label text-ink-faint">
      {children}
    </kbd>
  );
}
