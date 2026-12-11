import Link from "next/link";
import type { MapStatus } from "@/lib/map-status";
import { StatusLabel } from "./status";

export type MapRow = {
  id: string;
  href: string;
  title: string;
  /** Its subject, in a word, from tablet width up; left out where every row shares one. */
  subject?: string;
  /** Where the learner stands with it, or null while that is still being read. */
  status: MapStatus | null;
};

/**
 * A plain list in the order things are taught, as Axiom's Map lists its
 * ideas: each row numbered, its title, its subject, and where the learner
 * stands with it, a whole row opening it. The Map lists lessons this way,
 * each opening the lesson, and a lesson lists its ideas, each opening the
 * idea's own page.
 */
export function MapList({
  rows,
  kind,
  testId,
  className = "",
}: {
  rows: MapRow[];
  /** What each row is, for its data attribute: `data-lesson` or `data-concept`. */
  kind: "lesson" | "concept";
  testId: string;
  className?: string;
}) {
  return (
    <ol data-testid={testId} className={`border-t border-hairline ${className}`.trim()}>
      {rows.map((row, index) => (
        <li key={row.id} className="border-b border-hairline">
          <Link
            href={row.href}
            // A lesson is a heavy page: it loads when opened, never ahead from the Map (tests/e2e/budgets.spec.ts).
            prefetch={kind === "lesson" ? false : undefined}
            {...{ [`data-${kind}`]: row.id }}
            className="-mx-3 flex min-h-14 items-center gap-4 px-3 py-3 hover:bg-raised"
          >
            <span aria-hidden="true" className="w-6 shrink-0 font-mono text-mono-label text-ink-faint tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-body text-ink">{row.title}</span>
            {row.subject !== undefined ? (
              <span className="hidden w-28 shrink-0 text-small text-ink-faint sm:block">{row.subject}</span>
            ) : null}
            {row.status ? (
              <StatusLabel status={row.status} short className="w-28 shrink-0" />
            ) : (
              // Holds the label's place while it loads, so nothing in the row moves when it arrives.
              <span aria-hidden="true" className="w-28 shrink-0 font-mono text-mono-label">
                {" "}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ol>
  );
}
