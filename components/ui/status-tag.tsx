import type { ReactNode } from "react";
import { CheckIcon, ClockIcon, CloseIcon, LockIcon } from "./icons";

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
  // Concept states
  | "mastered"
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

const config: Record<Status, { word: string; style: string; icon: ReactNode }> = {
  live: { word: "Live", style: "bg-success-fill text-success-ink", icon: <CheckIcon size={14} /> },
  building: { word: "Building", style: "bg-muted-fill text-ink", icon: <Spinner /> },
  failed: { word: "Failed", style: "bg-error-fill text-error", icon: <CloseIcon size={14} /> },
  idle: { word: "Idle", style: "bg-idle-fill text-idle", icon: <PauseBars /> },
  mastered: { word: "Mastered", style: "bg-success-fill text-success-ink", icon: <CheckIcon size={14} /> },
  learning: { word: "Learning", style: "bg-badge-fill text-badge", icon: <HalfCircle /> },
  due: { word: "Due", style: "bg-warning-fill text-warning", icon: <ClockIcon size={14} /> },
  locked: { word: "Locked", style: "bg-muted-fill text-muted-ink", icon: <LockIcon size={14} /> },
};

export function StatusTag({ status, label }: { status: Status; label?: string }) {
  const { word, style, icon } = config[status];
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center gap-1.5 px-2 text-small font-medium ${style}`}
    >
      {icon}
      <span>{word}</span>
      {label ? (
        <span className="font-mono text-mono-label uppercase opacity-80">{label}</span>
      ) : null}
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
